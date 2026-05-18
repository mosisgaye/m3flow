// src/health/health.controller.ts
import { Controller, Get, HttpStatus, HttpCode, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { HealthService, HealthCheckResult } from './health.service';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Health')
@Controller('health')
@Public() // Health endpoints should be publicly accessible
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Full health check with component details' })
  @ApiResponse({
    status: 200,
    description: 'System is healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['healthy', 'unhealthy', 'degraded'] },
        timestamp: { type: 'string', format: 'date-time' },
        uptime: { type: 'number' },
        version: { type: 'string' },
        environment: { type: 'string' },
        components: {
          type: 'object',
          properties: {
            database: { type: 'object' },
            redis: { type: 'object' },
            memory: { type: 'object' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 503, description: 'System is unhealthy' })
  async check(@Res() res: Response): Promise<void> {
    const health = await this.healthService.getFullHealth();

    const statusCode =
      health.status === 'healthy'
        ? HttpStatus.OK
        : health.status === 'degraded'
          ? HttpStatus.OK // Still return 200 for degraded to not trigger false alarms
          : HttpStatus.SERVICE_UNAVAILABLE;

    res.status(statusCode).json(health);
  }

  @Get('ready')
  @ApiOperation({ summary: 'Kubernetes readiness probe' })
  @ApiResponse({ status: 200, description: 'Application is ready to receive traffic' })
  @ApiResponse({ status: 503, description: 'Application is not ready' })
  async readiness(@Res() res: Response): Promise<void> {
    const result = await this.healthService.getReadiness();

    const statusCode = result.ready
      ? HttpStatus.OK
      : HttpStatus.SERVICE_UNAVAILABLE;

    res.status(statusCode).json(result);
  }

  @Get('live')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kubernetes liveness probe' })
  @ApiResponse({ status: 200, description: 'Application is alive' })
  async liveness(): Promise<{ alive: boolean; timestamp: string }> {
    return this.healthService.getLiveness();
  }

  @Get('startup')
  @ApiOperation({ summary: 'Kubernetes startup probe' })
  @ApiResponse({ status: 200, description: 'Application has started' })
  @ApiResponse({ status: 503, description: 'Application is still starting' })
  async startup(@Res() res: Response): Promise<void> {
    // For startup probe, we only check if the database is accessible
    const result = await this.healthService.getReadiness();

    const statusCode = result.checks.database
      ? HttpStatus.OK
      : HttpStatus.SERVICE_UNAVAILABLE;

    res.status(statusCode).json({
      started: result.checks.database,
      timestamp: new Date().toISOString(),
    });
  }
}
