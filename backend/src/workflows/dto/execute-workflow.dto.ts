import { IsString, IsOptional, IsObject } from 'class-validator';

export class ExecuteWorkflowDto {
  @IsString()
  workflowId: string;

  @IsOptional()
  @IsString()
  triggerSource?: string;

  @IsOptional()
  @IsObject()
  triggerData?: Record<string, any>;
}