import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { VoiceCallsService } from './voice-calls.service';
import { OutboundCallsService } from './outbound-calls.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';

@ApiTags('Calls')
@Controller('calls')
export class CallsController {
  constructor(
    private readonly voiceCallsService: VoiceCallsService,
    private readonly outboundCallsService: OutboundCallsService,
  ) {}

  // Single call endpoints
  @Post('initiate')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Initiate a new call' })
  @ApiResponse({ status: 201, description: 'Call initiated successfully' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        phoneNumber: { type: 'string', example: '+15551234567' },
        agentId: { type: 'string', example: 'agent-uuid' },
        callerId: { type: 'string', example: '+15557654321' },
        twiml: { type: 'string' },
        conversationId: { type: 'string' },
      },
      required: ['phoneNumber', 'agentId'],
    },
  })
  async initiateCall(
    @Body('phoneNumber') phoneNumber: string,
    @Body('agentId') agentId: string,
    @Body('callerId') callerId?: string,
    @Body('twiml') twiml?: string,
    @Body('conversationId') conversationId?: string,
  ) {
    return this.voiceCallsService.initiateCall(phoneNumber, agentId, {
      callerId,
      twiml,
      conversationId,
    });
  }

  @Get('status/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get call status' })
  @ApiResponse({ status: 200, description: 'Call status retrieved successfully' })
  async getCallStatus(@Param('id') id: string) {
    return this.voiceCallsService.getCallStatus(id);
  }

  @Post('end/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'End an active call' })
  @ApiResponse({ status: 200, description: 'Call ended successfully' })
  async endCall(@Param('id') id: string) {
    return this.voiceCallsService.endCall(id);
  }

  @Post('tts')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Convert text to speech' })
  @ApiResponse({ status: 200, description: 'Text converted to speech successfully' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        text: { type: 'string', example: 'Hello, this is a test message.' },
        voiceId: { type: 'string' },
        model: { type: 'string' },
      },
      required: ['text'],
    },
  })
  async textToSpeech(
    @Body('text') text: string,
    @Body('voiceId') voiceId?: string,
    @Body('model') model?: string,
  ) {
    return this.voiceCallsService.textToSpeech(text, voiceId, model);
  }

  @Get('voices')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get available TTS voices' })
  @ApiResponse({ status: 200, description: 'Available voices retrieved successfully' })
  async getVoices() {
    return this.voiceCallsService.getAvailableVoices();
  }

  // Campaign endpoints
  @Post('campaign/create')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new call campaign' })
  @ApiResponse({ status: 201, description: 'Campaign created successfully' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Q2 Sales Outreach' },
        agentId: { type: 'string', example: 'agent-uuid' },
        phoneNumbers: { 
          type: 'array', 
          items: { type: 'string' },
          example: ['+15551234567', '+15551234568'] 
        },
        script: { type: 'string' },
        scheduleType: { type: 'string', enum: ['immediate', 'scheduled'] },
        scheduledTime: { type: 'string', format: 'date-time' },
        maxConcurrentCalls: { type: 'number', example: 3 },
      },
      required: ['name', 'agentId', 'phoneNumbers', 'script'],
    },
  })
  async createCampaign(@Body() campaignData: any) {
    return this.outboundCallsService.createCampaign(campaignData);
  }

  @Get('campaigns')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get all call campaigns' })
  @ApiResponse({ status: 200, description: 'Campaigns retrieved successfully' })
  async getAllCampaigns() {
    return this.outboundCallsService.getAllCampaigns();
  }

  @Get('campaign/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get campaign status' })
  @ApiResponse({ status: 200, description: 'Campaign status retrieved successfully' })
  async getCampaignStatus(@Param('id') id: string) {
    return this.outboundCallsService.getCampaignStatus(id);
  }

  @Post('campaign/:id/start')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Start a campaign' })
  @ApiResponse({ status: 200, description: 'Campaign started successfully' })
  async startCampaign(@Param('id') id: string) {
    return this.outboundCallsService.startCampaign(id);
  }

  @Post('campaign/:id/pause')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Pause a campaign' })
  @ApiResponse({ status: 200, description: 'Campaign paused successfully' })
  async pauseCampaign(@Param('id') id: string) {
    return this.outboundCallsService.pauseCampaign(id);
  }

  @Post('campaign/:id/cancel')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Cancel a campaign' })
  @ApiResponse({ status: 200, description: 'Campaign cancelled successfully' })
  async cancelCampaign(@Param('id') id: string) {
    return this.outboundCallsService.cancelCampaign(id);
  }

  // Webhook endpoints
  @Post('webhook/status')
  @ApiOperation({ summary: 'Handle call status callback from provider' })
  @ApiResponse({ status: 200, description: 'Callback processed successfully' })
  async handleStatusCallback(@Body() callbackData: any) {
    return this.voiceCallsService.processStatusCallback(callbackData);
  }

  @Post('webhook/campaign')
  @ApiOperation({ summary: 'Handle campaign call status callback from provider' })
  @ApiResponse({ status: 200, description: 'Campaign callback processed successfully' })
  async handleCampaignCallback(
    @Body() callbackData: any,
    @Query('campaignId') campaignId: string,
    @Query('phoneNumber') phoneNumber: string,
  ) {
    return this.outboundCallsService.handleCallStatusCallback(
      callbackData,
      campaignId,
      phoneNumber,
    );
  }
}