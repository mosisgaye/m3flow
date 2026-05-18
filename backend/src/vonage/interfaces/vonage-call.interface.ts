// src/vonage/interfaces/vonage-call.interface.ts
export interface VonageCallResult {
    externalCallId: string;
    status: string;
    vonageStatus: string;
    vonageData: {
      uuid: string;
      status: string;
      direction: string;
      conversation_uuid: string;
    };
  }
  
  export interface VonageCallDetails {
    uuid: string;
    status: string;
    direction: string;
    rate?: string;
    price?: string;
    duration?: string;
    start_time?: string;
    end_time?: string;
    to: any;
    from: any;
  }
  
  export interface VonageStatusUpdate {
    externalCallId: string;
    status: string;
    vonageStatus: string;
    duration?: number;
    endTime?: Date;
  }
  
  export interface VonageCallParams {
    to: string;
    callerId?: string;
    webhookUrl: string;
    eventUrl?: string;
  }
  
  export interface NCCOAction {
    action: string;
    [key: string]: any;
  }
  
  export interface VonageRecordingInfo {
    conversationUuid: string;
    recordingUuid: string;
    recordingUrl: string;
    size?: number;
    startTime?: string;
    endTime?: string;
  }
  
  // src/vonage/interfaces/vonage-config.interface.ts
  export interface VonageConfig {
    apiKey: string;
    apiSecret: string;
    applicationId?: string;
    privateKeyPath?: string;
    phoneNumber: string;
  }
  
  export interface VonageClientStatus {
    isConfigured: boolean;
    phoneNumber: string;
    clientType: string;
  }
  
  // Enum pour les statuts Vonage
  export enum VonageCallStatus {
    STARTED = 'started',
    RINGING = 'ringing', 
    ANSWERED = 'answered',
    COMPLETED = 'completed',
    BUSY = 'busy',
    CANCELLED = 'cancelled',
    FAILED = 'failed',
    REJECTED = 'rejected',
    TIMEOUT = 'timeout',
  }
  
  // Enum pour les statuts internes (mapping depuis Vonage)
  export enum InternalCallStatus {
    INITIATED = 'INITIATED',
    RINGING = 'RINGING',
    IN_PROGRESS = 'IN_PROGRESS', 
    COMPLETED = 'COMPLETED',
    BUSY = 'BUSY',
    CANCELLED = 'CANCELLED',
    FAILED = 'FAILED',
    NO_ANSWER = 'NO_ANSWER',
    UNKNOWN = 'UNKNOWN',
  }