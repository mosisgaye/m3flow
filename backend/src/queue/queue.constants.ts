// src/queue/queue.constants.ts
// Queue names as constants for type safety - separated to avoid circular dependencies

export const QUEUE_NAMES = {
  EMAIL: 'email',
  NOTIFICATION: 'notification',
  WEBHOOK: 'webhook',
  AI_PROCESSING: 'ai-processing',
} as const;

export type QueueName = typeof QUEUE_NAMES[keyof typeof QUEUE_NAMES];
