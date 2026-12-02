import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member, MemberDocument } from './schemas/member.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { Role } from '@ramchandrapur/types';
import { RedisService } from '../redis/redis.service';
import { generateNextMembershipId } from './members.utils';

const MEMBERS_CACHE_PREFIX = 'rec:members:';
const MEMBERS_CACHE_TTL_SEC = 300;
const PENDING_CACHE_TTL_SEC = 60;

@Injectable()
export class MembersService {
  constructor(
    @InjectModel(Member.name) private readonly memberModel: Model<MemberDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly redisService: RedisService,
  ) {}

  private async invalidateMembersCache() {
    await this.redisService.delByPrefix(MEMBERS_CACHE_PREFIX);
  }

  async findAll(query: {
    bloodGroup?: string;
    isBloodDonor?: boolean;
    search?: string;
    includeSuspended?: boolean;
  }) {
    const cacheKey = `${MEMBERS_CACHE_PREFIX}list:${JSON.stringify({
      bloodGroup: query.bloodGroup || '',
      isBloodDonor: query.isBloodDonor ?? null,
      search: query.search?.trim().toLowerCase() || '',
      includeSuspended: Boolean(query.includeSuspended),
    })}`;

    return this.redisService.getOrSet(cacheKey, MEMBERS_CACHE_TTL_SEC, async () => {
      // 1. Ensure all active/suspended Users have a Member profile (single distinct query avoids N+1)
      const [activeUsers, existingMemberUserIds] = await Promise.all([
        this.userModel.find({ status: { $in: ['ACTIVE', 'SUSPENDED'] } }).lean().exec(),
        this.memberModel.distinct('userId').exec(),
      ]);

      const memberUserIdSet = new Set(existingMemberUserIds.map((id) => id.toString()));

      for (const u of activeUsers) {
        if (!memberUserIdSet.has(u._id.toString())) {
          const membershipId = await generateNextMembershipId(this.memberModel);
          const namePart = u.email.split('@')[0];

          const newMember = new this.memberModel({
            userId: u._id,
            membershipId,
            fullNameBn:
              namePart === 'secretary'
                ? 'মাহমুদুল হাসান'
                : namePart === 'treasurer'
                  ? 'তারিকুল ইসলাম'
                  : namePart === 'rafiq'
                    ? 'মোঃ রফিকুল ইসলাম'
                    : namePart === 'robi'
                      ? 'মোঃ রবিউল ইসলাম'
                      : namePart,
            fullNameEn:
              namePart === 'secretary'
                ? 'Mahmudul Hasan'
                : namePart === 'treasurer'
                  ? 'Tariqul Islam'
                  : namePart === 'rafiq'
                    ? 'Md. Rafiqul Islam'
                    : namePart === 'robi'
                      ? 'Robiul Islam'
                      : namePart,
            fatherName: 'N/A',
            motherName: 'N/A',
            nidOrBirthCert: 'N/A',
            dateOfBirth: new Date('2000-01-01'),
            gender: 'MALE',
            bloodGroup: 'O+',
            isBloodDonor: true,
            phone: u.phone || '01700000000',
            presentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
            permanentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
            occupation:
              u.role === 'SUPER_ADMIN'
                ? 'সফটওয়্যার ইঞ্জিনিয়ার & ক্লাব অ্যাডমিন'
                : u.role === 'PRESIDENT'
                  ? 'ব্যবসায়ী'
                  : u.role === 'SECRETARY'
                    ? 'শিক্ষক'
                    : u.role === 'TREASURER'
                      ? 'ব্যাংকার'
                      : 'সদস্য',
            emergencyContact: {
              name: 'জরুরি অভিভাবক',
              relation: 'অভিভাবক',
              phone: u.phone || '01700000000',
            },
            membershipType:
              u.role === 'SUPER_ADMIN' ||
              u.role === 'PRESIDENT' ||
              u.role === 'SECRETARY' ||
              u.role === 'TREASURER'
                ? 'LIFE'
                : 'GENERAL',
            qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${membershipId}`,
            joiningDate: new Date(),
          });
          await newMember.save();
          memberUserIdSet.add(u._id.toString());
        }
      }

      // 2. Query member records
      const filter: any = {};
      if (query.bloodGroup) filter.bloodGroup = query.bloodGroup;
      if (query.isBloodDonor !== undefined) filter.isBloodDonor = query.isBloodDonor;
      if (query.search) {
        filter.$or = [
          { fullNameEn: { $regex: query.search, $options: 'i' } },
          { fullNameBn: { $regex: query.search, $options: 'i' } },
          { membershipId: { $regex: query.search, $options: 'i' } },
        ];
      }
      const members = await this.memberModel
        .find(filter)
        .sort({ updatedAt: -1 })
        .populate('userId', 'email phone role status')
        .lean()
        .exec();

      // Exclude unapproved/orphaned accounts and deduplicate legacy duplicate Member docs per userId
      const allowedStatuses = query.includeSuspended ? ['ACTIVE', 'SUSPENDED'] : ['ACTIVE'];
      const byUserId = new Map<string, any>();

      for (const member of members) {
        const user = member.userId as any;
        if (!user || !allowedStatuses.includes(user.status)) continue;

        const uid = user._id?.toString?.() || String(user);
        const prev = byUserId.get(uid);
        if (!prev || (!prev.photoUrl && member.photoUrl)) {
          byUserId.set(uid, member);
        }
      }

      return Array.from(byUserId.values());
    });
  }

  async findPendingUsers() {
    return this.redisService.getOrSet(
      `${MEMBERS_CACHE_PREFIX}pending`,
      PENDING_CACHE_TTL_SEC,
      () => this.userModel.find({ status: 'PENDING' }).lean().exec(),
    );
  }

  async createDirectMember(dto: {
    fullNameBn: string;
    fullNameEn: string;
    email: string;
    phone: string;
    role: Role;
    bloodGroup: string;
    occupation: string;
  }): Promise<{ user: UserDocument; member: MemberDocument }> {
    const existing = await this.userModel.findOne({ email: dto.email }).exec();
    if (existing) {
      throw new BadRequestException('User with this email already exists');
    }

    const user = new this.userModel({
      email: dto.email,
      phone: dto.phone,
      passwordHash: '$2a$10$6NXqDivTPCuBZ7yhKmHI7u82YKNtwamMqG891gK87fbwpkBCut95.',
      role: dto.role || 'MEMBER',
      status: 'ACTIVE',
      isEmailVerified: true,
    });
    await user.save();

    const membershipId = await generateNextMembershipId(this.memberModel);

    const member = new this.memberModel({
      userId: user._id,
      membershipId,
      fullNameBn: dto.fullNameBn,
      fullNameEn: dto.fullNameEn,
      fatherName: 'N/A',
      motherName: 'N/A',
      nidOrBirthCert: 'N/A',
      dateOfBirth: new Date('1995-01-01'),
      gender: 'MALE',
      bloodGroup: dto.bloodGroup || 'O+',
      isBloodDonor: true,
      phone: dto.phone,
      presentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
      permanentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
      occupation: dto.occupation || 'সদস্য',
      emergencyContact: {
        name: 'জরুরি অভিভাবক',
        relation: 'অভিভাবক',
        phone: dto.phone || '01700000000',
      },
      membershipType: (dto.role === 'SUPER_ADMIN' || dto.role === 'PRESIDENT' || dto.role === 'SECRETARY' || dto.role === 'TREASURER') ? 'LIFE' : 'GENERAL',
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${membershipId}`,
      joiningDate: new Date(),
    });
    await member.save();
    await this.invalidateMembersCache();

    return { user, member };
  }

  async approveUser(userId: string, customRole?: Role): Promise<{ user: UserDocument; member: MemberDocument }> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) throw new NotFoundException('Pending user not found');

    const roleToAssign = customRole || 'MEMBER';
    user.status = 'ACTIVE';
    user.role = roleToAssign;
    await user.save();

    let member = await this.memberModel.findOne({ userId: user._id }).exec();
    if (!member) {
      const membershipId = await generateNextMembershipId(this.memberModel);
      const namePart = user.email.split('@')[0];

      member = new this.memberModel({
        userId: user._id,
        membershipId,
        fullNameBn: namePart,
        fullNameEn: namePart,
        fatherName: 'N/A',
        motherName: 'N/A',
        nidOrBirthCert: 'N/A',
        dateOfBirth: new Date('2000-01-01'),
        gender: 'MALE',
        bloodGroup: 'O+',
        isBloodDonor: true,
        phone: user.phone || '01700000000',
        presentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
        permanentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
        occupation: 'সদস্য',
        emergencyContact: {
          name: 'জরুরি অভিভাবক',
          relation: 'অভিভাবক',
          phone: user.phone || '01700000000',
        },
        membershipType: (roleToAssign === 'SUPER_ADMIN' || roleToAssign === 'PRESIDENT' || roleToAssign === 'SECRETARY' || roleToAssign === 'TREASURER') ? 'LIFE' : 'GENERAL',
        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${membershipId}`,
        joiningDate: new Date(),
      });
      await member.save();
    } else {
      member.membershipType = (roleToAssign === 'SUPER_ADMIN' || roleToAssign === 'PRESIDENT' || roleToAssign === 'SECRETARY' || roleToAssign === 'TREASURER') ? 'LIFE' : 'GENERAL';
      await member.save();
    }

    await this.invalidateMembersCache();
    return { user, member };
  }

  async updateUserRole(userId: string, role: Role): Promise<UserDocument> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) throw new NotFoundException('User not found');

    user.role = role;
    await user.save();

    // Also update associated Member profile membershipType
    const member = await this.memberModel.findOne({ userId: user._id }).exec();
    if (member) {
      member.membershipType = (role === 'SUPER_ADMIN' || role === 'PRESIDENT' || role === 'SECRETARY' || role === 'TREASURER') ? 'LIFE' : 'GENERAL';
      await member.save();
    }

    await this.invalidateMembersCache();
    return user;
  }

  async updateUserStatus(userId: string, status: string): Promise<UserDocument> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) throw new NotFoundException('User not found');
    user.status = status as any;
    const saved = await user.save();
    await this.invalidateMembersCache();
    return saved;
  }

  async deleteUserAccount(userId: string): Promise<{ success: boolean }> {
    await this.userModel.findByIdAndDelete(userId).exec();
    await this.memberModel.deleteMany({ userId }).exec();
    await this.invalidateMembersCache();
    return { success: true };
  }

  async rejectUser(userId: string): Promise<{ success: boolean }> {
    return this.deleteUserAccount(userId);
  }

  async findByMembershipId(membershipId: string) {
    return this.redisService.getOrSet(
      `${MEMBERS_CACHE_PREFIX}byId:${membershipId}`,
      MEMBERS_CACHE_TTL_SEC,
      async () => {
        const member = await this.memberModel
          .findOne({ membershipId })
          .populate('userId', 'email phone role status')
          .lean()
          .exec();
        if (!member) throw new NotFoundException('Member not found');
        return member;
      },
    );
  }

  async findProfileByEmail(email: string) {
    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail) {
      throw new BadRequestException('Email is required');
    }

    return this.redisService.getOrSet(
      `${MEMBERS_CACHE_PREFIX}profile:${normalizedEmail}`,
      MEMBERS_CACHE_TTL_SEC,
      async () => {
        const user = await this.userModel.findOne({ email: normalizedEmail }).exec();
        if (!user) {
          throw new NotFoundException('User profile not found');
        }

        let member = await this.memberModel
          .findOne({ userId: user._id })
          .populate('userId', 'email phone role status')
          .lean()
          .exec();
        if (!member) {
          const membershipId = await generateNextMembershipId(this.memberModel);
          const namePart = user.email.split('@')[0];

          const created = new this.memberModel({
            userId: user._id,
            membershipId,
            fullNameBn: namePart,
            fullNameEn: namePart,
            fatherName: 'N/A',
            motherName: 'N/A',
            nidOrBirthCert: 'N/A',
            dateOfBirth: new Date('2000-01-01'),
            gender: 'MALE',
            bloodGroup: 'O+',
            isBloodDonor: true,
            phone: user.phone || '01700000000',
            presentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
            permanentAddress: 'রামচন্দ্রপুর, চাটমোহর, পাবনা',
            occupation: 'সদস্য',
            emergencyContact: {
              name: 'জরুরি অভিভাবক',
              relation: 'অভিভাবক',
              phone: user.phone || '01700000000',
            },
            qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${membershipId}`,
            joiningDate: new Date(),
          });
          await created.save();
          member = await this.memberModel
            .findOne({ userId: user._id })
            .populate('userId', 'email phone role status')
            .lean()
            .exec();
        }
        return member;
      },
    );
  }

