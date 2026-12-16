import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import * as compression from 'compression';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');
  app.use(compression());
  app.use(helmet());
  app.use(cookieParser());
  
  const envOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  const devOrigins =
    process.env.NODE_ENV !== 'production'
      ? ['http://localhost:3000', 'http://127.0.0.1:3000']
      : [];
  const allowedOrigins = Array.from(
    new Set([
      ...(envOrigins.length > 0 ? envOrigins : ['http://localhost:3000', 'http://127.0.0.1:3000']),
      ...devOrigins,
    ]),
  );

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Swagger OpenAPI Documentation Configuration
  const config = new DocumentBuilder()
    .setTitle('Ramchandrapur Ekota Club API')
    .setDescription('Enterprise-grade API documentation for Ramchandrapur Ekota Club Management System')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Authentication')
    .addTag('Members')
    .addTag('Committee')
    .addTag('Events')
    .addTag('Finance')
    .addTag('Notices')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Respond 200 OK on root '/' so Render root URL and uptime checks succeed
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/', (_req: any, res: any) => {
    res.status(200).json({
      status: 'online',
      service: 'Ramchandrapur Ekota Club API',
      apiBase: '/api/v1',
      docs: '/api/docs',
      timestamp: new Date().toISOString(),
    });
  });

  const port = process.env.PORT || 5000;
  await app.listen(port);
  console.log(`🚀 Ramchandrapur Ekota Club API running on http://localhost:${port}/api/v1`);
  console.log(`📚 Swagger Docs available at http://localhost:${port}/api/docs`);
}

bootstrap();
