import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { EventsService } from './events.service';
import { EventStatus } from '@ramchandrapur/types';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all club events' })
  async findAll(@Query('status') status?: string) {
    const data = await this.eventsService.findAll(status);
    return { success: true, data };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single event by ID' })
  async findOne(@Param('id') id: string) {
    const data = await this.eventsService.findOne(id);
    return { success: true, data };
  }

  @Post()
  @ApiOperation({ summary: 'Create new club event' })
  async create(
    @Body()
    dto: {
      title: string;
      description?: string;
      venue: string;
      date: string;
      time: string;
      budget?: number;
      status?: EventStatus;
    },
  ) {
    const data = await this.eventsService.create(dto);
    return { success: true, message: 'Event created successfully', data };
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update event status' })
  async updateStatus(@Param('id') id: string, @Body('status') status: EventStatus) {
    const data = await this.eventsService.updateStatus(id, status);
    return { success: true, message: `Event status updated to ${status}`, data };
  }

  @Post(':id/attend')
  @ApiOperation({ summary: 'Record QR attendance check-in (supports scanned membershipId)' })
  async recordAttendance(
    @Param('id') id: string,
    @Body() body?: { membershipId?: string; qrData?: string },
  ) {
    const rawCode = body?.membershipId || body?.qrData;
    const { event, attendee } = await this.eventsService.recordAttendance(id, rawCode);
    const message = attendee
      ? `${attendee.fullNameBn || attendee.fullNameEn || attendee.membershipId} (${attendee.membershipId}) সফলভাবে চেক-ইন সম্পন্ন হয়েছে!`
      : 'Attendance check-in recorded successfully';
    return { success: true, message, data: event, attendee };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete event' })
  async delete(@Param('id') id: string) {
    const data = await this.eventsService.delete(id);
    return { success: true, message: 'Event deleted successfully', data };
  }
}
