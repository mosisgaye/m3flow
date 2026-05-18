import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ConfigService } from '@nestjs/config';
import { ContextService } from './context.service';
import axios from 'axios';
import * as twilio from 'twilio';
import { CallInstance } from 'twilio/lib/rest/api/v2010/account/call';

@Injectable()
export class VoiceCallsService {
  private readonly logger = new Logger(VoiceCallsService.name);
  private readonly elevenlabsApiKey: string;
  private readonly elevenlabsApiUrl = 'https://api.elevenlabs.io/v1';
  private readonly twilioClient: twilio.Twilio;
  private readonly twilioPhoneNumber: string;
  
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private contextService: ContextService
  ) {
    this.elevenlabsApiKey = this.configService.get<string>('ELEVENLABS_API_KEY');
    
    // Initialize Twilio client if credentials are available
    const twilioAccountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
    const twilioAuthToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');
    this.twilioPhoneNumber = this.configService.get<string>('TWILIO_PHONE_NUMBER');
    
    if (twilioAccountSid && twilioAuthToken && twilioAccountSid.startsWith('AC')) {
      this.twilioClient = twilio(twilioAccountSid, twilioAuthToken);
      this.logger.log('Twilio client initialized');
    } else {
      this.twilioClient = null; // S'assurer que le client est null
      this.logger.warn('Twilio credentials not found or invalid');
    }
  }

  async findAll() {
    this.logger.log('Voice calls service findAll called');
    return { data: [], meta: { total: 0 } };
  }
  
  async findOne(id: string) {
    this.logger.log(`Voice calls service findOne called with id: ${id}`);
    return null;
  }

  async textToSpeech(text: string, voiceId?: string, model?: string) {
    try {
      // Use default voice ID if not provided
      const voice = voiceId || '21m00Tcm4TlvDq8ikWAM'; // Default ElevenLabs voice ID (Rachel)
      const modelId = model || 'eleven_monolingual_v1';
      
      if (!this.elevenlabsApiKey) {
        throw new HttpException('ElevenLabs API key not configured', HttpStatus.SERVICE_UNAVAILABLE);
      }

      // Call ElevenLabs API
      const response = await axios.post(
        `${this.elevenlabsApiUrl}/text-to-speech/${voice}`,
        {
          text,
          model_id: modelId,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'xi-api-key': this.elevenlabsApiKey,
            'Content-Type': 'application/json'
          },
          responseType: 'arraybuffer'
        }
      );

      return {
        audio: response.data,
        contentType: 'audio/mpeg'
      };
    } catch (error) {
      this.logger.error(`Error in text-to-speech: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        `Failed to generate speech: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getAvailableVoices() {
    try {
      if (!this.elevenlabsApiKey) {
        throw new HttpException('ElevenLabs API key not configured', HttpStatus.SERVICE_UNAVAILABLE);
      }

      const response = await axios.get(
        `${this.elevenlabsApiUrl}/voices`,
        {
          headers: {
            'xi-api-key': this.elevenlabsApiKey,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      this.logger.error(`Error getting available voices: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        `Failed to get available voices: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  // Twilio integration methods

  /**
   * Initialize an outbound call to a given phone number
   */
  async initiateCall(
    phoneNumber: string, 
    agentId: string, 
    callParams: {
      callerId?: string;
      twiml?: string;
      statusCallback?: string;
      conversationId?: string;
      contextData?: Record<string, any>; // Données de contexte à transférer
    } = {}
  ) {
    try {
      if (!this.twilioClient) {
        throw new HttpException('Twilio client not initialized', HttpStatus.SERVICE_UNAVAILABLE);
      }

      // Check if agent exists
      const agent = await this.prisma.chatAgent.findUnique({
        where: { id: agentId }
      });

      if (!agent) {
        throw new HttpException(`Agent with ID ${agentId} not found`, HttpStatus.NOT_FOUND);
      }

      // Generate a default TwiML if not provided
      const twiml = callParams.twiml || 
        `<Response>
          <Say>Hello, this is an automated call from ${agent.name}.</Say>
          <Pause length="1"/>
          <Say>We'll connect you with our AI assistant in a moment.</Say>
         </Response>`;

      // Create the call in Twilio
      const callOptions: any = {
        to: phoneNumber,
        from: callParams.callerId || this.twilioPhoneNumber,
        twiml,
        statusCallback: callParams.statusCallback || `${this.configService.get('API_URL')}/api/v1/voice/status-callback`,
        statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
        statusCallbackMethod: 'POST'
      };

      const call: CallInstance = await this.twilioClient.calls.create(callOptions);

      // Préparer les métadonnées avec le contexte
      let metadata: any = {
        twilioStatus: call.status,
        twilioData: {
          accountSid: call.accountSid,
          direction: call.direction,
          price: call.price,
          duration: call.duration
        }
      };
      
      // Gérer le contexte
      if (callParams.conversationId) {
        // Si nous avons un conversationId, récupérer ou créer le contexte
        const context = await this.contextService.getContext({ conversationId: callParams.conversationId });
        
        // Ajouter l'ID du contexte aux métadonnées
        metadata.contextId = context.contextId;
        
        // Ajouter un événement de transition dans l'historique du contexte
        await this.contextService.markChannelTransition(
          context.contextId, 
          'chat', 
          'voice', 
          { agentId, phoneNumber, callSid: call.sid }
        );
        
        // Ajouter des données supplémentaires au contexte si fournies
        if (callParams.contextData) {
          await this.contextService.updateContext(context.contextId, {
            variables: callParams.contextData,
            channelData: {
              voice: {
                lastCallSid: call.sid,
                phoneNumber
              }
            }
          });
        }
      }

      // Create a record in the database
      const voiceCall = await this.prisma.voiceCall.create({
        data: {
          externalCallId: call.sid,
          agentId,
          conversationId: callParams.conversationId,
          status: 'INITIATED',
          direction: 'OUTBOUND',
          metadata
        }
      });
      
      // Si nous n'avions pas de conversationId mais que nous venons de créer un appel,
      // initialiser un nouveau contexte pour cet appel
      if (!callParams.conversationId) {
        const context = await this.contextService.getContext({ callId: voiceCall.id });
        
        // Ajouter des données au contexte si fournies
        if (callParams.contextData) {
          await this.contextService.updateContext(context.contextId, {
            variables: callParams.contextData,
            channelData: {
              voice: {
                lastCallSid: call.sid,
                phoneNumber,
                startedAt: new Date().toISOString()
              }
            }
          });
        }
        
        // Mettre à jour les métadonnées de l'appel avec l'ID du contexte
        await this.prisma.voiceCall.update({
          where: { id: voiceCall.id },
          data: {
            metadata: {
              ...metadata,
              contextId: context.contextId
            }
          }
        });
        
        this.logger.debug(`Contexte ${context.contextId} lié à l'appel ${voiceCall.id}`);
      }

      return {
        callId: voiceCall.id,
        externalCallId: call.sid,
        status: voiceCall.status
      };
    } catch (error) {
      this.logger.error(`Error initiating call: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        `Failed to initiate call: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * End an active call
   */
  async endCall(callId: string) {
    try {
      if (!this.twilioClient) {
        throw new HttpException('Twilio client not initialized', HttpStatus.SERVICE_UNAVAILABLE);
      }

      // Get the call from the database
      const voiceCall = await this.prisma.voiceCall.findUnique({
        where: { id: callId }
      });

      if (!voiceCall) {
        throw new HttpException(`Call with ID ${callId} not found`, HttpStatus.NOT_FOUND);
      }

      if (!voiceCall.externalCallId) {
        throw new HttpException(`Call doesn't have an external call ID`, HttpStatus.BAD_REQUEST);
      }

      // End the call in Twilio
      await this.twilioClient.calls(voiceCall.externalCallId).update({
        status: 'completed'
      });

      // Update the call in the database
      const updatedCall = await this.prisma.voiceCall.update({
        where: { id: callId },
        data: {
          status: 'COMPLETED',
          endedAt: new Date()
        }
      });

      return updatedCall;
    } catch (error) {
      this.logger.error(`Error ending call: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        `Failed to end call: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Process status callback from Twilio
   */
  async processStatusCallback(callbackData: any) {
    try {
      const { CallSid, CallStatus, Duration } = callbackData;

      // Find the call in our database by externalCallId
      const voiceCall = await this.prisma.voiceCall.findUnique({
        where: { externalCallId: CallSid }
      });

      if (!voiceCall) {
        this.logger.warn(`Received callback for unknown call: ${CallSid}`);
        return { success: false, message: 'Call not found' };
      }

      // Map Twilio status to our status
      let status: 'INITIATED' | 'RINGING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'MISSED' | 'CANCELLED';
      const callStatus = CallStatus as string;
      switch (callStatus) {
        case 'queued':
        case 'initiated':
          status = 'INITIATED';
          break;
        case 'ringing':
          status = 'RINGING';
          break;
        case 'in-progress':
          status = 'IN_PROGRESS';
          break;
        case 'completed':
          status = 'COMPLETED';
          break;
        case 'failed':
          status = 'FAILED';
          break;
        case 'busy':
        case 'no-answer':
          status = 'MISSED';
          break;
        case 'canceled':
          status = 'CANCELLED';
          break;
        default:
          status = 'FAILED';
      }

      // Update call in our database
      const updateData: any = {
        status,
        metadata: {
          ...(voiceCall.metadata as Record<string, any> || {}),
          twilioStatus: CallStatus,
          lastCallbackData: callbackData
        }
      };

      // If the call is completed, also set the end time and duration
      if (status === 'COMPLETED' || status === 'FAILED' || status === 'MISSED' || status === 'CANCELLED') {
        updateData.endedAt = new Date();
        if (Duration) {
          updateData.durationSeconds = parseInt(Duration, 10);
        }
      }

      const updatedCall = await this.prisma.voiceCall.update({
        where: { id: voiceCall.id },
        data: updateData
      });

      return { success: true, callId: updatedCall.id, status };
    } catch (error) {
      this.logger.error(`Error processing status callback: ${error.message}`, error.stack);
      return { success: false, message: error.message };
    }
  }

  /**
   * Generate TwiML for voice response
   */
  async generateTwiML(text: string, voiceParams?: {
    voice?: string;
    language?: string;
    gender?: string;
  }) {
    // Create basic TwiML with text
    const voice = voiceParams?.voice || 'Polly.Amy';
    const language = voiceParams?.language || 'en-GB';
    const gender = voiceParams?.gender || 'female';

    return `<?xml version="1.0" encoding="UTF-8"?>
      <Response>
        <Say voice="${voice}" language="${language}">${text}</Say>
      </Response>`;
  }

  /**
   * Get current call status
   */
  async getCallStatus(callId: string) {
    try {
      // Get call from database
      const voiceCall = await this.prisma.voiceCall.findUnique({
        where: { id: callId },
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              agentType: true,
              avatarUrl: true
            }
          }
        }
      });

      if (!voiceCall) {
        throw new HttpException(`Call with ID ${callId} not found`, HttpStatus.NOT_FOUND);
      }

      // If the call has an external ID and is active, get latest status from Twilio
      if (voiceCall.externalCallId && ['INITIATED', 'RINGING', 'IN_PROGRESS'].includes(voiceCall.status)) {
        try {
          const twilioCall = await this.twilioClient.calls(voiceCall.externalCallId).fetch();
          
          // Update local status if different
          if (twilioCall && voiceCall.status !== twilioCall.status.toUpperCase()) {
            // Map Twilio status to our status
            let status;
            const callStatus = twilioCall.status as string;
            switch (callStatus) {
              case 'queued':
              case 'initiated':
                status = 'INITIATED';
                break;
              case 'ringing':
                status = 'RINGING';
                break;
              case 'in-progress':
                status = 'IN_PROGRESS';
                break;
              case 'completed':
                status = 'COMPLETED';
                break;
              case 'failed':
                status = 'FAILED';
                break;
              case 'busy':
              case 'no-answer':
                status = 'MISSED';
                break;
              case 'canceled':
                status = 'CANCELLED';
                break;
              default:
                status = 'FAILED';
            }
            
            // Update status in database
            await this.prisma.voiceCall.update({
              where: { id: callId },
              data: {
                status,
                metadata: {
                  ...(voiceCall.metadata as Record<string, any> || {}),
                  twilioStatus: twilioCall.status,
                  lastUpdated: new Date().toISOString()
                }
              }
            });
            
            voiceCall.status = status;
          }
        } catch (error) {
          this.logger.warn(`Could not fetch latest status from Twilio: ${error.message}`);
        }
      }

      return voiceCall;
    } catch (error) {
      this.logger.error(`Error getting call status: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        `Failed to get call status: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}