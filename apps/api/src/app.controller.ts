import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { RedisService } from './modules/redis/redis.service';

@ApiTags('Health Check')
@Controller()
export class AppController {
  constructor(private readonly redisService: RedisService) {}

  @Get()
  @ApiOperation({ summary: 'API Root Health Check' })
  getHealthCheck() {
    return {
      status: 'online',
      message: 'Ramchandrapur Ekota Club API Service is running',
      version: '1.0.0',
      redis: this.redisService.isAvailable() ? 'connected' : 'disconnected',
      swaggerDocs: 'http://localhost:5000/api/docs',
      timestamp: new Date().toISOString(),
    };
  }
}
