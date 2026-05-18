// src/common/sentry/sentry.module.ts
import { Module, Global, DynamicModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SentryService } from './sentry.service';

@Global()
@Module({})
export class SentryModule {
  static forRoot(): DynamicModule {
    return {
      module: SentryModule,
      imports: [ConfigModule],
      providers: [
        {
          provide: SentryService,
          useFactory: (configService: ConfigService) => {
            return new SentryService(configService);
          },
          inject: [ConfigService],
        },
      ],
      exports: [SentryService],
    };
  }
}
