import { Controller, Get, Post, Body, Param, Query, Res, HttpStatus, NotFoundException, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { VoiceCallsService } from './voice-calls.service';
import { OutboundCallsService } from './outbound-calls.service';
import { TextToSpeechDto } from './dto/text-to-speech.dto';
import { Response } from 'express';

@ApiTags('voice')
@Controller('voice')
export class VoiceCallsController {
  constructor(
    private readonly voiceCallsService: VoiceCallsService,
    private readonly outboundCallsService: OutboundCallsService
  ) {}

  @Get('voices')
  @ApiOperation({ summary: 'Get available voices from ElevenLabs' })
  @ApiResponse({ status: 200, description: 'Returns available voices' })
  @ApiResponse({ status: 503, description: 'ElevenLabs API key not configured' })
  async getVoices() {
    return this.voiceCallsService.getAvailableVoices();
  }

  @Post('tts')
  @ApiOperation({ summary: 'Convert text to speech using ElevenLabs' })
  @ApiBody({ type: TextToSpeechDto })
  @ApiResponse({ status: 200, description: 'Returns audio stream' })
  async textToSpeech(@Body() textToSpeechDto: TextToSpeechDto, @Res() res: Response) {
    try {
      const { text, voiceId, model } = textToSpeechDto;
      const result = await this.voiceCallsService.textToSpeech(text, voiceId, model);
      
      res.setHeader('Content-Type', result.contentType);
      return res.send(result.audio);
    } catch (error) {
      return res.status(error.status || HttpStatus.INTERNAL_SERVER_ERROR).json({
        message: error.message || 'An error occurred during text-to-speech processing',
        statusCode: error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      });
    }
  }

  @Post('call')
  @ApiOperation({ summary: 'Initiate a phone call' })
  @ApiResponse({ status: 200, description: 'Call initiated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request parameters' })
  @ApiResponse({ status: 503, description: 'Twilio service unavailable' })
  async initiateCall(@Body() callData: {
    phoneNumber: string;
    agentId: string;
    callerId?: string;
    twiml?: string;
    conversationId?: string;
  }) {
    if (!callData.phoneNumber || !callData.agentId) {
      throw new BadRequestException('Phone number and agent ID are required');
    }
    
    return this.voiceCallsService.initiateCall(
      callData.phoneNumber,
      callData.agentId,
      {
        callerId: callData.callerId,
        twiml: callData.twiml,
        conversationId: callData.conversationId
      }
    );
  }

  @Post('call/:callId/end')
  @ApiOperation({ summary: 'End an active call' })
  @ApiParam({ name: 'callId', description: 'ID of the call to end' })
  @ApiResponse({ status: 200, description: 'Call ended successfully' })
  @ApiResponse({ status: 404, description: 'Call not found' })
  async endCall(@Param('callId') callId: string) {
    return this.voiceCallsService.endCall(callId);
  }

  @Get('call/:callId')
  @ApiOperation({ summary: 'Get call status' })
  @ApiParam({ name: 'callId', description: 'ID of the call' })
  @ApiResponse({ status: 200, description: 'Call details' })
  @ApiResponse({ status: 404, description: 'Call not found' })
  async getCallStatus(@Param('callId') callId: string) {
    return this.voiceCallsService.getCallStatus(callId);
  }

  @Post('status-callback')
  @ApiOperation({ summary: 'Handle Twilio call status callback' })
  @ApiResponse({ status: 200, description: 'Callback processed successfully' })
  async handleStatusCallback(@Body() callbackData: any) {
    return this.voiceCallsService.processStatusCallback(callbackData);
  }

  @Post('campaign-callback')
  @ApiOperation({ summary: 'Handle Twilio call status callback for campaign calls' })
  @ApiQuery({ name: 'campaignId', description: 'ID of the campaign' })
  @ApiQuery({ name: 'phoneNumber', description: 'Phone number called' })
  @ApiResponse({ status: 200, description: 'Callback processed successfully' })
  async handleCampaignCallback(
    @Body() callbackData: any,
    @Query('campaignId') campaignId: string,
    @Query('phoneNumber') phoneNumber: string
  ) {
    if (!campaignId || !phoneNumber) {
      throw new BadRequestException('Campaign ID and phone number are required');
    }
    
    return this.outboundCallsService.handleCallStatusCallback(callbackData, campaignId, phoneNumber);
  }

  @Post('campaign')
  @ApiOperation({ summary: 'Create a new outbound call campaign' })
  @ApiResponse({ status: 201, description: 'Campaign created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request parameters' })
  async createCampaign(@Body() campaignData: {
    name: string;
    agentId: string;
    phoneNumbers: string[];
    script: string;
    scheduleType?: 'immediate' | 'scheduled';
    scheduledTime?: string;
    maxConcurrentCalls?: number;
    metadata?: Record<string, any>;
  }) {
    // Validate required fields
    if (!campaignData.name || !campaignData.agentId || !campaignData.phoneNumbers || !campaignData.script) {
      throw new BadRequestException('Name, agent ID, phone numbers, and script are required');
    }
    
    // Parse scheduled time if provided
    let scheduledTime: Date | undefined;
    if (campaignData.scheduleType === 'scheduled' && campaignData.scheduledTime) {
      scheduledTime = new Date(campaignData.scheduledTime);
      if (isNaN(scheduledTime.getTime())) {
        throw new BadRequestException('Invalid scheduled time format');
      }
    }
    
    return this.outboundCallsService.createCampaign({
      ...campaignData,
      scheduledTime
    });
  }

  @Post('campaign/:campaignId/start')
  @ApiOperation({ summary: 'Start a campaign' })
  @ApiParam({ name: 'campaignId', description: 'ID of the campaign to start' })
  @ApiResponse({ status: 200, description: 'Campaign started successfully' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  async startCampaign(@Param('campaignId') campaignId: string) {
    return this.outboundCallsService.startCampaign(campaignId);
  }

  @Post('campaign/:campaignId/pause')
  @ApiOperation({ summary: 'Pause a campaign' })
  @ApiParam({ name: 'campaignId', description: 'ID of the campaign to pause' })
  @ApiResponse({ status: 200, description: 'Campaign paused successfully' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  async pauseCampaign(@Param('campaignId') campaignId: string) {
    return this.outboundCallsService.pauseCampaign(campaignId);
  }

  @Post('campaign/:campaignId/cancel')
  @ApiOperation({ summary: 'Cancel a campaign' })
  @ApiParam({ name: 'campaignId', description: 'ID of the campaign to cancel' })
  @ApiResponse({ status: 200, description: 'Campaign cancelled successfully' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  async cancelCampaign(@Param('campaignId') campaignId: string) {
    return this.outboundCallsService.cancelCampaign(campaignId);
  }

  @Get('campaign/:campaignId')
  @ApiOperation({ summary: 'Get campaign status' })
  @ApiParam({ name: 'campaignId', description: 'ID of the campaign' })
  @ApiResponse({ status: 200, description: 'Campaign details' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  async getCampaignStatus(@Param('campaignId') campaignId: string) {
    return this.outboundCallsService.getCampaignStatus(campaignId);
  }

  @Get('campaigns')
  @ApiOperation({ summary: 'Get all campaigns' })
  @ApiResponse({ status: 200, description: 'List of campaigns' })
  async getAllCampaigns() {
    return this.outboundCallsService.getAllCampaigns();
  }
}