// src/database/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient, Prisma } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(private configService: ConfigService) {
    const isProduction = process.env.NODE_ENV === 'production';

    // Configure logging based on environment (query logging disabled for cleaner output)
    const logLevels: Prisma.LogLevel[] = isProduction
      ? ['error']
      : ['error', 'warn'];

    super({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
      log: logLevels.map((level) => ({
        emit: 'event' as const,
        level,
      })),
    });

    // Set up logging event handlers
    (this as any).$on('error', (e: Prisma.LogEvent) => {
      this.logger.error(`Database error: ${e.message}`);
    });

    (this as any).$on('warn', (e: Prisma.LogEvent) => {
      this.logger.warn(`Database warning: ${e.message}`);
    });
  }

  async onModuleInit() {
    this.logger.log('Connecting to PostgreSQL database...');

    try {
      await this.$connect();

      // Verify connection with a simple query
      await this.$queryRaw`SELECT 1`;

      this.logger.log('PostgreSQL connection established successfully');
    } catch (error) {
      this.logger.error('Failed to connect to PostgreSQL database', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    this.logger.log('Disconnecting from PostgreSQL database...');
    await this.$disconnect();
    this.logger.log('PostgreSQL disconnected successfully');
  }

  /**
   * Clean test database - only available in test environment
   */
  async cleanDatabase() {
    if (process.env.NODE_ENV !== 'test') {
      this.logger.warn('cleanDatabase() should only be used in test environment');
      return;
    }

    try {
      this.logger.debug('Cleaning test database...');

      // Disable foreign key constraints temporarily
      await this.$executeRaw`SET session_replication_role = 'replica'`;

      // Tables to clean in order (children first, then parents)
      const models = [
        // Message & Conversation related
        'messageAttachment',
        'conversationMessage',
        'voiceCallParticipant',
        'voiceCall',
        'chatConversation',
        // Knowledge related
        'chatDocumentChunk',
        'chatKnowledgeDocument',
        'agentKnowledgeSource',
        'chatKnowledgeSource',
        // Agent related
        'agentProfile',
        'chatAgent',
        // Workspace related
        'chatWebhook',
        'chatSecret',
        'chatPhoneNumber',
        'sIPTrunk',
        'workspaceMember',
        'workspace',
        // Campaign related
        'callTask',
        'callCampaign',
        // Document related
        'documentAnnotation',
        'documentComment',
        'documentShare',
        'documentVersion',
        'documentChunk',
        'embedding',
        'document',
        'folder',
        // Workflow related
        'workflowRunStep',
        'workflowRun',
        'workflowTrigger',
        'workflowStep',
        'workflow',
        // User related
        'refreshToken',
        'mfaFactor',
        'identity',
        'session',
        'profile',
        'notification',
        'eventParticipant',
        'event',
        'eventType',
        'scheduledReport',
        'visualization',
        'dataset',
        'dashboard',
        'ticket',
        'message',
        'conversation',
        'widget',
        'agent',
        'ragQuery',
        'ragSession',
        'promptTemplate',
        'knowledgeSource',
        'vectorIndex',
        'embeddingConfig',
        'organizationConfig',
        'invitation',
        'user',
        'organization',
        // System
        'systemConfig',
        'log',
        'alert',
        'healthCheck',
        'integrationLog',
        'scheduledTask',
      ];

      for (const model of models) {
        try {
          if (this[model]) {
            const result = await this[model].deleteMany({});
            this.logger.debug(`Cleaned ${model}: ${result.count} records deleted`);
          }
        } catch (e) {
          // Skip if model doesn't exist or has issues
          this.logger.debug(`Skipped ${model}: ${e.message}`);
        }
      }

      // Re-enable foreign key constraints
      await this.$executeRaw`SET session_replication_role = 'origin'`;

      this.logger.log('Test database cleaned successfully');
    } catch (error) {
      this.logger.error('Error cleaning database:', error);
      throw error;
    }
  }

  /**
   * Perform database health check
   */
  async performHealthCheck(): Promise<{
    status: 'ok' | 'error';
    message?: string;
    responseTimeMs?: number;
    timestamp: Date;
  }> {
    const startTime = Date.now();

    try {
      await this.$queryRaw`SELECT 1`;
      const responseTimeMs = Date.now() - startTime;

      return {
        status: 'ok',
        responseTimeMs,
        timestamp: new Date(),
      };
    } catch (error) {
      this.logger.error('Database health check failed:', error);
      return {
        status: 'error',
        message: error.message,
        timestamp: new Date(),
      };
    }
  }

  /**
   * Execute a raw query within a transaction
   */
  async executeInTransaction<T>(
    fn: (prisma: Omit<PrismaClient, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>) => Promise<T>,
  ): Promise<T> {
    return this.$transaction(fn);
  }

  /**
   * Get database statistics (for monitoring)
   */
  async getDatabaseStats(): Promise<{
    connections: number;
    tablesCount: number;
    databaseSize: string;
  }> {
    try {
      const [connectionsResult, tablesResult, sizeResult] = await Promise.all([
        this.$queryRaw<[{ count: bigint }]>`
          SELECT count(*) FROM pg_stat_activity
          WHERE datname = current_database()
        `,
        this.$queryRaw<[{ count: bigint }]>`
          SELECT count(*) FROM information_schema.tables
          WHERE table_schema = 'public'
        `,
        this.$queryRaw<[{ size: string }]>`
          SELECT pg_size_pretty(pg_database_size(current_database())) as size
        `,
      ]);

      return {
        connections: Number(connectionsResult[0]?.count || 0),
        tablesCount: Number(tablesResult[0]?.count || 0),
        databaseSize: sizeResult[0]?.size || 'unknown',
      };
    } catch (error) {
      this.logger.error('Error getting database stats:', error);
      throw error;
    }
  }
}
