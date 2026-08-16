import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notice, NoticeDocument } from './schemas/notice.schema';
import { NoticeCategory } from '@ramchandrapur/types';

@Injectable()
export class NoticesService {
  constructor(
    @InjectModel(Notice.name)
    private readonly noticeModel: Model<NoticeDocument>,
  ) {}

  async findAll() {
    return this.noticeModel
      .find()
      .sort({ isPinned: -1, createdAt: -1 })
      .exec();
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
    return notice.save();
  }

  async togglePin(id: string) {
    const notice = await this.noticeModel.findById(id).exec();
    if (!notice) throw new NotFoundException('Notice not found');
    notice.isPinned = !notice.isPinned;
    return notice.save();
  }

  async delete(id: string) {
    const result = await this.noticeModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Notice not found');
    return result;
  }
}
