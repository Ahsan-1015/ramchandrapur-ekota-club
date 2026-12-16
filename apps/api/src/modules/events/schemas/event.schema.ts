import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { EventStatus, IEventAttendee } from '@ramchandrapur/types';

export type EventDocument = Event & Document;

@Schema({ _id: false })
export class EventAttendee {
  @Prop({ type: Types.ObjectId, ref: 'Member' })
  memberId?: Types.ObjectId;

  @Prop({ required: true })
  membershipId: string;

  @Prop()
  fullNameBn?: string;

  @Prop()
  fullNameEn?: string;

  @Prop()
  bloodGroup?: string;

  @Prop({ required: true })
  checkedInAt: string;
}

export const EventAttendeeSchema = SchemaFactory.createForClass(EventAttendee);

@Schema({ timestamps: true })
export class Event {
  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop({ required: true })
  venue: string;

  @Prop({ required: true })
  date: string;

  @Prop({ required: true })
  time: string;

  @Prop({ required: true, enum: ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'], default: 'UPCOMING', index: true })
  status: EventStatus;

  @Prop({ required: true, default: 0 })
  budget: number;

  @Prop({ default: 0 })
  attendeesCount: number;

  @Prop({ type: [EventAttendeeSchema], default: [] })
  attendees: IEventAttendee[];

  @Prop({ default: '' })
  qrCodeToken: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdById?: Types.ObjectId;
}

export const EventSchema = SchemaFactory.createForClass(Event);
