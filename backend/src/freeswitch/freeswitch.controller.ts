// src/freeswitch/freeswitch.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Query, 
  Body, 
  Param, 
  Logger, 
  HttpException, 
  HttpStatus,
  Headers 
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiQuery, 
  ApiBody 
} from '@nestjs/swagger';
import { FreeSwitchService } from './freeswitch.service';
import { VoiceCallsService } from '../conversations/voice-calls.service';
import { ContextService } from '../conversations/context.service';
import { OutboundCallsService } from '../conversations/outbound-calls.service';
import { Public } from '../common/decorators/public.decorator';
import { 
  FreeSwitchCallStartDto, 
  FreeSwitchBridgeDto, 
  FreeSwitchEventDto 
} from './dto/freeswitch-call.dto';

@ApiTags('freeswitch')
@Controller('freeswitch')
export class FreeSwitchController {
  private readonly logger = new Logger(FreeSwitchController.name);

  constructor(
    private readonly freeSwitchService: FreeSwitchService,
    private readonly voiceCallsService: VoiceCallsService,
    private readonly contextService: ContextService,
    private readonly outboundCallsService: OutboundCallsService,
  ) {}

  // =============================================================
  // ENDPOINTS APPELÉS PAR FREESWITCH (sans authentification)
  // =============================================================

  @Public()
  @Get('call/start')
  @ApiOperation({ summary: 'Handle call start from FreeSWITCH dialplan' })
  @ApiQuery({ name: 'caller', description: 'Caller phone number' })
  @ApiQuery({ name: 'dest', description: 'Destination number/extension' })
  @ApiQuery({ name: 'uuid', description: 'FreeSWITCH call UUID', required: false })
  @ApiResponse({ status: 200, description: 'Call routing decision' })
  async handleCallStart(
    @Query('caller') caller: string,
    @Query('dest') dest: string,
    @Query('uuid') uuid?: string,
  ) {
    this.logger.log(`📞 FreeSWITCH Call Start: ${caller} → ${dest} (UUID: ${uuid})`);
    
    try {
      // Validation des paramètres
      if (!caller || !dest) {
        throw new HttpException('Caller and destination are required', HttpStatus.BAD_REQUEST);
      }

      // Routage selon la destination
      if (dest === '8000') {
        // Assistant IA
        return await this.freeSwitchService.routeToAI(caller, dest, uuid);
        
      } else if (dest?.startsWith('10')) {
        // Extensions agents (1000-1099)
        return await this.freeSwitchService.routeToAgent(caller, dest, uuid);
        
      } else if (dest?.startsWith('campaign_')) {
        // Appels de campagne
        return await this.freeSwitchService.routeToCampaign(caller, dest, uuid);
        
      } else if (['9196', '9197', '9198'].includes(dest)) {
        // Extensions de test (echo, etc.)
        return {
          action: "immediate_transfer",
          destination: `${dest} XML default`
        };
        
      } else {
        // Routage par défaut
        return {
          action: "immediate_transfer", 
          destination: `${dest} XML default`
        };
      }
      
    } catch (error) {
      this.logger.error(`❌ Call Start Error: ${error.message}`, error.stack);
      
      return {
        action: "play_and_transfer",
        audio_file: "sounds/error.wav",
        transfer_destination: "9196 XML default", // Echo test en fallback
        error: error.message
      };
    }
  }

  @Public()
  @Get('crm/lookup/:phone')
  @ApiOperation({ summary: 'CRM lookup for FreeSWITCH scripts' })
  @ApiResponse({ status: 200, description: 'Customer information' })
  async crmLookup(@Param('phone') phone: string) {
    this.logger.log(`🔍 FreeSWITCH CRM Lookup: ${phone}`);
    
    try {
      const customerInfo = await this.freeSwitchService.lookupCustomer(phone);
      
      return {
        found: !!customerInfo,
        customer: customerInfo || null,
        vip: customerInfo?.tier === 'VIP',
        previous_calls: customerInfo?.call_count || 0,
        last_interaction: customerInfo?.last_interaction || null
      };
      
    } catch (error) {
      this.logger.error(`CRM Lookup Error: ${error.message}`, error.stack);
      
      return {
        found: false,
        customer: null,
        vip: false,
        previous_calls: 0,
        error: error.message
      };
    }
  }

  @Public()
  @Post('ai/process')
  @ApiOperation({ summary: 'Process AI conversation from FreeSWITCH' })
  @ApiBody({ description: 'Audio and context data' })
  @ApiResponse({ status: 200, description: 'AI response' })
  async handleAIProcess(
    @Body() data: {
      audio?: string;
      text?: string;
      contextId?: string;
      uuid?: string;
    }
  ) {
    this.logger.log(`🧠 FreeSWITCH AI Process: ${JSON.stringify(data)}`);
    
    try {
      return await this.freeSwitchService.processAIConversation(data);
      
    } catch (error) {
      this.logger.error(`AI Process Error: ${error.message}`, error.stack);
      
      return {
        action: "error",
        message: "AI processing failed",
        fallback: "transfer_to_agent"
      };
    }
  }

