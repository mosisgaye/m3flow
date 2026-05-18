// src/queue/queue.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue, JobsOptions } from 'bullmq';
import { QUEUE_NAMES } from './queue.constants';

export interface EmailJobData {
  to: string | string[];
  subject: string;
  template: string;
  context: Record<string, any>;
  attachments?: Array<{
    filename: string;
    content?: string;
    path?: string;
  }>;
}

export interface NotificationJobData {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  metadata?: Record<string, any>;
}

export interface WebhookJobData {
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  secret?: string;
  retryOnFail?: boolean;
}

export interface AiProcessingJobData {
  type: 'embedding' | 'summarization' | 'classification' | 'extraction';
  input: string | string[];
  model?: string;
  options?: Record<string, any>;
  callbackUrl?: string;
}

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(
    @InjectQueue(QUEUE_NAMES.EMAIL) private emailQueue: Queue,
    @InjectQueue(QUEUE_NAMES.NOTIFICATION) private notificationQueue: Queue,
    @InjectQueue(QUEUE_NAMES.WEBHOOK) private webhookQueue: Queue,
    @InjectQueue(QUEUE_NAMES.AI_PROCESSING) private aiProcessingQueue: Queue,
  ) {}

  // ==================== EMAIL QUEUE ====================

  async sendWelcomeEmail(email: string, name: string, options?: JobsOptions) {
    return this.emailQueue.add(
      'send-welcome',
      {
        to: email,
        subject: 'Welcome to M3Flow',
        template: 'welcome',
        context: { name },
      } as EmailJobData,
      {
        priority: 2,
        ...options,
      },
    );
  }

  async sendPasswordResetEmail(email: string, resetToken: string, options?: JobsOptions) {
    return this.emailQueue.add(
      'send-password-reset',
      {
        to: email,
        subject: 'Reset Your Password',
        template: 'password-reset',
        context: { resetToken },
      } as EmailJobData,
      {
        priority: 1, // High priority
        ...options,
      },
    );
  }

  async sendNotificationEmail(data: EmailJobData, options?: JobsOptions) {
    return this.emailQueue.add('send-notification', data, {
      priority: 3,
      ...options,
    });
  }

  async sendBulkEmail(
    recipients: Array<{ email: string; context: Record<string, any> }>,
    template: string,
    subject: string,
    options?: JobsOptions,
  ) {
    const jobs = recipients.map((recipient) => ({
      name: 'send-bulk',
      data: {
        to: recipient.email,
        subject,
        template,
        context: recipient.context,
      } as EmailJobData,
      opts: {
        priority: 4, // Lower priority for bulk
        ...options,
      },
    }));

    return this.emailQueue.addBulk(jobs);
  }

  // ==================== NOTIFICATION QUEUE ====================

  async sendPushNotification(data: NotificationJobData, options?: JobsOptions) {
    return this.notificationQueue.add('send-push', data, {
      priority: 2,
      ...options,
    });
  }

  async sendInAppNotification(data: NotificationJobData, options?: JobsOptions) {
    return this.notificationQueue.add('send-in-app', data, {
      priority: 2,
      ...options,
    });
  }

  async sendBulkNotification(
    notifications: NotificationJobData[],
    options?: JobsOptions,
  ) {
    const jobs = notifications.map((notification) => ({
      name: 'send-bulk',
      data: notification,
      opts: {
        priority: 4,
        ...options,
      },
    }));

    return this.notificationQueue.addBulk(jobs);
  }

  // ==================== WEBHOOK QUEUE ====================

  async triggerWebhook(data: WebhookJobData, options?: JobsOptions) {
    return this.webhookQueue.add('trigger', data, {
      priority: 2,
      attempts: data.retryOnFail ? 3 : 1,
      ...options,
    });
  }

  async triggerBulkWebhooks(webhooks: WebhookJobData[], options?: JobsOptions) {
    const jobs = webhooks.map((webhook) => ({
      name: 'trigger',
      data: webhook,
      opts: {
        priority: 3,
        attempts: webhook.retryOnFail ? 3 : 1,
        ...options,
      },
    }));

    return this.webhookQueue.addBulk(jobs);
  }

  // ==================== AI PROCESSING QUEUE ====================

  async processEmbedding(input: string | string[], options?: JobsOptions) {
    return this.aiProcessingQueue.add(
      'embedding',
      {
        type: 'embedding',
        input,
      } as AiProcessingJobData,
      {
        priority: 3,
        ...options,
      },
    );
  }

  async processSummarization(input: string, options?: JobsOptions) {
    return this.aiProcessingQueue.add(
      'summarization',
      {
        type: 'summarization',
        input,
      } as AiProcessingJobData,
      {
        priority: 3,
        ...options,
      },
    );
  }

  async processClassification(input: string, categories: string[], options?: JobsOptions) {
    return this.aiProcessingQueue.add(
      'classification',
      {
        type: 'classification',
        input,
        options: { categories },
      } as AiProcessingJobData,
      {
        priority: 3,
        ...options,
      },
    );
  }

  async processExtraction(input: string, schema: Record<string, any>, options?: JobsOptions) {
    return this.aiProcessingQueue.add(
      'extraction',
      {
        type: 'extraction',
        input,
        options: { schema },
      } as AiProcessingJobData,
      {
        priority: 3,
        ...options,
      },
    );
  }

  // ==================== QUEUE MANAGEMENT ====================

  async getQueueStats(queueName: string) {
    const queue = this.getQueueByName(queueName);
    if (!queue) return null;

    const [waiting, active, completed, failed, delayed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getCompletedCount(),
      queue.getFailedCount(),
      queue.getDelayedCount(),
    ]);

    return {
      waiting,
      active,
      completed,
      failed,
      delayed,
      total: waiting + active + completed + failed + delayed,
    };
  }

  async getAllQueuesStats() {
    const stats: Record<string, any> = {};

    for (const queueName of Object.values(QUEUE_NAMES)) {
      stats[queueName] = await this.getQueueStats(queueName);
    }

    return stats;
  }

  async pauseQueue(queueName: string) {
    const queue = this.getQueueByName(queueName);
    if (queue) {
      await queue.pause();
      this.logger.log(`Queue ${queueName} paused`);
    }
  }

  async resumeQueue(queueName: string) {
    const queue = this.getQueueByName(queueName);
    if (queue) {
      await queue.resume();
      this.logger.log(`Queue ${queueName} resumed`);
    }
  }

  async cleanQueue(queueName: string, grace: number = 0, limit: number = 0, status?: 'completed' | 'failed') {
    const queue = this.getQueueByName(queueName);
    if (queue) {
      await queue.clean(grace, limit, status);
      this.logger.log(`Queue ${queueName} cleaned`);
    }
  }

  private getQueueByName(name: string): Queue | null {
    switch (name) {
      case QUEUE_NAMES.EMAIL:
        return this.emailQueue;
      case QUEUE_NAMES.NOTIFICATION:
        return this.notificationQueue;
      case QUEUE_NAMES.WEBHOOK:
        return this.webhookQueue;
      case QUEUE_NAMES.AI_PROCESSING:
        return this.aiProcessingQueue;
      default:
        return null;
    }
  }
}
