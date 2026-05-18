// src/queue/processors/notification.processor.ts
import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NAMES } from '../queue.constants';
import { NotificationJobData } from '../queue.service';

@Processor(QUEUE_NAMES.NOTIFICATION)
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);

  async process(job: Job<NotificationJobData>): Promise<any> {
    this.logger.log(`Processing notification job ${job.id}: ${job.name}`);

    switch (job.name) {
      case 'send-push':
        return this.sendPushNotification(job.data);
      case 'send-in-app':
        return this.sendInAppNotification(job.data);
      case 'send-bulk':
        return this.sendBulkNotification(job.data);
      default:
        throw new Error(`Unknown job name: ${job.name}`);
    }
  }

  private async sendPushNotification(data: NotificationJobData) {
    this.logger.log(`Sending push notification to user ${data.userId}`);

    // TODO: Integrate with push notification service (Firebase FCM, Apple APNS, etc.)
    await this.simulateNotificationSend(data);

    return {
      sent: true,
      userId: data.userId,
      type: 'push',
      notificationType: data.type,
    };
  }

  private async sendInAppNotification(data: NotificationJobData) {
    this.logger.log(`Sending in-app notification to user ${data.userId}`);

    // TODO: Store notification in database and emit via WebSocket
    await this.simulateNotificationSend(data);

    return {
      sent: true,
      userId: data.userId,
      type: 'in-app',
      notificationType: data.type,
    };
  }

  private async sendBulkNotification(data: NotificationJobData) {
    this.logger.log(`Sending bulk notification to user ${data.userId}`);

    await this.simulateNotificationSend(data);

    return {
      sent: true,
      userId: data.userId,
      type: 'bulk',
      notificationType: data.type,
    };
  }

  private async simulateNotificationSend(data: NotificationJobData): Promise<void> {
    // Simulate notification sending delay
    await new Promise((resolve) => setTimeout(resolve, 50));

    this.logger.debug(`Notification simulated: ${JSON.stringify({
      userId: data.userId,
      type: data.type,
      title: data.title,
    })}`);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<NotificationJobData>) {
    this.logger.log(`Notification job ${job.id} completed successfully`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<NotificationJobData>, error: Error) {
    this.logger.error(`Notification job ${job.id} failed: ${error.message}`, error.stack);
  }
}
