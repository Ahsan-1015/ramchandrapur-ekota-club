import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { VotingService } from './voting.service';

@ApiTags('Voting')
@Controller('voting')
export class VotingController {
  constructor(private readonly votingService: VotingService) {}

  @Get()
  @ApiOperation({ summary: 'Get all opinion polls & voting items' })
  async findAll() {
    const data = await this.votingService.findAll();
    return { success: true, data };
  }

  @Post()
  @ApiOperation({ summary: 'Create new opinion poll' })
  async create(
    @Body()
    dto: {
      question: string;
      description?: string;
      options: string[];
    },
  ) {
    const data = await this.votingService.create(dto);
    return { success: true, message: 'Poll created successfully', data };
  }

  @Post(':id/vote')
  @ApiOperation({ summary: 'Cast vote for an option in a poll' })
  async castVote(
    @Param('id') id: string,
    @Body() body: { optionIndex: number; voterIdentifier: string },
  ) {
    const data = await this.votingService.castVote(id, body.optionIndex, body.voterIdentifier);
    return { success: true, message: 'Vote recorded successfully', data };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete poll' })
  async delete(@Param('id') id: string) {
    const data = await this.votingService.delete(id);
    return { success: true, message: 'Poll deleted successfully', data };
  }
}
