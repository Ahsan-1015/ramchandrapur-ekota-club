import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notice, NoticeDocument } from './schemas/notice.schema';
import { NoticeCategory } from '@ramchandrapur/types';
import { RedisService } from '../redis/redis.service';

const NOTICES_CACHE_PREFIX = 'rec:notices:';
const NOTICES_CACHE_TTL_SEC = 300;

@Injectable()
export class NoticesService {
  constructor(
    @InjectModel(Notice.name)
    private readonly noticeModel: Model<NoticeDocument>,
    private readonly redisService: RedisService,
  ) {}

  async findAll() {
    return this.redisService.getOrSet(
      `${NOTICES_CACHE_PREFIX}all`,
      NOTICES_CACHE_TTL_SEC,
      () =>
        this.noticeModel
          .find()
          .sort({ isPinned: -1, createdAt: -1 })
          .lean()
          .exec(),
    );
  }

  async create(dto: {
    title: string;
    content: string;
    category?: NoticeCategory;
    isPinned?: boolean;
    publisherRole?: string;
    attachmentUrl?: string;
  }) {
    const notice = new this.noticeModel({
      ...dto,
      category: dto.category || 'GENERAL',
      isPinned: dto.isPinned || false,
      publisherRole: dto.publisherRole || 'Secretary',
      date: new Date().toLocaleDateString('bn-BD', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    });
    const saved = await notice.save();
    await this.redisService.delByPrefix(NOTICES_CACHE_PREFIX);
    return saved;
  }

  async togglePin(id: string) {
    const notice = await this.noticeModel.findById(id).exec();
    if (!notice) throw new NotFoundException('Notice not found');
    notice.isPinned = !notice.isPinned;
    const saved = await notice.save();
    await this.redisService.delByPrefix(NOTICES_CACHE_PREFIX);
    return saved;
  }

  async delete(id: string) {
    const result = await this.noticeModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Notice not found');
    await this.redisService.delByPrefix(NOTICES_CACHE_PREFIX);
    return result;
  }
}
