import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument } from './schemas/event.schema';
import { Member, MemberDocument } from '../members/schemas/member.schema';
import { EventStatus, IEventAttendee } from '@ramchandrapur/types';
import { RedisService } from '../redis/redis.service';

const EVENTS_CACHE_PREFIX = 'rec:events:';
const EVENTS_CACHE_TTL_SEC = 300;

function extractMembershipId(rawCode: string): string {
  const trimmed = rawCode.trim();
  const match = trimmed.match(/REC-\d{4}-\d+/i);
  return (match ? match[0] : trimmed).toUpperCase();
}

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(Event.name)
    private readonly eventModel: Model<EventDocument>,
    @InjectModel(Member.name)
    private readonly memberModel: Model<MemberDocument>,
    private readonly redisService: RedisService,
  ) {}

  async findAll(status?: string) {
    const cacheKey = `${EVENTS_CACHE_PREFIX}list:${status || 'ALL'}`;
    return this.redisService.getOrSet(cacheKey, EVENTS_CACHE_TTL_SEC, () => {
      const filter = status ? { status } : {};
      return this.eventModel.find(filter).sort({ createdAt: -1 }).lean().exec();
    });
  }

  async findOne(id: string) {
    return this.redisService.getOrSet(
      `${EVENTS_CACHE_PREFIX}one:${id}`,
      EVENTS_CACHE_TTL_SEC,
      async () => {
        const event = await this.eventModel.findById(id).lean().exec();
        if (!event) throw new NotFoundException('Event not found');
        return event;
      },
    );
  }

  async create(dto: {
    title: string;
    description?: string;
    venue: string;
    date: string;
    time: string;
    budget?: number;
    status?: EventStatus;
  }) {
    const newEvent = new this.eventModel({
      ...dto,
      budget: dto.budget ? Number(dto.budget) : 0,
      qrCodeToken: `EVT-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      status: dto.status || 'UPCOMING',
    });
    const saved = await newEvent.save();
    await this.redisService.delByPrefix(EVENTS_CACHE_PREFIX);
    return saved;
  }

  async updateStatus(id: string, status: EventStatus) {
    const event = await this.eventModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .exec();
    if (!event) throw new NotFoundException('Event not found');
    await this.redisService.delByPrefix(EVENTS_CACHE_PREFIX);
    return event;
  }

  async delete(id: string) {
    const result = await this.eventModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Event not found');
    await this.redisService.delByPrefix(EVENTS_CACHE_PREFIX);
    return result;
  }

  async recordAttendance(
    id: string,
    rawMembershipCode?: string,
  ): Promise<{ event: EventDocument; attendee: IEventAttendee | null }> {
    const event = await this.eventModel.findById(id).exec();
    if (!event) throw new NotFoundException('ইভেন্ট খুঁজে পাওয়া যায়নি');

    const cleanedCode = rawMembershipCode?.trim();
    if (!cleanedCode) {
      event.attendeesCount = (event.attendeesCount || 0) + 1;
      const saved = await event.save();
      await this.redisService.delByPrefix(EVENTS_CACHE_PREFIX);
      return { event: saved, attendee: null };
    }

    const membershipId = extractMembershipId(cleanedCode);
    const member = await this.memberModel.findOne({ membershipId }).lean().exec();
    if (!member) {
      throw new NotFoundException(`সদস্য আইডি (${membershipId}) খুঁজে পাওয়া যায়নি`);
    }

    const existingList = Array.isArray(event.attendees) ? event.attendees : [];
    const alreadyCheckedIn = existingList.some(
      (a) => a.membershipId?.toUpperCase() === member.membershipId.toUpperCase(),
    );
    if (alreadyCheckedIn) {
      const displayName = member.fullNameBn || member.fullNameEn || member.membershipId;
      throw new ConflictException(`${displayName} (${member.membershipId}) ইতিমধ্যেই এই ইভেন্টে চেক-ইন করেছেন!`);
    }

    const attendee: IEventAttendee = {
      memberId: member._id?.toString(),
      membershipId: member.membershipId,
      fullNameBn: member.fullNameBn,
      fullNameEn: member.fullNameEn,
      bloodGroup: member.bloodGroup,
      checkedInAt: new Date().toISOString(),
    };

    event.attendees = [attendee, ...existingList];
    event.attendeesCount = Math.max((event.attendeesCount || 0) + 1, event.attendees.length);
    const saved = await event.save();
    await this.redisService.delByPrefix(EVENTS_CACHE_PREFIX);
    return { event: saved, attendee };
  }
}
