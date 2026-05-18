import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ContextService } from './context.service';

@Injectable()
export class ContextCleanupService {
  private readonly logger = new Logger(ContextCleanupService.name);

  constructor(private readonly contextService: ContextService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleContextCleanup() {
    this.logger.log('Executing scheduled context cleanup...');
    try {
      await this.contextService.persistContexts();
      this.logger.log('Context cleanup completed successfully');
    } catch (error) {
      this.logger.error(`Error during context cleanup: ${error.message}`, error.stack);
    }
  }
}