  async updateProfileByEmail(email: string, dto: any): Promise<MemberDocument> {
    const normalizedEmail = email?.trim().toLowerCase();
    const user = await this.userModel.findOne({ email: normalizedEmail }).exec();
    if (!user) throw new NotFoundException('User not found');

    if (dto.phone) {
      user.phone = dto.phone;
      await user.save();
    }

    let member = await this.memberModel.findOne({ userId: user._id }).exec();
    if (!member) {
      await this.findProfileByEmail(email);
      member = await this.memberModel.findOne({ userId: user._id }).exec();
    }

    if (dto.fullNameBn !== undefined) member.fullNameBn = dto.fullNameBn;
    if (dto.fullNameEn !== undefined) member.fullNameEn = dto.fullNameEn;
    if (dto.fatherName !== undefined) member.fatherName = dto.fatherName;
    if (dto.motherName !== undefined) member.motherName = dto.motherName;
    if (dto.dateOfBirth) member.dateOfBirth = new Date(dto.dateOfBirth);
    if (dto.gender) member.gender = dto.gender;
    if (dto.bloodGroup) member.bloodGroup = dto.bloodGroup;
    if (dto.isBloodDonor !== undefined) member.isBloodDonor = dto.isBloodDonor;
    if (dto.nidOrBirthCert !== undefined) member.nidOrBirthCert = dto.nidOrBirthCert;
    if (dto.occupation !== undefined) member.occupation = dto.occupation;
    if (dto.presentAddress !== undefined) member.presentAddress = dto.presentAddress;
    if (dto.permanentAddress !== undefined) member.permanentAddress = dto.permanentAddress;
    if (dto.emergencyContact) member.emergencyContact = dto.emergencyContact;
    if (dto.skills) member.skills = dto.skills;
    if (dto.photoUrl !== undefined) member.photoUrl = dto.photoUrl;

    await member.save();
    await this.invalidateMembersCache();
    return this.memberModel.findById(member._id).populate('userId', 'email phone role status').exec();
  }
}
