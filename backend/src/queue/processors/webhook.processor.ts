// src/queue/processors/webhook.processor.ts
import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import * as crypto from 'crypto';
import { QUEUE_NAMES } from '../queue.constants';
import { WebhookJobData } from '../queue.service';

@Processor(QUEUE_NAMES.WEBHOOK)
export class WebhookProcessor extends WorkerHost {
  private readonly logger = new Logger(WebhookProcessor.name);

  async process(job: Job<WebhookJobData>): Promise<any> {
    this.logger.log(`Processing webhook job ${job.id}: ${job.data.url}`);

    return this.triggerWebhook(job.data);
  }

  private async triggerWebhook(data: WebhookJobData) {
    const { url, method, headers = {}, body, secret } = data;

    // Add default headers
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'M3Flow-Webhook/1.0',
      ...headers,
    };

    // Add signature if secret is provided
    if (secret && body) {
      const signature = this.generateSignature(JSON.stringify(body), secret);
      requestHeaders['X-Webhook-Signature'] = signature;
      requestHeaders['X-Webhook-Timestamp'] = Date.now().toString();
    }

    try {
      const startTime = Date.now();

      const response = await fetch(url, {
        method,
        headers: requestHeaders,
        body: body ? JSON.stringify(body) : undefined,
      });

      const responseTime = Date.now() - startTime;
      const responseBody = await response.text();

      this.logger.log(`Webhook ${url} responded with status ${response.status} in ${responseTime}ms`);

      if (!response.ok) {
        throw new Error(`Webhook failed with status ${response.status}: ${responseBody}`);
      }

      return {
        success: true,
        url,
        status: response.status,
        responseTime,
        responseBody: responseBody.substring(0, 500), // Truncate for logging
      };
    } catch (error) {
      this.logger.error(`Webhook ${url} failed: ${error.message}`);
      throw error;
    }
  }

  private generateSignature(payload: string, secret: string): string {
    return crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<WebhookJobData>) {
    this.logger.log(`Webhook job ${job.id} completed successfully`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<WebhookJobData>, error: Error) {
    this.logger.error(`Webhook job ${job.id} failed: ${error.message}`, error.stack);
  }
}
