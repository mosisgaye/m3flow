// src/app.module.ts
import { Module, MiddlewareConsumer, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_FILTER } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { RedisModule } from './redis/redis.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PrismaModule } from './database/prisma.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';
import { DocumentsModule } from './documents/documents.module';
import { WorkflowsModule } from './workflows/workflows.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { ConversationsModule } from './conversations/conversations.module';
import { VonageModule } from './vonage/vonage.module';
import { FreeSwitchModule } from './freeswitch/freeswitch.module';

// New production infrastructure modules
import { QueueModule } from './queue/queue.module';
import { HealthModule } from './health/health.module';
import { MetricsModule } from './metrics/metrics.module';
import { MetricsMiddleware } from './metrics/metrics.middleware';
import { SentryModule } from './common/sentry/sentry.module';
import { SentryExceptionFilter } from './common/sentry/sentry-exception.filter';
import { SentryService } from './common/sentry/sentry.service'; 

@Module({
  imports: [
    // Configuration globale
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),

    // Sécurité: Rate limiting
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60,
          limit: process.env.NODE_ENV === 'production' ? 100 : 1000,
        },
      ],
    }),

    // Infrastructure: Monitoring & Error Tracking
    SentryModule.forRoot(),
    MetricsModule,
    HealthModule,

    // Infrastructure: Redis & Queues
    RedisModule,
    QueueModule,

    // Modules de base
    PrismaModule,
    ScheduleModule.forRoot(),
    AuthModule,
    UsersModule,

    // Modules métier
    OrganizationsModule,
    DocumentsModule,
    WorkflowsModule,
    VonageModule,
    ConversationsModule,
    FreeSwitchModule,

    // Static files (à garder en dernier)
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
      serveStaticOptions: {
        index: false,
        cacheControl: true,
        maxAge: 86400 * 30, // 30 jours
      },
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Sécurité: Guards globaux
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
    // Error tracking: Sentry exception filter
    {
      provide: APP_FILTER,
      useFactory: (sentryService: SentryService) => {
        return new SentryExceptionFilter(sentryService);
      },
      inject: [SentryService],
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply metrics middleware to all routes except health and metrics
    consumer
      .apply(MetricsMiddleware)
      .exclude(
        { path: 'health', method: RequestMethod.ALL },
        { path: 'health/{*splat}', method: RequestMethod.ALL },
        { path: 'metrics', method: RequestMethod.ALL },
      )
      .forRoutes({ path: '{*path}', method: RequestMethod.ALL });
  }
}