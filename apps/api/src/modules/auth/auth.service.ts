import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { LoginInput, RegisterInput } from '@ramchandrapur/validation';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member, MemberDocument } from '../members/schemas/member.schema';
import { generateNextMembershipId } from '../members/members.utils';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @InjectModel(Member.name) private readonly memberModel: Model<MemberDocument>,
    private readonly redisService: RedisService,
  ) {}

  async register(input: RegisterInput) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = await this.usersService.create({
      email,
      phone: input.phone,
      passwordHash,
      role: 'MEMBER',
      status: 'PENDING',
    });

    const membershipId = await generateNextMembershipId(this.memberModel);
    const member = new this.memberModel({
      userId: user._id,
      membershipId,
      fullNameBn: input.fullNameBn.trim(),
      fullNameEn: input.fullNameEn.trim(),
      fatherName: input.fatherName.trim(),
      motherName: input.motherName.trim(),
      dateOfBirth: new Date(input.dateOfBirth),
      gender: input.gender,
      bloodGroup: input.bloodGroup,
      isBloodDonor: input.isBloodDonor,
      nidOrBirthCert: input.nidOrBirthCert.trim(),
      occupation: input.occupation.trim(),
      presentAddress: input.presentAddress.trim(),
      permanentAddress: input.permanentAddress.trim(),
      emergencyContact: {
        name: input.emergencyContactName.trim(),
        relation: input.emergencyContactRelation.trim(),
        phone: input.emergencyContactPhone.trim(),
      },
      membershipType: input.membershipType,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${membershipId}`,
      joiningDate: new Date(),
    });
    await member.save();
    await this.redisService.delByPrefix('rec:members:');

    return {
      message:
        'Registration submitted successfully. Please wait for committee approval.',
      userId: user._id,
      membershipId: member.membershipId,
    };
  }

  async login(input: LoginInput) {
    const user = await this.usersService.findByEmail(input.email.trim().toLowerCase());
    if (!user) {
      throw new UnauthorizedException('No account was found for this email');
    }

    if (user.status === 'PENDING') {
      throw new UnauthorizedException('Your account is pending committee approval');
    }

    if (user.status === 'SUSPENDED' || user.status === 'REJECTED') {
      throw new UnauthorizedException('Your account has been suspended or rejected');
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Incorrect email or password');
    }

    user.lastLoginAt = new Date();
    await user.save();

    const payload = { sub: user._id.toString(), email: user.email, role: user.role };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
      },
    };
  }

  async forgotPassword(input: { email: string; newPassword?: string }) {
    const user = await this.usersService.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedException('User with this email not found');
    }

    const newPass = input.newPassword || '88888888';
    user.passwordHash = await bcrypt.hash(newPass, 10);
    user.status = 'ACTIVE';
    await user.save();
    await this.redisService.delByPrefix('rec:members:');

    return {
      success: true,
      message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে! আপনি এখন নতুন পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।',
    };
  }
}
