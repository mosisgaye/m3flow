// src/redis/redis.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';
import { ConfigService } from '@nestjs/config';

export interface SessionData {
  userId: string;
  email?: string;
  role?: string;
  organizationId?: string;
  createdAt: string;
  lastActivity: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: RedisClientType | null = null;
  private subscriber: RedisClientType | null = null;
  private isEnabled = false;
  private isConnected = false;

  constructor(private configService: ConfigService) {
    this.isEnabled = this.configService.get<string>('REDIS_ENABLED') === 'true';
  }

  async onModuleInit() {
    if (!this.isEnabled) {
      this.logger.warn('Redis is disabled. Using mock implementation.');
      return;
    }

    try {
      await this.initializeClients();
    } catch (error) {
      this.logger.error(`Failed to initialize Redis: ${error.message}`);
      this.isEnabled = false;
    }
  }

  private async initializeClients() {
    const redisUrl = this.configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
    const redisPassword = this.configService.get<string>('REDIS_PASSWORD');
    const redisTls = this.configService.get<string>('REDIS_TLS') === 'true';

    const options: any = {
      url: redisUrl,
      socket: {
        reconnectStrategy: (retries: number) => {
          if (retries > 10) {
            this.logger.error('Redis max reconnection attempts reached');
            return new Error('Max reconnection attempts');
          }
          const delay = Math.min(retries * 100, 3000);
          this.logger.warn(`Redis reconnecting in ${delay}ms (attempt ${retries})`);
          return delay;
        },
        connectTimeout: 10000,
      },
    };

    if (redisPassword) {
      options.password = redisPassword;
    }

    if (redisTls) {
      options.socket.tls = true;
      options.socket.rejectUnauthorized =
        this.configService.get<string>('REDIS_TLS_REJECT_UNAUTHORIZED') !== 'false';
    }

    // Create main client
    this.client = createClient(options);

    // Set up event handlers
    this.client.on('error', (err) => {
      this.logger.error('Redis Client Error', err);
      this.isConnected = false;
    });

    this.client.on('connect', () => {
      this.logger.log('Redis Client Connected');
      this.isConnected = true;
    });

    this.client.on('reconnecting', () => {
      this.logger.warn('Redis Client Reconnecting');
      this.isConnected = false;
    });

    this.client.on('end', () => {
      this.logger.warn('Redis Client Connection Ended');
      this.isConnected = false;
    });

    // Connect main client
    await this.client.connect();

    // Create subscriber client for pub/sub
    this.subscriber = this.client.duplicate();
    await this.subscriber.connect();

    this.logger.log('Redis initialized with auth and TLS support');
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit();
      this.logger.log('Redis client disconnected');
    }
    if (this.subscriber) {
      await this.subscriber.quit();
      this.logger.log('Redis subscriber disconnected');
    }
  }

  /**
   * Get the Redis client for direct operations
   */
  getClient(): RedisClientType | null {
    return this.client;
  }

  /**
   * Get the Redis subscriber client for pub/sub
   */
  getSubscriber(): RedisClientType | null {
    return this.subscriber;
  }

  /**
   * Check if Redis is connected and operational
   */
  async checkConnection(): Promise<boolean> {
    if (!this.isEnabled || !this.client) return false;

    try {
      await this.client.ping();
      return true;
    } catch (error) {
      this.logger.error('Redis ping failed:', error);
      return false;
    }
  }

  // ==================== SESSION MANAGEMENT ====================

  /**
   * Store a user session
   */
  async setSession(userId: string, sessionData: SessionData, ttl: number = 86400): Promise<void> {
    if (!this.isEnabled || !this.client) return;

    try {
      await this.client.setEx(
        `session:${userId}`,
        ttl,
        JSON.stringify({
          ...sessionData,
          lastActivity: new Date().toISOString(),
        }),
      );
    } catch (error) {
      this.logger.error(`Failed to set session for user ${userId}:`, error);
    }
  }

  /**
   * Get a user session
   */
  async getSession(userId: string): Promise<SessionData | null> {
    if (!this.isEnabled || !this.client) return null;

    try {
      const data = await this.client.get(`session:${userId}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      this.logger.error(`Failed to get session for user ${userId}:`, error);
      return null;
    }
  }

  /**
   * Update session last activity timestamp
   */
  async updateSessionActivity(userId: string): Promise<void> {
    if (!this.isEnabled || !this.client) return;

    try {
      const session = await this.getSession(userId);
      if (session) {
        session.lastActivity = new Date().toISOString();
        const ttl = await this.client.ttl(`session:${userId}`);
        if (ttl > 0) {
          await this.client.setEx(`session:${userId}`, ttl, JSON.stringify(session));
        }
      }
    } catch (error) {
      this.logger.error(`Failed to update session activity for user ${userId}:`, error);
    }
  }

  /**
   * Delete a user session
   */
  async deleteSession(userId: string): Promise<void> {
    if (!this.isEnabled || !this.client) return;

    try {
      await this.client.del(`session:${userId}`);
    } catch (error) {
      this.logger.error(`Failed to delete session for user ${userId}:`, error);
    }
  }

  /**
   * Get all active sessions for a user (if multiple devices)
   */
  async getUserSessions(userId: string): Promise<string[]> {
    if (!this.isEnabled || !this.client) return [];

    try {
      const keys = await this.client.keys(`session:${userId}:*`);
      return keys;
    } catch (error) {
      this.logger.error(`Failed to get sessions for user ${userId}:`, error);
      return [];
    }
  }

  // ==================== TOKEN BLACKLIST ====================

  /**
   * Add a token to the blacklist
   */
  async blacklistToken(token: string, ttl: number): Promise<void> {
    if (!this.isEnabled || !this.client) return;

    try {
      await this.client.setEx(`blacklist:${token}`, ttl, '1');
    } catch (error) {
      this.logger.error('Failed to blacklist token:', error);
    }
  }

  /**
   * Check if a token is blacklisted
   */
  async isTokenBlacklisted(token: string): Promise<boolean> {
    if (!this.isEnabled || !this.client) return false;

    try {
      const result = await this.client.get(`blacklist:${token}`);
      return result === '1';
    } catch (error) {
      this.logger.error('Failed to check token blacklist:', error);
      return false;
    }
  }

  /**
   * Alias for isTokenBlacklisted for backwards compatibility
   */
  async isBlacklisted(token: string): Promise<boolean> {
    return this.isTokenBlacklisted(token);
  }

  /**
   * Add token to blacklist (alias for backwards compatibility)
   */
  async addToBlacklist(token: string, expirySeconds: number): Promise<void> {
    return this.blacklistToken(token, expirySeconds);
  }

  /**
   * Remove token from blacklist
   */
  async removeFromBlacklist(token: string): Promise<void> {
    if (!this.isEnabled || !this.client) return;

    try {
      await this.client.del(`blacklist:${token}`);
    } catch (error) {
      this.logger.error('Failed to remove token from blacklist:', error);
    }
  }

  // ==================== GENERIC CACHE ====================

  /**
   * Cache data with automatic expiration
   */
  async cache<T>(key: string, ttl: number, factory: () => Promise<T>): Promise<T> {
    if (!this.isEnabled || !this.client) {
      return factory();
    }

    try {
      const cached = await this.client.get(`cache:${key}`);
      if (cached) {
        return JSON.parse(cached);
      }

      const value = await factory();
      await this.client.setEx(`cache:${key}`, ttl, JSON.stringify(value));
      return value;
    } catch (error) {
      this.logger.error(`Cache error for key ${key}:`, error);
      return factory();
    }
  }

  /**
   * Get cached value without factory
   */
  async getCache<T>(key: string): Promise<T | null> {
    if (!this.isEnabled || !this.client) return null;

    try {
      const cached = await this.client.get(`cache:${key}`);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      this.logger.error(`Failed to get cache for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set cache value
   */
  async setCache<T>(key: string, value: T, ttl: number): Promise<void> {
    if (!this.isEnabled || !this.client) return;

    try {
      await this.client.setEx(`cache:${key}`, ttl, JSON.stringify(value));
    } catch (error) {
      this.logger.error(`Failed to set cache for key ${key}:`, error);
    }
  }

  /**
   * Invalidate cache by key or pattern
   */
  async invalidateCache(pattern: string): Promise<number> {
    if (!this.isEnabled || !this.client) return 0;

    try {
      const keys = await this.client.keys(`cache:${pattern}`);
      if (keys.length > 0) {
        await this.client.del(keys);
      }
      return keys.length;
    } catch (error) {
      this.logger.error(`Failed to invalidate cache for pattern ${pattern}:`, error);
      return 0;
    }
  }

  // ==================== RATE LIMITING ====================

  /**
   * Increment rate limit counter and check if limit exceeded
   */
  async checkRateLimit(key: string, limit: number, windowSeconds: number): Promise<{
    allowed: boolean;
    remaining: number;
    resetIn: number;
  }> {
    if (!this.isEnabled || !this.client) {
      return { allowed: true, remaining: limit, resetIn: 0 };
    }

    try {
      const rateLimitKey = `ratelimit:${key}`;
      const current = await this.client.incr(rateLimitKey);

      if (current === 1) {
        await this.client.expire(rateLimitKey, windowSeconds);
      }

      const ttl = await this.client.ttl(rateLimitKey);

      return {
        allowed: current <= limit,
        remaining: Math.max(0, limit - current),
        resetIn: ttl > 0 ? ttl : windowSeconds,
      };
    } catch (error) {
      this.logger.error(`Rate limit check failed for key ${key}:`, error);
      return { allowed: true, remaining: limit, resetIn: 0 };
    }
  }

  // ==================== PUB/SUB ====================

  /**
   * Publish a message to a channel
   */
  async publish(channel: string, message: any): Promise<void> {
    if (!this.isEnabled || !this.client) return;

    try {
      await this.client.publish(channel, JSON.stringify(message));
    } catch (error) {
      this.logger.error(`Failed to publish to channel ${channel}:`, error);
    }
  }

  /**
   * Subscribe to a channel
   */
  async subscribe(channel: string, callback: (message: any) => void): Promise<void> {
    if (!this.isEnabled || !this.subscriber) return;

    try {
      await this.subscriber.subscribe(channel, (message) => {
        try {
          callback(JSON.parse(message));
        } catch {
          callback(message);
        }
      });
    } catch (error) {
      this.logger.error(`Failed to subscribe to channel ${channel}:`, error);
    }
  }

  /**
   * Unsubscribe from a channel
   */
  async unsubscribe(channel: string): Promise<void> {
    if (!this.isEnabled || !this.subscriber) return;

    try {
      await this.subscriber.unsubscribe(channel);
    } catch (error) {
      this.logger.error(`Failed to unsubscribe from channel ${channel}:`, error);
    }
  }

  // ==================== HEALTH CHECK ====================

  /**
   * Perform a health check on Redis
   */
  async performHealthCheck(): Promise<{
    status: 'ok' | 'error' | 'disabled';
    message?: string;
    responseTimeMs?: number;
    info?: Record<string, any>;
  }> {
    if (!this.isEnabled) {
      return { status: 'disabled', message: 'Redis is disabled' };
    }

    if (!this.client) {
      return { status: 'error', message: 'Redis client not initialized' };
    }

    const startTime = Date.now();

    try {
      await this.client.ping();
      const responseTimeMs = Date.now() - startTime;

      // Get basic Redis info
      const info = await this.client.info('server');
      const memoryInfo = await this.client.info('memory');

      return {
        status: 'ok',
        responseTimeMs,
        info: {
          connected: this.isConnected,
          serverInfo: this.parseRedisInfo(info),
          memoryInfo: this.parseRedisInfo(memoryInfo),
        },
      };
    } catch (error) {
      return {
        status: 'error',
        message: error.message,
        responseTimeMs: Date.now() - startTime,
      };
    }
  }

  private parseRedisInfo(info: string): Record<string, string> {
    const result: Record<string, string> = {};
    const lines = info.split('\n');

    for (const line of lines) {
      if (line && !line.startsWith('#')) {
        const [key, value] = line.split(':');
        if (key && value) {
          result[key.trim()] = value.trim();
        }
      }
    }

    return result;
  }
}
