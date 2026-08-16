import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { NoticeCategory } from '@ramchandrapur/types';

export type NoticeDocument = Notice & Document;

@Schema({ timestamps: true })
export class Notice {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  content: string;

  @Prop({ required: true, enum: ['GENERAL', 'MEETING', 'FINANCE', 'EMERGENCY', 'EVENT'], default: 'GENERAL', index: true })
  category: NoticeCategory;

  @Prop({ required: true, default: () => new Date().toISOString().split('T')[0] })
  date: string;

  @Prop({ default: false, index: true })
  isPinned: boolean;

  @Prop({ default: 'Secretary' })
  publisherRole: string;

  @Prop()
  attachmentUrl?: string;
}

export const NoticeSchema = SchemaFactory.createForClass(Notice);
