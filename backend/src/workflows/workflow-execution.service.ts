import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ExecuteWorkflowDto } from './dto';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { ActionType, ConditionType } from './dto/create-workflow.dto';

@Injectable()
export class WorkflowExecutionService {
  private readonly logger = new Logger(WorkflowExecutionService.name);

  constructor(
    private prisma: PrismaService,
    private schedulerRegistry: SchedulerRegistry,
  ) {
    // Initialiser les déclencheurs programmés au démarrage
    this.initScheduledTriggers();
  }

  private async initScheduledTriggers() {
    try {
      // Récupérer tous les déclencheurs de type 'schedule' qui sont actifs
      const scheduledTriggers = await this.prisma.workflowTrigger.findMany({
        where: {
          triggerType: 'schedule',
          isActive: true,
          workflow: {
            isActive: true,
          },
        },
        include: {
          workflow: true,
        },
      });

      // Enregistrer chaque déclencheur dans le registre du planificateur
      for (const trigger of scheduledTriggers) {
        this.registerScheduledTrigger(trigger);
      }

      this.logger.log(`Initialized ${scheduledTriggers.length} scheduled workflow triggers`);
    } catch (error) {
      this.logger.error('Failed to initialize scheduled triggers', error);
    }
  }

  private registerScheduledTrigger(trigger: any) {
    try {
      const { id, workflowId, triggerConfig } = trigger;
      const cronExpression = triggerConfig.cronExpression;

      if (!cronExpression) {
        this.logger.warn(`Trigger ${id} has no cron expression`);
        return;
      }

      // Enregistrer une tâche cron pour ce déclencheur
      const job = new CronJob(cronExpression, () => {
        this.executeWorkflow({
          workflowId,
          triggerSource: 'schedule',
          triggerData: { triggerId: id },
        });
      });
      
      this.schedulerRegistry.addCronJob(`workflow-trigger-${id}`, job);
      job.start();

      this.logger.log(`Registered scheduled trigger ${id} with cron expression: ${cronExpression}`);
    } catch (error) {
      this.logger.error(`Failed to register scheduled trigger ${trigger.id}`, error);
    }
  }

  async executeWorkflow(executeWorkflowDto: ExecuteWorkflowDto, userId?: string) {
    const { workflowId, triggerSource, triggerData } = executeWorkflowDto;

    try {
      // Vérifier que le workflow existe et est actif
      const workflow = await this.prisma.workflow.findUnique({
        where: {
          id: workflowId,
          isActive: true,
        },
        include: {
          steps: {
            orderBy: {
              stepOrder: 'asc',
            },
          },
        },
      });

      if (!workflow) {
        throw new Error(`Workflow ${workflowId} not found or is not active`);
      }

      // Créer une exécution de workflow
      const workflowRun = await this.prisma.workflowRun.create({
        data: {
          workflowId,
          createdBy: userId,
          status: 'running',
          startedAt: new Date(),
          triggerSource,
          triggerData,
        },
      });

      // Exécuter les étapes du workflow
      const workflowContext = {
        triggerData: triggerData || {},
        results: {},
      };

      // Exécuter les étapes dans l'ordre
      let allStepsSucceeded = true;
      for (const step of workflow.steps) {
        const stepResult = await this.executeWorkflowStep(step, workflowRun.id, workflowContext);
        
        // Mettre à jour le contexte avec le résultat de l'étape
        workflowContext.results[step.id] = stepResult.output;
        
        // Si une étape échoue, arrêter l'exécution
        if (stepResult.status === 'failed') {
          allStepsSucceeded = false;
          break;
        }
        
        // Si la condition n'est pas remplie, continuer avec l'étape suivante
        if (stepResult.status === 'skipped') {
          continue;
        }
      }

      // Mettre à jour l'exécution du workflow
      await this.prisma.workflowRun.update({
        where: { id: workflowRun.id },
        data: {
          status: allStepsSucceeded ? 'completed' : 'failed',
          completedAt: new Date(),
          result: workflowContext.results,
        },
      });

      return {
        workflowRunId: workflowRun.id,
        status: allStepsSucceeded ? 'completed' : 'failed',
        results: workflowContext.results,
      };
    } catch (error) {
      this.logger.error(`Error executing workflow ${workflowId}`, error);
      
      // En cas d'erreur, mettre à jour l'exécution du workflow si elle a été créée
      try {
        await this.prisma.workflowRun.updateMany({
          where: {
            workflowId,
            status: 'running',
          },
          data: {
            status: 'failed',
            completedAt: new Date(),
            error: error.message,
          },
        });
      } catch (updateError) {
        this.logger.error('Failed to update workflow run status', updateError);
      }
      
      throw error;
    }
  }

