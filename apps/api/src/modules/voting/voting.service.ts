import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Poll, PollDocument } from './schemas/poll.schema';

@Injectable()
export class VotingService {
  constructor(
    @InjectModel(Poll.name)
    private readonly pollModel: Model<PollDocument>,
  ) {}

  async findAll() {
    return this.pollModel.find().sort({ createdAt: -1 }).exec();
  }

  async create(dto: {
    question: string;
    description?: string;
    options: string[];
  }) {
    if (!dto.options || dto.options.length < 2) {
      throw new BadRequestException('At least 2 options are required for a poll');
    }

    const pollOptions = dto.options.map((optText) => ({
      optionText: optText,
      votesCount: 0,
      voters: [],
    }));

    const poll = new this.pollModel({
      question: dto.question,
      description: dto.description,
      options: pollOptions,
      status: 'ACTIVE',
      totalVotes: 0,
    });

    return poll.save();
  }

  async castVote(pollId: string, optionIndex: number, voterIdentifier: string) {
    const poll = await this.pollModel.findById(pollId).exec();
    if (!poll) throw new NotFoundException('Poll not found');
    if (poll.status === 'CLOSED') throw new BadRequestException('This poll is closed');

    // Check if voter already voted on any option
    const alreadyVoted = poll.options.some((opt) => opt.voters.includes(voterIdentifier));
    if (alreadyVoted) {
      throw new BadRequestException('You have already cast your vote in this poll');
    }

    if (optionIndex < 0 || optionIndex >= poll.options.length) {
      throw new BadRequestException('Invalid poll option selected');
    }

    poll.options[optionIndex].votesCount += 1;
    poll.options[optionIndex].voters.push(voterIdentifier);
    poll.totalVotes += 1;

    return poll.save();
  }

  async delete(id: string) {
    const result = await this.pollModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Poll not found');
    return result;
  }
}
