import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PollDocument = Poll & Document;

@Schema({ timestamps: true })
export class PollOption {
  @Prop({ required: true })
  optionText: string;

  @Prop({ default: 0 })
  votesCount: number;

  @Prop({ type: [String], default: [] })
  voters: string[];
}

export const PollOptionSchema = SchemaFactory.createForClass(PollOption);

@Schema({ timestamps: true })
export class Poll {
  @Prop({ required: true })
  question: string;

  @Prop()
  description?: string;

  @Prop({ type: [PollOptionSchema], required: true })
  options: PollOption[];

  @Prop({ required: true, enum: ['ACTIVE', 'CLOSED'], default: 'ACTIVE', index: true })
  status: 'ACTIVE' | 'CLOSED';

  @Prop({ default: 0 })
  totalVotes: number;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdById?: Types.ObjectId;
}

export const PollSchema = SchemaFactory.createForClass(Poll);
