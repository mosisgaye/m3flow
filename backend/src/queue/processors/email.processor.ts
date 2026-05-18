// src/queue/processors/email.processor.ts
import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NAMES } from '../queue.constants';
import { EmailJobData } from '../queue.service';

@Processor(QUEUE_NAMES.EMAIL)
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  async process(job: Job<EmailJobData>): Promise<any> {
    this.logger.log(`Processing email job ${job.id}: ${job.name}`);

    switch (job.name) {
      case 'send-welcome':
        return this.sendWelcomeEmail(job.data);
      case 'send-notification':
        return this.sendNotificationEmail(job.data);
      case 'send-password-reset':
        return this.sendPasswordResetEmail(job.data);
      case 'send-bulk':
        return this.sendBulkEmail(job.data);
      default:
        throw new Error(`Unknown job name: ${job.name}`);
    }
  }

  private async sendWelcomeEmail(data: EmailJobData) {
    this.logger.log(`Sending welcome email to ${data.to}`);

    // TODO: Integrate with actual email service (SendGrid, SES, etc.)
    // For now, just log the action
    await this.simulateEmailSend(data);

    return { sent: true, to: data.to, template: data.template };
  }

  private async sendNotificationEmail(data: EmailJobData) {
    this.logger.log(`Sending notification email to ${data.to}`);

    await this.simulateEmailSend(data);

    return { sent: true, to: data.to, template: data.template };
  }

  private async sendPasswordResetEmail(data: EmailJobData) {
    this.logger.log(`Sending password reset email to ${data.to}`);

    await this.simulateEmailSend(data);

    return { sent: true, to: data.to, template: data.template };
  }

  private async sendBulkEmail(data: EmailJobData) {
    this.logger.log(`Sending bulk email to ${data.to}`);

    await this.simulateEmailSend(data);

    return { sent: true, to: data.to, template: data.template };
  }

  private async simulateEmailSend(data: EmailJobData): Promise<void> {
    // Simulate email sending delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    this.logger.debug(`Email simulated: ${JSON.stringify({
      to: data.to,
      subject: data.subject,
      template: data.template,
    })}`);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<EmailJobData>) {
    this.logger.log(`Email job ${job.id} completed successfully`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<EmailJobData>, error: Error) {
    this.logger.error(`Email job ${job.id} failed: ${error.message}`, error.stack);
  }

  @OnWorkerEvent('progress')
  onProgress(job: Job<EmailJobData>, progress: number) {
    this.logger.debug(`Email job ${job.id} progress: ${progress}%`);
  }
}
