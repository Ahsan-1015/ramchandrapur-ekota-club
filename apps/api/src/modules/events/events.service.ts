import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument } from './schemas/event.schema';
import { EventStatus } from '@ramchandrapur/types';

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(Event.name)
    private readonly eventModel: Model<EventDocument>,
  ) {}

  async findAll(status?: string) {
    const filter = status ? { status } : {};
    return this.eventModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string) {
    const event = await this.eventModel.findById(id).exec();
    if (!event) throw new NotFoundException('Event not found');
    return event;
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
    return newEvent.save();
  }

  async updateStatus(id: string, status: EventStatus) {
    const event = await this.eventModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .exec();
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async delete(id: string) {
    const result = await this.eventModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Event not found');
    return result;
  }

  async recordAttendance(id: string) {
    const event = await this.eventModel.findById(id).exec();
    if (!event) throw new NotFoundException('Event not found');
    event.attendeesCount = (event.attendeesCount || 0) + 1;
    return event.save();
  }
}
