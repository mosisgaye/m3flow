// src/vonage/vonage.service.ts
import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Vonage } from '@vonage/server-sdk';
import { Voice } from '@vonage/voice';
import { Auth } from '@vonage/auth';

@Injectable()
export class VonageService {
  private readonly logger = new Logger(VonageService.name);
  private readonly vonageClient: Vonage | null;
  private readonly vonagePhoneNumber: string;
  private readonly voiceApi: Voice | null;

  constructor(private readonly configService: ConfigService) {
    // Initialize Vonage client if credentials are available
    const vonageApiKey = this.configService.get<string>('VONAGE_API_KEY');
    const vonageApiSecret = this.configService.get<string>('VONAGE_API_SECRET');
    const vonageApplicationId = this.configService.get<string>('VONAGE_APPLICATION_ID');
    this.vonagePhoneNumber = this.configService.get<string>('VONAGE_PHONE_NUMBER');

    if (vonageApiKey && vonageApiSecret && vonageApiKey !== 'your-vonage-api-key') {
      try {
        const credentials = new Auth({
          apiKey: vonageApiKey,
          apiSecret: vonageApiSecret,
          applicationId: vonageApplicationId,
        });
        
        this.vonageClient = new Vonage(credentials);
        this.voiceApi = this.vonageClient.voice;
        this.logger.log('Vonage client initialized successfully');
      } catch (error) {
        this.logger.error('Failed to initialize Vonage client:', error);
        this.vonageClient = null;
        this.voiceApi = null;
      }
    } else {
      this.vonageClient = null;
      this.voiceApi = null;
      this.logger.warn('Vonage credentials not found or using placeholder values');
    }
  }

  /**
   * Create an outbound voice call
   */
  async createCall(callParams: {
    to: string;
    callerId?: string;
    webhookUrl: string;
    eventUrl?: string;
  }) {
    if (!this.voiceApi) {
      throw new HttpException('Vonage client not initialized', HttpStatus.SERVICE_UNAVAILABLE);
    }

    try {
      this.logger.log(`Creating call to ${callParams.to}`);

      const callOptions = {
        to: [{
          type: 'phone' as const,
          number: callParams.to.replace(/\D/g, '') // Remove non-digits
        }],
        from: {
          type: 'phone' as const,
          number: callParams.callerId || this.vonagePhoneNumber
        },
        answerUrl: [`${callParams.webhookUrl}/webhooks/vonage/answer`],
        eventUrl: callParams.eventUrl ? [`${callParams.eventUrl}/webhooks/vonage/event`] : undefined
      };

      const call = await this.voiceApi.createOutboundCall(callOptions);
      
      this.logger.log(`Call created successfully: ${call.uuid}`);

      return {
        externalCallId: call.uuid,
        status: this.mapVonageStatusToInternal(call.status),
        vonageStatus: call.status,
        vonageData: {
          uuid: call.uuid,
          status: call.status,
          direction: call.direction,
          conversation_uuid: call.conversationUUID
        }
      };
    } catch (error) {
      this.logger.error('Failed to create call:', error);
      throw new HttpException(
        `Failed to initiate call: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * End an active call
   */
  async endCall(callId: string): Promise<void> {
    if (!this.voiceApi) {
      throw new HttpException('Vonage client not initialized', HttpStatus.SERVICE_UNAVAILABLE);
    }

    try {
      await this.voiceApi.hangupCall(callId);
      this.logger.log(`Call ${callId} ended successfully`);
    } catch (error) {
      this.logger.error(`Failed to end call ${callId}:`, error);
      throw new HttpException(
        `Failed to end call: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get call details
   */
  async getCallDetails(callId: string) {
    if (!this.voiceApi) {
      throw new HttpException('Vonage client not initialized', HttpStatus.SERVICE_UNAVAILABLE);
    }

    try {
      const call = await this.voiceApi.getCall(callId);
      return {
        uuid: call.uuid,
        status: call.status,
        direction: call.direction,
        rate: call.rate,
        price: call.price,
        duration: call.duration,
        start_time: call.startTime,
        end_time: call.endTime,
        to: call.to,
        from: call.from
      };
    } catch (error) {
      this.logger.error(`Failed to get call details for ${callId}:`, error);
      throw new HttpException(
        `Failed to get call details: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Map Vonage call status to internal status
   */
  private mapVonageStatusToInternal(vonageStatus: string): string {
    switch (vonageStatus?.toLowerCase()) {
      case 'started':
        return 'INITIATED';
      case 'ringing':
        return 'RINGING';
      case 'answered':
        return 'IN_PROGRESS';
      case 'completed':
        return 'COMPLETED';
      case 'busy':
        return 'BUSY';
      case 'cancelled':
        return 'CANCELLED';
      case 'failed':
        return 'FAILED';
      case 'rejected':
        return 'NO_ANSWER';
      case 'timeout':
        return 'NO_ANSWER';
      default:
        return 'UNKNOWN';
    }
  }

  /**
   * Process status callback from Vonage webhook
   */
  processStatusCallback(callbackData: any): {
    externalCallId: string;
    status: string;
    vonageStatus: string;
    duration?: number;
    endTime?: Date;
  } {
    const vonageStatus = callbackData.status;
    const status = this.mapVonageStatusToInternal(vonageStatus);

    const result = {
      externalCallId: callbackData.uuid,
      status,
      vonageStatus,
      duration: callbackData.duration ? parseInt(callbackData.duration) : undefined,
      endTime: callbackData.end_time ? new Date(callbackData.end_time) : undefined,
    };

    this.logger.log(`Processing Vonage callback: ${vonageStatus} -> ${status} for call ${callbackData.uuid}`);
    
    return result;
  }

  /**
   * Generate NCCO (Nexmo Call Control Objects) for answering calls
   */
  generateAnswerNCCO(params: {
    text?: string;
    voiceId?: string;
    language?: string;
    eventUrl?: string;
  }) {
    const ncco = [];

    if (params.text) {
      ncco.push({
        action: 'talk',
        text: params.text,
        language: params.language || 'en-US',
        style: params.voiceId ? parseInt(params.voiceId) : 0
      });
    }

    // Add recording if needed
    ncco.push({
      action: 'record',
      format: 'wav',
      endOnSilence: 3,
      endOnKey: '#',
      timeOut: 30,
      beepStart: true,
      eventUrl: params.eventUrl ? [`${params.eventUrl}/webhooks/vonage/recording`] : undefined
    });

    return ncco;
  }

  /**
   * Check if Vonage is properly configured
   */
  isConfigured(): boolean {
    return this.vonageClient !== null && this.voiceApi !== null;
  }

  /**
   * Get client status for health checks
   */
  getClientStatus() {
    return {
      isConfigured: this.isConfigured(),
      phoneNumber: this.vonagePhoneNumber,
      clientType: 'Vonage Voice API'
    };
  }
}