// src/vonage/vonage.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { VonageService } from './vonage.service';
import { VonageWebhooksController } from './vonage-webhooks.controller';

@Module({
  imports: [ConfigModule],
  providers: [VonageService],
  controllers: [VonageWebhooksController],
  exports: [VonageService],
})
export class VonageModule {}
