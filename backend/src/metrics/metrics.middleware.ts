// src/metrics/metrics.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { MetricsService } from './metrics.service';

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  constructor(private readonly metricsService: MetricsService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const startTime = process.hrtime();

    // Increment in-flight requests
    this.metricsService.incHttpInFlight(req.method);

    // Listen for response finish
    res.on('finish', () => {
      const [seconds, nanoseconds] = process.hrtime(startTime);
      const durationSeconds = seconds + nanoseconds / 1e9;

      // Record metrics
      this.metricsService.recordHttpRequest(req.method, req.path, res.statusCode);
      this.metricsService.recordHttpDuration(req.method, req.path, res.statusCode, durationSeconds);

      // Decrement in-flight requests
      this.metricsService.decHttpInFlight(req.method);
    });

    next();
  }
}
