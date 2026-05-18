// src/metrics/metrics.service.ts
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';

// Type definitions for prom-client (when installed)
interface CounterConfig {
  name: string;
  help: string;
  labelNames?: string[];
  registers?: any[];
}

interface HistogramConfig extends CounterConfig {
  buckets?: number[];
}

interface GaugeConfig extends CounterConfig {}

@Injectable()
export class MetricsService implements OnModuleInit {
  private readonly logger = new Logger(MetricsService.name);
  private registry: any;
  private isEnabled = false;

  // Metric instances
  private httpRequestsTotal: any;
  private httpRequestDuration: any;
  private httpRequestsInFlight: any;
  private activeWebsockets: any;
  private queueJobsProcessed: any;
  private queueJobsDuration: any;
  private databaseQueryDuration: any;
  private cacheHits: any;
  private cacheMisses: any;

  async onModuleInit() {
    try {
      const promClient = await import('prom-client');

      this.registry = new promClient.Registry();

      // Add default metrics (CPU, memory, etc.)
      promClient.collectDefaultMetrics({
        register: this.registry,
        prefix: 'm3flow_',
      });

      // HTTP metrics
      this.httpRequestsTotal = new promClient.Counter({
        name: 'm3flow_http_requests_total',
        help: 'Total number of HTTP requests',
        labelNames: ['method', 'path', 'status'],
        registers: [this.registry],
      });

      this.httpRequestDuration = new promClient.Histogram({
        name: 'm3flow_http_request_duration_seconds',
        help: 'Duration of HTTP requests in seconds',
        labelNames: ['method', 'path', 'status'],
        buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
        registers: [this.registry],
      });

      this.httpRequestsInFlight = new promClient.Gauge({
        name: 'm3flow_http_requests_in_flight',
        help: 'Current number of HTTP requests being processed',
        labelNames: ['method'],
        registers: [this.registry],
      });

      // WebSocket metrics
      this.activeWebsockets = new promClient.Gauge({
        name: 'm3flow_websocket_connections_active',
        help: 'Number of active WebSocket connections',
        labelNames: ['namespace'],
        registers: [this.registry],
      });

      // Queue metrics
      this.queueJobsProcessed = new promClient.Counter({
        name: 'm3flow_queue_jobs_processed_total',
        help: 'Total number of queue jobs processed',
        labelNames: ['queue', 'status'],
        registers: [this.registry],
      });

      this.queueJobsDuration = new promClient.Histogram({
        name: 'm3flow_queue_job_duration_seconds',
        help: 'Duration of queue job processing in seconds',
        labelNames: ['queue', 'job_name'],
        buckets: [0.1, 0.5, 1, 5, 10, 30, 60, 120],
        registers: [this.registry],
      });

      // Database metrics
      this.databaseQueryDuration = new promClient.Histogram({
        name: 'm3flow_database_query_duration_seconds',
        help: 'Duration of database queries in seconds',
        labelNames: ['operation', 'model'],
        buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 2],
        registers: [this.registry],
      });

      // Cache metrics
      this.cacheHits = new promClient.Counter({
        name: 'm3flow_cache_hits_total',
        help: 'Total number of cache hits',
        labelNames: ['cache_type'],
        registers: [this.registry],
      });

      this.cacheMisses = new promClient.Counter({
        name: 'm3flow_cache_misses_total',
        help: 'Total number of cache misses',
        labelNames: ['cache_type'],
        registers: [this.registry],
      });

      this.isEnabled = true;
      this.logger.log('Prometheus metrics initialized');
    } catch (error) {
      this.logger.warn(`Prometheus metrics disabled: ${error.message}`);
    }
  }

  // ==================== HTTP METRICS ====================

  recordHttpRequest(method: string, path: string, status: number): void {
    if (!this.isEnabled) return;
    this.httpRequestsTotal.inc({ method, path: this.normalizePath(path), status });
  }

  recordHttpDuration(method: string, path: string, status: number, durationSeconds: number): void {
    if (!this.isEnabled) return;
    this.httpRequestDuration.observe(
      { method, path: this.normalizePath(path), status },
      durationSeconds,
    );
  }

  incHttpInFlight(method: string): void {
    if (!this.isEnabled) return;
    this.httpRequestsInFlight.inc({ method });
  }

  decHttpInFlight(method: string): void {
    if (!this.isEnabled) return;
    this.httpRequestsInFlight.dec({ method });
  }

  // ==================== WEBSOCKET METRICS ====================

  setActiveWebsockets(namespace: string, count: number): void {
    if (!this.isEnabled) return;
    this.activeWebsockets.set({ namespace }, count);
  }

  incActiveWebsockets(namespace: string): void {
    if (!this.isEnabled) return;
    this.activeWebsockets.inc({ namespace });
  }

  decActiveWebsockets(namespace: string): void {
    if (!this.isEnabled) return;
    this.activeWebsockets.dec({ namespace });
  }

  // ==================== QUEUE METRICS ====================

  recordQueueJob(queue: string, status: 'completed' | 'failed'): void {
    if (!this.isEnabled) return;
    this.queueJobsProcessed.inc({ queue, status });
  }

  recordQueueJobDuration(queue: string, jobName: string, durationSeconds: number): void {
    if (!this.isEnabled) return;
    this.queueJobsDuration.observe({ queue, job_name: jobName }, durationSeconds);
  }

  // ==================== DATABASE METRICS ====================

  recordDatabaseQuery(operation: string, model: string, durationSeconds: number): void {
    if (!this.isEnabled) return;
    this.databaseQueryDuration.observe({ operation, model }, durationSeconds);
  }

  // ==================== CACHE METRICS ====================

  recordCacheHit(cacheType: string = 'redis'): void {
    if (!this.isEnabled) return;
    this.cacheHits.inc({ cache_type: cacheType });
  }

  recordCacheMiss(cacheType: string = 'redis'): void {
    if (!this.isEnabled) return;
    this.cacheMisses.inc({ cache_type: cacheType });
  }

  // ==================== UTILITIES ====================

  async getMetrics(): Promise<string> {
    if (!this.isEnabled || !this.registry) {
      return '# Prometheus metrics not available\n';
    }
    return this.registry.metrics();
  }

  async getContentType(): Promise<string> {
    if (!this.isEnabled || !this.registry) {
      return 'text/plain';
    }
    return this.registry.contentType;
  }

  private normalizePath(path: string): string {
    // Normalize paths to avoid high cardinality
    // Replace UUIDs with :id
    return path
      .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, ':id')
      .replace(/\/\d+/g, '/:id')
      .replace(/\?.*$/, ''); // Remove query string
  }
}
