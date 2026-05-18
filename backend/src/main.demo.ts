// src/main.demo.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModuleDemo } from './app.module.demo';
import { IoAdapter } from '@nestjs/platform-socket.io';

// Custom Socket.io adapter
class CustomIoAdapter extends IoAdapter {
  constructor(private app: any) {
    super(app);
  }
  
  createIOServer(port: number, options?: any): any {
    const server = super.createIOServer(port, {
      ...options,
      cors: {
        origin: process.env.FRONTEND_URL?.split(',') || ['http://localhost:3000'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
      allowEIO3: true,
    });
    return server;
  }
}

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModuleDemo);
  
  // Use the WebSocket adapter
  app.useWebSocketAdapter(new CustomIoAdapter(app));
  
  // Global prefix for all routes
  app.setGlobalPrefix('api/v1');
  
  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  
  // CORS configuration
  app.enableCors({
    origin: ['http://localhost:3000'],
    credentials: true,
  });
  
  // Start the application
  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  logger.log(`Application is running on http://localhost:${port}`);
  logger.log(`WebSocket server is running on ws://localhost:${port}/conversations`);
}

bootstrap();