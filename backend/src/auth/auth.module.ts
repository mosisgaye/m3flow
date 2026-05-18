import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RefreshTokenStrategy } from './strategies/refresh.strategy';
import { jwtConstants } from './jwt.constants';
import { PrismaModule } from '../database/prisma.module';
import { UsersModule } from '../users/users.module';
import { RateLimiterMiddleware } from '../common/middleware/rate-limiter.middleware';
import { APP_GUARD } from '@nestjs/core';
import { CsrfGuard } from '../common/guards/csrf.guard';
import helmet from 'helmet';
import * as cors from 'cors';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    PassportModule,
    JwtModule.register({
      secret: jwtConstants.secret,
      signOptions: { expiresIn: jwtConstants.expiresIn },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    RefreshTokenStrategy,
    {
      provide: APP_GUARD,
      useClass: CsrfGuard,
    },
  ],
  exports: [AuthService],
})
export class AuthModule {
  configure(consumer: MiddlewareConsumer) {
    // Appliquer les middlewares de sécurité à toutes les routes
    consumer
      .apply(
        helmet({
          contentSecurityPolicy: {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'"],
              imgSrc: ["'self'", 'data:'],
              fontSrc: ["'self'"],
              objectSrc: ["'none'"],
              upgradeInsecureRequests: [],
            },
          },
          hsts: { 
            maxAge: 31536000, 
            includeSubDomains: true,
            preload: true
          },
          frameguard: { action: 'deny' }
        }),
        cors({
          origin: process.env.FRONTEND_URL || 'http://localhost:3000',
          methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
          allowedHeaders: [
            'Content-Type',
            'Authorization',
            'X-CSRF-Token',
            'X-Requested-With'
          ],
          exposedHeaders: ['Content-Length', 'X-Powered-By'],
          credentials: true,
          maxAge: 86400
        })
      )
      .forRoutes({ path: '{*path}', method: RequestMethod.ALL });

    // Appliquer le rate limiting uniquement sur les routes sensibles
    consumer
      .apply(RateLimiterMiddleware)
      .forRoutes(
        { path: 'auth/login', method: RequestMethod.POST },
        { path: 'auth/forgot-password', method: RequestMethod.POST },
        { path: 'auth/reset-password', method: RequestMethod.POST }
      );
  }
}