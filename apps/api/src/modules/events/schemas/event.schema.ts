import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { EventStatus } from '@ramchandrapur/types';

export type EventDocument = Event & Document;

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

  @Prop({ default: '' })
  qrCodeToken: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdById?: Types.ObjectId;
}

export const EventSchema = SchemaFactory.createForClass(Event);
