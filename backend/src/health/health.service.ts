// src/health/health.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { RedisService } from '../redis/redis.service';

export interface ComponentHealth {
  status: 'healthy' | 'unhealthy' | 'degraded';
  message?: string;
  responseTimeMs?: number;
  details?: Record<string, any>;
}

export interface HealthCheckResult {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  components: {
    database: ComponentHealth;
    redis: ComponentHealth;
    memory: ComponentHealth;
    disk?: ComponentHealth;
  };
}

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);
  private readonly startTime = Date.now();

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getFullHealth(): Promise<HealthCheckResult> {
    const [database, redis, memory] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkMemory(),
    ]);

    const components = { database, redis, memory };

    // Determine overall status
    const statuses = Object.values(components).map((c) => c.status);
    let overallStatus: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';

    if (statuses.includes('unhealthy')) {
      // If database is unhealthy, system is unhealthy
      if (database.status === 'unhealthy') {
        overallStatus = 'unhealthy';
      } else {
        overallStatus = 'degraded';
      }
    } else if (statuses.includes('degraded')) {
      overallStatus = 'degraded';
    }

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      version: process.env.APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      components,
    };
  }

  async getReadiness(): Promise<{ ready: boolean; checks: Record<string, boolean> }> {
    const [dbHealth, redisHealth] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
    ]);

    const checks = {
      database: dbHealth.status === 'healthy',
      redis: redisHealth.status !== 'unhealthy', // Redis can be degraded
    };

    return {
      ready: checks.database, // Only database is critical for readiness
      checks,
    };
  }

  async getLiveness(): Promise<{ alive: boolean; timestamp: string }> {
    return {
      alive: true,
      timestamp: new Date().toISOString(),
    };
  }

  private async checkDatabase(): Promise<ComponentHealth> {
    const startTime = Date.now();

    try {
      const health = await this.prisma.performHealthCheck();
      const responseTimeMs = Date.now() - startTime;

      if (health.status === 'ok') {
        return {
          status: 'healthy',
          responseTimeMs,
          details: {
            connected: true,
          },
        };
      }

      return {
        status: 'unhealthy',
        message: health.message || 'Database health check failed',
        responseTimeMs,
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        message: error.message,
        responseTimeMs: Date.now() - startTime,
      };
    }
  }

  private async checkRedis(): Promise<ComponentHealth> {
    const startTime = Date.now();

    try {
      const health = await this.redis.performHealthCheck();
      const responseTimeMs = Date.now() - startTime;

      if (health.status === 'disabled') {
        return {
          status: 'degraded',
          message: 'Redis is disabled',
          responseTimeMs,
        };
      }

      if (health.status === 'ok') {
        return {
          status: 'healthy',
          responseTimeMs: health.responseTimeMs || responseTimeMs,
          details: health.info,
        };
      }

      return {
        status: 'unhealthy',
        message: health.message || 'Redis health check failed',
        responseTimeMs,
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        message: error.message,
        responseTimeMs: Date.now() - startTime,
      };
    }
  }

  private async checkMemory(): Promise<ComponentHealth> {
    const used = process.memoryUsage();
    const heapUsedMB = Math.round(used.heapUsed / 1024 / 1024);
    const heapTotalMB = Math.round(used.heapTotal / 1024 / 1024);
    const rssMB = Math.round(used.rss / 1024 / 1024);
    const heapPercentage = (heapUsedMB / heapTotalMB) * 100;

    // Thresholds
    const warningThresholdMB = 300;
    const criticalThresholdMB = 450;

    let status: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';
    let message: string | undefined;

    if (heapUsedMB > criticalThresholdMB) {
      status = 'unhealthy';
      message = `Heap usage critical: ${heapUsedMB}MB`;
    } else if (heapUsedMB > warningThresholdMB || heapPercentage > 85) {
      status = 'degraded';
      message = `Heap usage elevated: ${heapUsedMB}MB (${heapPercentage.toFixed(1)}%)`;
    }

    return {
      status,
      message,
      details: {
        heapUsedMB,
        heapTotalMB,
        rssMB,
        heapPercentage: Math.round(heapPercentage),
        externalMB: Math.round(used.external / 1024 / 1024),
      },
    };
  }
}
