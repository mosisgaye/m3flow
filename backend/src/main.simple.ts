// Point d'entrée simplifié pour test d'authentification
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import * as compression from 'compression';

// Module simplifié pour les tests d'auth
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './database/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60,
          limit: process.env.NODE_ENV === 'production' ? 100 : 1000,
        },
      ],
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class SimpleAppModule {}

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  try {
    const app = await NestFactory.create(SimpleAppModule);
    
    // Configuration de base
    app.use(helmet({
      contentSecurityPolicy: process.env.NODE_ENV === 'production',
      crossOriginEmbedderPolicy: false,
    }));
    
    app.use(compression());
    
    app.enableCors({
      origin: process.env.FRONTEND_URL?.split(',') || ['http://localhost:5173'],
      credentials: true,
    });
    
    app.useGlobalPipes(new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }));
    
    app.setGlobalPrefix('api/v1');
    
    // Health check simple
    app.getHttpAdapter().get('/health', (req, res) => {
      res.json({ 
        status: 'ok', 
        service: 'M3Flow Backend (Simple)',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      });
    });
    
    // Documentation Swagger
    if (process.env.NODE_ENV !== 'production') {
      const config = new DocumentBuilder()
        .setTitle('M3Flow API (Simple)')
        .setDescription('M3Flow API documentation - Auth only')
        .setVersion('1.0')
        .addBearerAuth()
        .build();
      const document = SwaggerModule.createDocument(app, config);
      SwaggerModule.setup('api', app, document);
    }
    
    const port = process.env.PORT || 3001;
    await app.listen(port);
    
    logger.log(`🚀 M3Flow Simple Backend started on port ${port}`);
    logger.log(`📚 API Documentation: http://localhost:${port}/api`);
    logger.log(`❤️ Health Check: http://localhost:${port}/health`);
    
  } catch (error) {
    logger.error('Failed to start application:', error);
    process.exit(1);
  }
}

bootstrap();