  @Public()
  @Post('events')
  @ApiOperation({ summary: 'Handle FreeSWITCH events via Event Socket' })
  @ApiBody({ type: FreeSwitchEventDto })
  @ApiResponse({ status: 200, description: 'Event processed' })
  async handleEvent(@Body() eventData: FreeSwitchEventDto) {
    this.logger.log(`📡 FreeSWITCH Event: ${eventData.eventName} - ${eventData.uuid}`);
    
    try {
      await this.freeSwitchService.handleEvent(eventData);
      
      return { success: true, processed: true };
      
    } catch (error) {
      this.logger.error(`Event Handler Error: ${error.message}`, error.stack);
      
      return { success: false, error: error.message };
    }
  }

  // =============================================================
  // ENDPOINTS BRIDGE VERS VOS SERVICES EXISTANTS
  // =============================================================

  @Public()
  @Post('voice/bridge')
  @ApiOperation({ summary: 'Bridge FreeSWITCH calls to existing voice service' })
  @ApiBody({ type: FreeSwitchBridgeDto })
  @ApiResponse({ status: 200, description: 'Call bridged successfully' })
  async bridgeToVoice(@Body() bridgeData: FreeSwitchBridgeDto) {
    this.logger.log(`🌉 FreeSWITCH Bridge: ${JSON.stringify(bridgeData)}`);
    
    try {
      // Utilise directement votre VoiceCallsService existant
      const callResult = await this.voiceCallsService.initiateCall(
        bridgeData.phoneNumber,
        bridgeData.agentId,
        {
          callerId: bridgeData.callerId,
          conversationId: bridgeData.conversationId,
          contextData: {
            ...bridgeData.contextData,
            source: 'freeswitch',
            bridgedAt: new Date().toISOString()
          }
        }
      );
      
      return {
        success: true,
        callId: callResult.callId,
        externalCallId: callResult.externalCallId,
        status: callResult.status
      };
      
    } catch (error) {
      this.logger.error(`Voice Bridge Error: ${error.message}`, error.stack);
      
      return {
        success: false,
        error: error.message
      };
    }
  }

  @Public()
  @Post('campaign/bridge')
  @ApiOperation({ summary: 'Bridge FreeSWITCH to campaign system' })
  @ApiResponse({ status: 200, description: 'Campaign call bridged' })
  async bridgeToCampaign(
    @Body() data: {
      campaignId: string;
      phoneNumber: string;
      callbackData?: any;
    }
  ) {
    this.logger.log(`📞 Campaign Bridge: ${data.campaignId} → ${data.phoneNumber}`);
    
    try {
      // Utilise votre OutboundCallsService existant
      const result = await this.outboundCallsService.handleCallStatusCallback(
        data.callbackData || { status: 'connected', source: 'freeswitch' },
        data.campaignId,
        data.phoneNumber
      );
      
      return {
        success: true,
        result
      };
      
    } catch (error) {
      this.logger.error(`Campaign Bridge Error: ${error.message}`, error.stack);
      
      return {
        success: false,
        error: error.message
      };
    }
  }

  // =============================================================
  // ENDPOINTS DE MONITORING ET HEALTH
  // =============================================================

  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Health check for FreeSWITCH integration' })
  @ApiResponse({ status: 200, description: 'Service health status' })
  async healthCheck() {
    try {
      // Tester la connectivité avec vos services
      const voicesAvailable = await this.voiceCallsService.getAvailableVoices()
        .then(() => true)
        .catch(() => false);
        
      return {
        status: 'ok',
        service: 'freeswitch-integration',
        timestamp: new Date().toISOString(),
        integrations: {
          voice_calls_service: 'connected',
          context_service: 'connected',
          outbound_calls_service: 'connected',
          elevenlabs_tts: voicesAvailable ? 'available' : 'unavailable'
        }
      };
      
    } catch (error) {
      return {
        status: 'error',
        service: 'freeswitch-integration',
        timestamp: new Date().toISOString(),
        error: error.message
      };
    }
  }

  @Public()
  @Get('stats')
  @ApiOperation({ summary: 'FreeSWITCH integration statistics' })
  @ApiResponse({ status: 200, description: 'Integration statistics' })
  async getStats() {
    try {
      const stats = await this.freeSwitchService.getStats();
      
      return stats;
      
    } catch (error) {
      throw new HttpException(
        `Failed to get stats: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  // =============================================================
  // ENDPOINTS DE TEST
  // =============================================================

  @Public()
  @Post('test/tts')
  @ApiOperation({ summary: 'Test TTS integration with FreeSWITCH' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        text: { type: 'string' },
        voiceId: { type: 'string' }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'TTS test result' })
  async testTTS(@Body() data: { text: string; voiceId?: string }) {
    try {
      // Utilise votre VoiceCallsService pour TTS
      const result = await this.voiceCallsService.textToSpeech(
        data.text,
        data.voiceId
      );
      
      return {
        success: true,
        contentType: result.contentType,
        audioLength: result.audio.length
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  @Public()
  @Get('test/context/:phone')
  @ApiOperation({ summary: 'Test context lookup for FreeSWITCH' })
  @ApiResponse({ status: 200, description: 'Context test result' })
  async testContext(@Param('phone') phone: string) {
    try {
      // Test votre ContextService
      const context = await this.contextService.getContext({
        callId: `test_${phone}_${Date.now()}`
      });
      
      return {
        success: true,
        contextId: context.contextId,
        variables: context.variables,
        channelData: context.channelData
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}