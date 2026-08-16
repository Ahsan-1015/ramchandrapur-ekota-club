import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { NoticesService } from './notices.service';
import { NoticeCategory } from '@ramchandrapur/types';

@ApiTags('Notices')
@Controller('notices')
export class NoticesController {
  constructor(private readonly noticesService: NoticesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all official notices' })
  async findAll() {
    const data = await this.noticesService.findAll();
    return { success: true, data };
  }

  @Post()
  @ApiOperation({ summary: 'Publish a new official notice' })
  async create(
    @Body()
    dto: {
      title: string;
      content: string;
      category?: NoticeCategory;
      isPinned?: boolean;
      publisherRole?: string;
      attachmentUrl?: string;
    },
  ) {
    const data = await this.noticesService.create(dto);
    return { success: true, message: 'Notice published successfully', data };
  }

  @Patch(':id/pin')
  @ApiOperation({ summary: 'Toggle pinned status of a notice' })
  async togglePin(@Param('id') id: string) {
    const data = await this.noticesService.togglePin(id);
    return { success: true, message: 'Notice pinned status updated', data };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete notice' })
  async delete(@Param('id') id: string) {
    const data = await this.noticesService.delete(id);
    return { success: true, message: 'Notice deleted successfully', data };
  }
}
