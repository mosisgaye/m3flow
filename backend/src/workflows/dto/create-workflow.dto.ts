import { IsString, IsNotEmpty, IsOptional, IsArray, IsBoolean, ValidateNested, IsEnum, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export enum TriggerType {
  SCHEDULE = 'schedule',
  EVENT = 'event',
  DOCUMENT = 'document',
  CONVERSATION = 'conversation',
  WEBHOOK = 'webhook',
}

export enum ActionType {
  SEND_EMAIL = 'send_email',
  UPDATE_DOCUMENT = 'update_document',
  CREATE_DOCUMENT = 'create_document',
  API_CALL = 'api_call',
  UPDATE_DATA = 'update_data',
  CHAT_AUTOMATION = 'chat_automation',
  NOTIFICATION = 'notification',
}

export enum ConditionType {
  ALWAYS = 'always',
  IF_CONDITION = 'if_condition',
  SWITCH = 'switch',
}

export class WorkflowTriggerDto {
  @IsEnum(TriggerType)
  triggerType: TriggerType;

  @IsObject()
  triggerConfig: Record<string, any>;

  @IsOptional()
  @IsString()
  documentId?: string;

  @IsOptional()
  @IsString()
  eventId?: string;

  @IsOptional()
  @IsString()
  conversationId?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class WorkflowStepDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(ActionType)
  actionType: ActionType;

  @IsObject()
  actionConfig: Record<string, any>;

  @IsOptional()
  @IsEnum(ConditionType)
  conditionType?: ConditionType;

  @IsOptional()
  @IsObject()
  conditionConfig?: Record<string, any>;

  @IsOptional()
  @IsString()
  workflowId?: string;

  @IsNotEmpty()
  stepOrder: number;
}

export class CreateWorkflowDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkflowStepDto)
  steps: WorkflowStepDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkflowTriggerDto)
  triggers: WorkflowTriggerDto[];
}