  private async executeWorkflowStep(step: any, workflowRunId: string, context: any) {
    try {
      // Créer l'étape d'exécution
      const runStep = await this.prisma.workflowRunStep.create({
        data: {
          workflowRunId,
          workflowStepId: step.id,
          status: 'running',
          startedAt: new Date(),
          input: context,
        },
      });

      // Évaluer la condition (si elle existe)
      let shouldExecute = true;
      if (step.conditionType) {
        shouldExecute = await this.evaluateCondition(step, context);
        
        if (!shouldExecute) {
          // Mettre à jour l'étape d'exécution comme "sautée"
          await this.prisma.workflowRunStep.update({
            where: { id: runStep.id },
            data: {
              status: 'skipped',
              completedAt: new Date(),
            },
          });
          
          return { status: 'skipped', output: null };
        }
      }

      // Exécuter l'action
      const result = await this.executeAction(step, context);

      // Mettre à jour l'étape d'exécution
      await this.prisma.workflowRunStep.update({
        where: { id: runStep.id },
        data: {
          status: 'completed',
          completedAt: new Date(),
          output: result,
        },
      });

      return { status: 'completed', output: result };
    } catch (error) {
      this.logger.error(`Error executing workflow step ${step.id}`, error);
      
      // Mettre à jour l'étape d'exécution comme "échouée"
      try {
        await this.prisma.workflowRunStep.updateMany({
          where: {
            workflowRunId,
            workflowStepId: step.id,
            status: 'running',
          },
          data: {
            status: 'failed',
            completedAt: new Date(),
            error: error.message,
          },
        });
      } catch (updateError) {
        this.logger.error('Failed to update workflow run step status', updateError);
      }
      
      return { status: 'failed', error: error.message };
    }
  }

  private async evaluateCondition(step: any, context: any): Promise<boolean> {
    switch (step.conditionType) {
      case ConditionType.ALWAYS:
        return true;
      
      case ConditionType.IF_CONDITION:
        return this.evaluateIfCondition(step.conditionConfig, context);
      
      case ConditionType.SWITCH:
        return this.evaluateSwitchCondition(step.conditionConfig, context);
      
      default:
        return true;
    }
  }

  private evaluateIfCondition(conditionConfig: any, context: any): boolean {
    try {
      const { field, operator, value } = conditionConfig;
      
      // Obtenir la valeur du champ depuis le contexte
      const fieldPath = field.split('.');
      let actualValue = context;
      
      for (const path of fieldPath) {
        if (actualValue === undefined || actualValue === null) {
          return false;
        }
        actualValue = actualValue[path];
      }
      
      // Évaluer la condition
      switch (operator) {
        case 'eq':
          return actualValue === value;
        case 'neq':
          return actualValue !== value;
        case 'gt':
          return actualValue > value;
        case 'gte':
          return actualValue >= value;
        case 'lt':
          return actualValue < value;
        case 'lte':
          return actualValue <= value;
        case 'contains':
          return String(actualValue).includes(value);
        case 'startsWith':
          return String(actualValue).startsWith(value);
        case 'endsWith':
          return String(actualValue).endsWith(value);
        case 'exists':
          return actualValue !== undefined && actualValue !== null;
        default:
          return false;
      }
    } catch (error) {
      this.logger.error('Error evaluating if condition', error);
      return false;
    }
  }

  private evaluateSwitchCondition(conditionConfig: any, context: any): boolean {
    try {
      const { field, cases, defaultCase } = conditionConfig;
      
      // Obtenir la valeur du champ depuis le contexte
      const fieldPath = field.split('.');
      let fieldValue = context;
      
      for (const path of fieldPath) {
        if (fieldValue === undefined || fieldValue === null) {
          return defaultCase || false;
        }
        fieldValue = fieldValue[path];
      }
      
      // Chercher un cas correspondant
      const matchingCase = cases.find((c: any) => c.value === fieldValue);
      
      if (matchingCase) {
        return matchingCase.result;
      }
      
      return defaultCase || false;
    } catch (error) {
      this.logger.error('Error evaluating switch condition', error);
      return false;
    }
  }

  private async executeAction(step: any, context: any): Promise<any> {
    switch (step.actionType) {
      case ActionType.SEND_EMAIL:
        return this.executeSendEmailAction(step.actionConfig, context);
      
      case ActionType.UPDATE_DOCUMENT:
        return this.executeUpdateDocumentAction(step.actionConfig, context);
      
      case ActionType.CREATE_DOCUMENT:
        return this.executeCreateDocumentAction(step.actionConfig, context);
      
      case ActionType.API_CALL:
        return this.executeApiCallAction(step.actionConfig, context);
      
      case ActionType.UPDATE_DATA:
        return this.executeUpdateDataAction(step.actionConfig, context);
      
      case ActionType.CHAT_AUTOMATION:
        return this.executeChatAutomationAction(step.actionConfig, context);
      
      case ActionType.NOTIFICATION:
        return this.executeNotificationAction(step.actionConfig, context);
      
      default:
        throw new Error(`Action type ${step.actionType} not supported`);
    }
  }

