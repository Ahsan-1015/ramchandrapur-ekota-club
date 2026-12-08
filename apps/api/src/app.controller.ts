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
    const redisConnected = this.redisService.isAvailable();
    return {
      status: 'online',
      message: 'Ramchandrapur Ekota Club API Service is running',
      version: '1.0.0',
      redis: redisConnected ? 'connected' : 'disconnected',
      cacheMode: redisConnected ? 'redis+memory' : 'memory-fallback',
      swaggerDocs: '/api/docs',
      timestamp: new Date().toISOString(),
    };
  }
}
