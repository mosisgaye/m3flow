import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ConfigService } from '@nestjs/config';
import { VoiceCallsService } from './voice-calls.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ContextService } from './context.service';

interface CallCampaign {
  id: string;
  name: string;
  agentId: string;
  phoneNumbers: string[];
  script: string;
  scheduleType: 'immediate' | 'scheduled';
  scheduledTime?: Date;
  maxConcurrentCalls: number;
  status: 'pending' | 'in-progress' | 'paused' | 'completed' | 'cancelled';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  totalCalls: number;
  completedCalls: number;
  successfulCalls: number;
  failedCalls: number;
  metadata?: Record<string, any>;
}

interface CampaignCallTask {
  campaignId: string;
  phoneNumber: string;
  agentId: string;
  script: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  callId?: string;
  metadata?: Record<string, any>;
  // Ajout de l'attribut manquant
  taskId?: string;
}

@Injectable()
export class OutboundCallsService {
  private readonly logger = new Logger(OutboundCallsService.name);
  private readonly campaigns: Map<string, CallCampaign> = new Map();
  private readonly callTasks: Map<string, CampaignCallTask[]> = new Map();
  private readonly activeCalls: Set<string> = new Set();
  private processingInterval: NodeJS.Timeout | null = null;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private voiceCallsService: VoiceCallsService,
    private contextService: ContextService,
    private eventEmitter: EventEmitter2
  ) {
    // Start the call processing queue
    this.startProcessingQueue();
  }

  /**
   * Create a new outbound call campaign
   */
  async createCampaign(data: {
    name: string;
    agentId: string;
    phoneNumbers: string[];
    script: string;
    scheduleType?: 'immediate' | 'scheduled';
    scheduledTime?: Date;
    maxConcurrentCalls?: number;
    metadata?: Record<string, any>;
  }) {
    try {
      // Validate agent exists
      const agent = await this.prisma.chatAgent.findUnique({
        where: { id: data.agentId }
      });

      if (!agent) {
        throw new HttpException(`Agent with ID ${data.agentId} not found`, HttpStatus.NOT_FOUND);
      }

      // Validate if agent is a CALLER type
      if (agent.agentType !== 'CALLER' && agent.agentType !== 'AI') {
        throw new HttpException(`Agent is not a CALLER or AI type`, HttpStatus.BAD_REQUEST);
      }

      // Create campaign ID
      const campaignId = `campaign_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

      // Create campaign
      const campaign: CallCampaign = {
        id: campaignId,
        name: data.name,
        agentId: data.agentId,
        phoneNumbers: data.phoneNumbers,
        script: data.script,
        scheduleType: data.scheduleType || 'immediate',
        scheduledTime: data.scheduleType === 'scheduled' ? data.scheduledTime : undefined,
        maxConcurrentCalls: data.maxConcurrentCalls || 1,
        status: 'pending',
        createdAt: new Date(),
        totalCalls: data.phoneNumbers.length,
        completedCalls: 0,
        successfulCalls: 0,
        failedCalls: 0,
        metadata: data.metadata
      };

      // Store campaign
      this.campaigns.set(campaignId, campaign);

      // Create call tasks
      const tasks: CampaignCallTask[] = data.phoneNumbers.map(phoneNumber => ({
        campaignId,
        phoneNumber,
        agentId: data.agentId,
        script: data.script,
        status: 'pending',
        metadata: {},
        // Ajouter un taskId unique pour chaque tâche
        taskId: `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
      }));

      // Store tasks
      this.callTasks.set(campaignId, tasks);

      // Start campaign if immediate
      if (data.scheduleType !== 'scheduled') {
        await this.startCampaign(campaignId);
      }

      return {
        id: campaignId,
        name: campaign.name,
        totalCalls: campaign.totalCalls,
        status: campaign.status
      };
    } catch (error) {
      this.logger.error(`Error creating campaign: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        `Failed to create campaign: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Start a campaign
   */
  async startCampaign(campaignId: string) {
    const campaign = this.campaigns.get(campaignId);
    
    if (!campaign) {
      throw new HttpException(`Campaign with ID ${campaignId} not found`, HttpStatus.NOT_FOUND);
    }

    if (campaign.status !== 'pending' && campaign.status !== 'paused') {
      throw new HttpException(`Campaign is already ${campaign.status}`, HttpStatus.BAD_REQUEST);
    }

    // Update campaign status
    campaign.status = 'in-progress';
    campaign.startedAt = campaign.startedAt || new Date();
    this.campaigns.set(campaignId, campaign);

    // Log campaign start
    this.logger.log(`Starting campaign ${campaignId} with ${campaign.totalCalls} calls`);

    // Emit event
    this.eventEmitter.emit('campaign.started', {
      campaignId,
      agentId: campaign.agentId,
      totalCalls: campaign.totalCalls
    });

    // The processing queue will automatically pick up pending calls
    return {
      id: campaign.id,
      status: campaign.status,
      startedAt: campaign.startedAt
    };
  }

  /**
   * Pause a campaign
   */
  async pauseCampaign(campaignId: string) {
    const campaign = this.campaigns.get(campaignId);
    
    if (!campaign) {
      throw new HttpException(`Campaign with ID ${campaignId} not found`, HttpStatus.NOT_FOUND);
    }

    if (campaign.status !== 'in-progress') {
      throw new HttpException(`Campaign is not in progress`, HttpStatus.BAD_REQUEST);
    }

    // Update campaign status
    campaign.status = 'paused';
    this.campaigns.set(campaignId, campaign);

    // Log campaign pause
    this.logger.log(`Pausing campaign ${campaignId}`);

    // Emit event
    this.eventEmitter.emit('campaign.paused', {
      campaignId,
      completedCalls: campaign.completedCalls,
      remainingCalls: campaign.totalCalls - campaign.completedCalls
    });

    return {
      id: campaign.id,
      status: campaign.status,
      completedCalls: campaign.completedCalls,
      remainingCalls: campaign.totalCalls - campaign.completedCalls
    };
  }

  /**
   * Cancel a campaign
   */
  async cancelCampaign(campaignId: string) {
    const campaign = this.campaigns.get(campaignId);
    
    if (!campaign) {
      throw new HttpException(`Campaign with ID ${campaignId} not found`, HttpStatus.NOT_FOUND);
    }

    if (campaign.status === 'completed' || campaign.status === 'cancelled') {
      throw new HttpException(`Campaign is already ${campaign.status}`, HttpStatus.BAD_REQUEST);
    }

    // Update campaign status
    campaign.status = 'cancelled';
    campaign.completedAt = new Date();
    this.campaigns.set(campaignId, campaign);

    // Update any pending tasks to failed
    const tasks = this.callTasks.get(campaignId) || [];
    const updatedTasks = tasks.map(task => {
      if (task.status === 'pending') {
        return { 
          ...task, 
          status: 'failed' as const, 
          metadata: { ...(task.metadata || {}), reason: 'campaign_cancelled' } 
        };
      }
      return task;
    });
    this.callTasks.set(campaignId, updatedTasks);

    // Log campaign cancellation
    this.logger.log(`Cancelling campaign ${campaignId}`);

    // Emit event
    this.eventEmitter.emit('campaign.cancelled', {
      campaignId,
      completedCalls: campaign.completedCalls,
      remainingCalls: campaign.totalCalls - campaign.completedCalls
    });

    return {
      id: campaign.id,
      status: campaign.status,
      completedCalls: campaign.completedCalls,
      cancelledCalls: campaign.totalCalls - campaign.completedCalls
    };
  }

  /**
   * Get campaign status
   */
  async getCampaignStatus(campaignId: string) {
    const campaign = this.campaigns.get(campaignId);
    
    if (!campaign) {
      throw new HttpException(`Campaign with ID ${campaignId} not found`, HttpStatus.NOT_FOUND);
    }

    const tasks = this.callTasks.get(campaignId) || [];
    
    // Count tasks by status
    const taskStats = {
      pending: tasks.filter(t => t.status === 'pending').length,
      inProgress: tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length,
      failed: tasks.filter(t => t.status === 'failed').length,
    };

    return {
      id: campaign.id,
      name: campaign.name,
      status: campaign.status,
      createdAt: campaign.createdAt,
      startedAt: campaign.startedAt,
      completedAt: campaign.completedAt,
      totalCalls: campaign.totalCalls,
      completedCalls: campaign.completedCalls,
      successfulCalls: campaign.successfulCalls,
      failedCalls: campaign.failedCalls,
      progress: Math.round((campaign.completedCalls / campaign.totalCalls) * 100),
      taskStats
    };
  }

  /**
   * Get all campaigns
   */
  async getAllCampaigns() {
    return Array.from(this.campaigns.values()).map(campaign => ({
      id: campaign.id,
      name: campaign.name,
      agentId: campaign.agentId,
      status: campaign.status,
      createdAt: campaign.createdAt,
      startedAt: campaign.startedAt,
      completedAt: campaign.completedAt,
      totalCalls: campaign.totalCalls,
      completedCalls: campaign.completedCalls,
      progress: Math.round((campaign.completedCalls / campaign.totalCalls) * 100)
    }));
  }

  /**
   * Get campaign by ID - méthode ajoutée pour remplacer getCampaign
   */
  async getCampaignById(campaignId: string): Promise<CallCampaign | undefined> {
    return this.campaigns.get(campaignId);
  }

  /**
   * Start the call processing queue
   */
  private startProcessingQueue() {
    // Clear any existing interval
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
    }

    // Process the queue every 2 seconds
    this.processingInterval = setInterval(() => {
      this.processCallQueue();
    }, 2000);

    this.logger.log('Call processing queue started');
  }

  /**
   * Process the call queue
   */
  private async processCallQueue() {
    try {
      // Iterate through active campaigns
      for (const [campaignId, campaign] of this.campaigns.entries()) {
        // Skip if not in progress
        if (campaign.status !== 'in-progress') continue;

        // Get tasks for this campaign
        const tasks = this.callTasks.get(campaignId) || [];
        
        // Get pending tasks
        const pendingTasks = tasks.filter(task => task.status === 'pending');
        
        // Count in-progress tasks
        const inProgressTasks = tasks.filter(task => task.status === 'in-progress');
        
        // Calculate how many calls we can start
        const availableSlots = Math.max(0, campaign.maxConcurrentCalls - inProgressTasks.length);
        
        // If all tasks are completed, mark campaign as complete
        if (pendingTasks.length === 0 && inProgressTasks.length === 0) {
          campaign.status = 'completed';
          campaign.completedAt = new Date();
          this.campaigns.set(campaignId, campaign);
          
          this.logger.log(`Campaign ${campaignId} completed`);
          
          // Emit event
          this.eventEmitter.emit('campaign.completed', {
            campaignId,
            totalCalls: campaign.totalCalls,
            successfulCalls: campaign.successfulCalls,
            failedCalls: campaign.failedCalls
          });
          
          continue;
        }
        
        // Start new calls if slots are available
        if (availableSlots > 0 && pendingTasks.length > 0) {
          const tasksToStart = pendingTasks.slice(0, availableSlots);
          
          // Start each task
          for (const task of tasksToStart) {
            this.startCallTask(campaignId, task);
          }
        }
      }
    } catch (error) {
      this.logger.error(`Error processing call queue: ${error.message}`, error.stack);
    }
  }

  /**
   * Start a call task
   */
  private async startCallTask(campaignId: string, task: CampaignCallTask) {
    try {
      // Update task status
      task.status = 'in-progress';
      
      // Get all tasks
      const tasks = this.callTasks.get(campaignId) || [];
      
      // Update the task in the list
      const updatedTasks = tasks.map(t => 
        t.phoneNumber === task.phoneNumber ? task : t
      );
      
      // Save updated tasks
      this.callTasks.set(campaignId, updatedTasks);
      
      // Créer un contexte pour cet appel de campagne
      const campaignContext = {
        campaignId,
        taskId: task.taskId, // Utilisez la propriété taskId ajoutée
        phoneNumber: task.phoneNumber,
        script: task.script,
        startTime: new Date().toISOString(),
        campaignName: (await this.getCampaignById(campaignId))?.name // Utilisez la nouvelle méthode
      };
      
      // Start the call with context data
      const callResult = await this.voiceCallsService.initiateCall(
        task.phoneNumber,
        task.agentId,
        {
          contextData: campaignContext
        }
      );
      
      // Store the call ID
      task.callId = callResult.callId;
      
      // Update task in memory
      const newUpdatedTasks = tasks.map(t => 
        t.phoneNumber === task.phoneNumber ? { ...t, callId: callResult.callId } : t
      );
      
      // Save updated tasks
      this.callTasks.set(campaignId, newUpdatedTasks);
      
      // Track active call
      this.activeCalls.add(callResult.callId);
      
      // Log call start
      this.logger.log(`Started campaign call to ${task.phoneNumber} for campaign ${campaignId}`);
      
      return callResult;
    } catch (error) {
      this.logger.error(`Error starting call to ${task.phoneNumber}: ${error.message}`, error.stack);
      
      // Mark task as failed
      task.status = 'failed';
      task.metadata = { ...(task.metadata || {}), error: error.message };
      
      // Get all tasks
      const tasks = this.callTasks.get(campaignId) || [];
      
      // Update the task in the list
      const updatedTasks = tasks.map(t => 
        t.phoneNumber === task.phoneNumber ? task : t
      );
      
      // Save updated tasks
      this.callTasks.set(campaignId, updatedTasks);
      
      // Update campaign stats
      const campaign = this.campaigns.get(campaignId);
      if (campaign) {
        campaign.failedCalls++;
        campaign.completedCalls++;
        this.campaigns.set(campaignId, campaign);
      }
      
      return null;
    }
  }

  /**
   * Handle call status updates
   */
  async handleCallStatusUpdate(callId: string, status: string, duration?: number) {
    try {
      // Find the task for this call
      let campaignId: string | undefined;
      let task: CampaignCallTask | undefined;
      
      for (const [cId, tasks] of this.callTasks.entries()) {
        const foundTask = tasks.find(t => t.callId === callId);
        if (foundTask) {
          campaignId = cId;
          task = foundTask;
          break;
        }
      }
      
      if (!campaignId || !task) {
        // Not a campaign call
        return;
      }
      
      // Get campaign
      const campaign = this.campaigns.get(campaignId);
      if (!campaign) {
        return;
      }
      
      // Handle different statuses
      if (status === 'COMPLETED' || status === 'FAILED' || status === 'MISSED' || status === 'CANCELLED') {
        // Call is done
        task.status = status === 'COMPLETED' ? 'completed' : 'failed';
        task.metadata = { 
          ...(task.metadata || {}), 
          status, 
          duration, 
          completedAt: new Date().toISOString() 
        };
        
        // Remove from active calls
        this.activeCalls.delete(callId);
        
        // Update campaign stats
        campaign.completedCalls++;
        if (status === 'COMPLETED') {
          campaign.successfulCalls++;
        } else {
          campaign.failedCalls++;
        }
        
        // Save campaign
        this.campaigns.set(campaignId, campaign);
        
        // Update tasks
        const tasks = this.callTasks.get(campaignId) || [];
        const updatedTasks = tasks.map(t => t.callId === callId ? task : t);
        this.callTasks.set(campaignId, updatedTasks);
        
        // Log
        this.logger.log(`Campaign call ${callId} to ${task.phoneNumber} ended with status ${status}`);
        
        // Emit event
        this.eventEmitter.emit('campaign.callCompleted', {
          campaignId,
          callId,
          phoneNumber: task.phoneNumber,
          status,
          duration,
          success: status === 'COMPLETED'
        });
      }
    } catch (error) {
      this.logger.error(`Error handling call status update: ${error.message}`, error.stack);
    }
  }
  
  /**
   * Handle call status callback from provider webhook
   */
  async handleCallStatusCallback(callbackData: any, campaignId: string, phoneNumber: string) {
    try {
      this.logger.log(`Received callback for campaign ${campaignId}, phone ${phoneNumber}`);
      
      // Find the task for this call
      const tasks = this.callTasks.get(campaignId) || [];
      const task = tasks.find(t => t.phoneNumber === phoneNumber);
      
      if (!task) {
        this.logger.warn(`No task found for campaign ${campaignId} and phone ${phoneNumber}`);
        return { success: false, message: 'Task not found' };
      }
      
      // Extract status from callback data (format depends on provider)
      const status = this.extractStatusFromCallback(callbackData);
      const duration = this.extractDurationFromCallback(callbackData);
      
      // Update the call status
      if (task.callId) {
        await this.handleCallStatusUpdate(task.callId, status, duration);
      } else {
        this.logger.warn(`Task has no callId for campaign ${campaignId} and phone ${phoneNumber}`);
      }
      
      return { success: true, status };
    } catch (error) {
      this.logger.error(`Error handling call status callback: ${error.message}`, error.stack);
      return { success: false, error: error.message };
    }
  }
  
  /**
   * Extract status from callback data
   */
  private extractStatusFromCallback(callbackData: any): string {
    // Example implementation - adjust based on your provider's callback format
    if (callbackData.CallStatus) {
      // Twilio format
      const twilioStatus = callbackData.CallStatus;
      switch (twilioStatus) {
        case 'completed': return 'COMPLETED';
        case 'failed': return 'FAILED';
        case 'busy': 
        case 'no-answer': return 'MISSED';
        case 'canceled': return 'CANCELLED';
        default: return 'FAILED';
      }
    } 
    
    if (callbackData.status) {
      // Generic format
      return callbackData.status.toUpperCase();
    }
    
    return 'FAILED'; // Default status
  }
  
  /**
   * Extract duration from callback data
   */
  private extractDurationFromCallback(callbackData: any): number | undefined {
    // Example implementation - adjust based on your provider's callback format
    if (callbackData.CallDuration) {
      // Twilio format
      return parseInt(callbackData.CallDuration, 10);
    }
    
    if (callbackData.duration) {
      // Generic format
      return parseInt(callbackData.duration, 10);
    }
    
    return undefined;
  }
  
  /**
   * Clean up on module destroy
   */
  onModuleDestroy() {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
    }
  }
}