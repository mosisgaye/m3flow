// src/common/middleware/rate-limiter.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { rateLimit } from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { createClient } from 'redis';

@Injectable()
export class RateLimiterMiddleware implements NestMiddleware {
  private readonly loginLimiter;
  private readonly passwordResetLimiter;
  private readonly defaultLimiter;
  private redisClient;

  constructor() {
    // Configuration pour Redis (commentée par défaut)
    try {
      if (process.env.USE_REDIS === 'true') {
        this.redisClient = createClient({
          url: process.env.REDIS_URL || 'redis://localhost:6379',
        });
        this.redisClient.connect().catch(console.error);
      }
    } catch (error) {
      console.error('Redis connection error:', error);
    }

    // Limiteur pour les tentatives de connexion (plus permissif en dev)
    this.loginLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: process.env.NODE_ENV === 'development' ? 100 : 5, // 100 en dev, 5 en prod
      standardHeaders: true,
      legacyHeaders: false,
      message: { message: 'Too many login attempts, please try again after 15 minutes' },
      ...(this.redisClient && {
        store: new RedisStore({
          sendCommand: async (...args: string[]) => await this.redisClient.sendCommand(args),
          prefix: 'rl:login:',
        }),
      }),
    });

    // Limiteur pour les demandes de réinitialisation de mot de passe
    this.passwordResetLimiter = rateLimit({
      windowMs: 60 * 60 * 1000, // 1 heure
      max: 3, // 3 tentatives par IP
      standardHeaders: true,
      legacyHeaders: false,
      message: { message: 'Too many password reset attempts, please try again after 1 hour' },
      ...(this.redisClient && {
        store: new RedisStore({
          sendCommand: async (...args: string[]) => await this.redisClient.sendCommand(args),
          prefix: 'rl:pwd-reset:',
        }),
      }),
    });

    // Limiteur par défaut (plus permissif en dev)
    this.defaultLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: process.env.NODE_ENV === 'development' ? 1000 : 100, // 1000 en dev, 100 en prod
      standardHeaders: true,
      legacyHeaders: false,
      ...(this.redisClient && {
        store: new RedisStore({
          sendCommand: async (...args: string[]) => await this.redisClient.sendCommand(args),
          prefix: 'rl:default:',
        }),
      }),
    });
  }

  use(req: Request, res: Response, next: NextFunction) {
    // Appliquer les limiteurs en fonction du chemin de la requête
    if (req.path.includes('/auth/login')) {
      return this.loginLimiter(req, res, next);
    } else if (
      req.path.includes('/auth/forgot-password') || 
      req.path.includes('/auth/reset-password')
    ) {
      return this.passwordResetLimiter(req, res, next);
    } else {
      return this.defaultLimiter(req, res, next);
    }
  }
}