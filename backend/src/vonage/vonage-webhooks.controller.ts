// src/vonage/vonage-webhooks.controller.ts
import { Controller, Post, Body, Res, Logger, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { VonageService } from './vonage.service';
import { VonageAnswerWebhookDto } from './dto/vonage-answer-webhook.dto';
import { VonageEventWebhookDto } from './dto/vonage-event-webhook.dto';

@ApiTags('Vonage Webhooks')
@Controller('webhooks/vonage')
export class VonageWebhooksController {
  private readonly logger = new Logger(VonageWebhooksController.name);

  constructor(private readonly vonageService: VonageService) {}

  @Public()
  @Post('answer')
  @ApiOperation({ summary: 'Handle Vonage answer webhook' })
  @ApiResponse({ status: 200, description: 'NCCO returned successfully' })
  @ApiResponse({ status: 400, description: 'Invalid webhook data' })
  async handleAnswerWebhook(
    @Body() webhookData: VonageAnswerWebhookDto,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Answer webhook received for call: ${webhookData.uuid}`);
      this.logger.debug('Answer webhook data:', webhookData);

      // Generate appropriate NCCO response
      const ncco = this.vonageService.generateAnswerNCCO({
        text: 'Bonjour, vous êtes connecté à notre service. Veuillez patienter...',
        language: 'fr-FR',
        eventUrl: process.env.API_URL || 'http://localhost:3010/api/v1'
      });

      // Return NCCO as JSON
      return res.status(HttpStatus.OK).json(ncco);
    } catch (error) {
      this.logger.error('Error handling answer webhook:', error);
      
      // Return a basic NCCO even on error
      const errorNcco = [{
        action: 'talk',
        text: 'Désolé, une erreur est survenue. Veuillez réessayer plus tard.',
        language: 'fr-FR'
      }];
      
      return res.status(HttpStatus.OK).json(errorNcco);
    }
  }

  @Public()
  @Post('event')
  @ApiOperation({ summary: 'Handle Vonage event webhook' })
  @ApiResponse({ status: 200, description: 'Event processed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid webhook data' })
  async handleEventWebhook(
    @Body() webhookData: VonageEventWebhookDto,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Event webhook received: ${webhookData.status} for call ${webhookData.uuid}`);
      this.logger.debug('Event webhook data:', webhookData);

      // Process the status callback
      const statusUpdate = this.vonageService.processStatusCallback(webhookData);
      
      // Here you would typically update your database
      // For now, just log the status update
      this.logger.log(`Call status update:`, statusUpdate);

      // Respond with 200 to acknowledge receipt
      return res.status(HttpStatus.OK).json({ 
        message: 'Event processed successfully',
        callId: webhookData.uuid,
        status: webhookData.status 
      });
    } catch (error) {
      this.logger.error('Error handling event webhook:', error);
      
      // Still return 200 to prevent Vonage from retrying
      return res.status(HttpStatus.OK).json({ 
        message: 'Event received but processing failed',
        error: error.message 
      });
    }
  }

  @Public()
  @Post('recording')
  @ApiOperation({ summary: 'Handle Vonage recording webhook' })
  @ApiResponse({ status: 200, description: 'Recording processed successfully' })
  async handleRecordingWebhook(
    @Body() webhookData: any,
    @Res() res: Response,
  ) {
    try {
      this.logger.log(`Recording webhook received for call: ${webhookData.conversation_uuid}`);
      this.logger.debug('Recording webhook data:', webhookData);

      // Process recording data
      const recordingInfo = {
        conversationUuid: webhookData.conversation_uuid,
        recordingUuid: webhookData.recording_uuid,
        recordingUrl: webhookData.recording_url,
        size: webhookData.size,
        startTime: webhookData.start_time,
        endTime: webhookData.end_time
      };

      // Here you would typically save recording info to database
      this.logger.log('Recording info:', recordingInfo);

      return res.status(HttpStatus.OK).json({ 
        message: 'Recording processed successfully',
        recordingUuid: webhookData.recording_uuid 
      });
    } catch (error) {
      this.logger.error('Error handling recording webhook:', error);
      
      return res.status(HttpStatus.OK).json({ 
        message: 'Recording received but processing failed',
        error: error.message 
      });
    }
  }
}