  private async executeSendEmailAction(config: any, context: any): Promise<any> {
    // Simuler l'envoi d'email (à implémenter avec un vrai service d'email)
    this.logger.log(`Would send email to: ${config.to}, Subject: ${config.subject}`);
    
    // En production, intégrer avec un service d'email
    return {
      sent: true,
      to: config.to,
      subject: config.subject,
      timestamp: new Date(),
    };
  }

  private async executeUpdateDocumentAction(config: any, context: any): Promise<any> {
    const { documentId, updates } = config;
    
    // Mettre à jour le document dans la base de données
    // Convert to the appropriate document model based on the context
    // For this fix, we'll use the Document model from the schema
    const updatedDocument = await this.prisma.document.update({
      where: { id: documentId },
      data: {
        ...updates,
        // Ensure we're only passing valid fields from the updates object
        title: updates.title,
        description: updates.description,
        content: updates.content,
        tags: updates.tags,
        category: updates.category,
        isArchived: updates.isArchived,
        isFavorite: updates.isFavorite,
      },
    });
    
    return updatedDocument;
  }

  private async executeCreateDocumentAction(config: any, context: any): Promise<any> {
    const { organizationId, title, content, tags, category, folderId, createdBy } = config;
    
    // Créer un nouveau document
    const newDocument = await this.prisma.document.create({
      data: {
        organizationId,
        title,
        content,
        tags: tags || [],
        category,
        folderId,
        createdBy,
      },
    });
    
    return newDocument;
  }

  private async executeApiCallAction(config: any, context: any): Promise<any> {
    // Simuler un appel API (à implémenter avec un vrai client HTTP)
    this.logger.log(`Would make API call to: ${config.url}, Method: ${config.method}`);
    
    // En production, utiliser Axios, Fetch ou autre client HTTP
    return {
      success: true,
      url: config.url,
      method: config.method,
      timestamp: new Date(),
    };
  }

  private async executeUpdateDataAction(config: any, context: any): Promise<any> {
    // Exemple: mettre à jour un enregistrement dans n'importe quelle table
    const { model, id, data } = config;
    
    // Utiliser Prisma de façon dynamique pour mettre à jour des données
    try {
      // @ts-ignore - Accès dynamique au modèle Prisma
      const result = await this.prisma[model].update({
        where: { id },
        data,
      });
      
      return result;
    } catch (error) {
      throw new Error(`Failed to update ${model} with ID ${id}: ${error.message}`);
    }
  }

  private async executeChatAutomationAction(config: any, context: any): Promise<any> {
    const { conversationId, message } = config;
    
    // Créer un nouveau message dans la conversation
    const newMessage = await this.prisma.conversationMessage.create({
      data: {
        conversationId,
        senderType: 'SYSTEM',
        content: message,
        contentType: 'TEXT',
        metadata: { automated: true, workflowStep: true },
      },
    });
    
    return newMessage;
  }

  private async executeNotificationAction(config: any, context: any): Promise<any> {
    const { userId, title, message, type } = config;

    // Log notification instead of creating in DB (Notification table was removed)
    // In production, integrate with a notification service (push, email, etc.)
    this.logger.log(`Notification for user ${userId}: [${type}] ${title} - ${message}`);

    return {
      sent: true,
      userId,
      title,
      message,
      type,
      timestamp: new Date(),
    };
  }

  // Méthode pour déclencher les workflows basés sur un événement
  async triggerWorkflowsByEvent(eventType: string, entity: any): Promise<void> {
    try {
      const triggers = await this.prisma.workflowTrigger.findMany({
        where: {
          triggerType: eventType,
          isActive: true,
          workflow: {
            isActive: true,
          },
        },
        include: {
          workflow: true,
        },
      });

      // Pour chaque déclencheur trouvé, exécuter le workflow correspondant
      for (const trigger of triggers) {
        // Vérifier si le déclencheur correspond à l'entité
        let shouldTrigger = true;
        
        // Logique spécifique selon le type d'événement
        if (eventType === 'document' && trigger.documentId && trigger.documentId !== entity.id) {
          shouldTrigger = false;
        }
        // Note: conversationId and eventId were removed from WorkflowTrigger
        // Use triggerConfig for additional filtering if needed
        
        if (shouldTrigger) {
          this.executeWorkflow({
            workflowId: trigger.workflowId,
            triggerSource: eventType,
            triggerData: entity,
          });
        }
      }
    } catch (error) {
      this.logger.error(`Error triggering workflows for event ${eventType}`, error);
    }
  }
}