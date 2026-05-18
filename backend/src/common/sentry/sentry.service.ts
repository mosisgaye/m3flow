// src/common/sentry/sentry.service.ts
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Sentry types (when @sentry/node is installed)
interface SentryInterface {
  init: (options: any) => void;
  captureException: (error: Error, context?: any) => string;
  captureMessage: (message: string, level?: string) => string;
  setUser: (user: any) => void;
  setTag: (key: string, value: string) => void;
  setExtra: (key: string, value: any) => void;
  withScope: (callback: (scope: any) => void) => void;
  startTransaction: (context: any) => any;
}

@Injectable()
export class SentryService implements OnModuleInit {
  private readonly logger = new Logger(SentryService.name);
  private sentry: SentryInterface | null = null;
  private isEnabled = false;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    const dsn = this.configService.get<string>('SENTRY_DSN');

    if (!dsn) {
      this.logger.warn('Sentry DSN not configured. Error tracking disabled.');
      return;
    }

    try {
      // Dynamic import to handle case where @sentry/node is not installed
      const Sentry = await import('@sentry/node');

      Sentry.init({
        dsn,
        environment: this.configService.get('NODE_ENV', 'development'),
        release: this.configService.get('APP_VERSION', '1.0.0'),
        tracesSampleRate: this.configService.get('NODE_ENV') === 'production' ? 0.1 : 1.0,
        profilesSampleRate: this.configService.get('NODE_ENV') === 'production' ? 0.1 : 1.0,
        integrations: [
          Sentry.httpIntegration(),
          Sentry.expressIntegration(),
        ],
        beforeSend(event, hint) {
          // Filter out specific errors if needed
          const error = hint.originalException;
          if (error && (error as Error).message?.includes('ECONNREFUSED')) {
            // Don't send connection refused errors
            return null;
          }
          return event;
        },
      });

      this.sentry = Sentry as unknown as SentryInterface;
      this.isEnabled = true;
      this.logger.log('Sentry initialized successfully');
    } catch (error) {
      this.logger.warn(`Sentry initialization failed: ${error.message}. Error tracking disabled.`);
    }
  }

  /**
   * Capture an exception and send to Sentry
   */
  captureException(error: Error, context?: Record<string, any>): string | null {
    if (!this.isEnabled || !this.sentry) {
      this.logger.error(`Error (Sentry disabled): ${error.message}`, error.stack);
      return null;
    }

    return this.sentry.withScope((scope) => {
      if (context) {
        Object.entries(context).forEach(([key, value]) => {
          scope.setExtra(key, value);
        });
      }
      return this.sentry!.captureException(error);
    }) as unknown as string;
  }

  /**
   * Capture a message and send to Sentry
   */
  captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info'): string | null {
    if (!this.isEnabled || !this.sentry) {
      this.logger.log(`Message (Sentry disabled): ${message}`);
      return null;
    }

    return this.sentry.captureMessage(message, level);
  }

  /**
   * Set user context for Sentry
   */
  setUser(user: { id: string; email?: string; username?: string }): void {
    if (!this.isEnabled || !this.sentry) return;
    this.sentry.setUser(user);
  }

  /**
   * Clear user context
   */
  clearUser(): void {
    if (!this.isEnabled || !this.sentry) return;
    this.sentry.setUser(null);
  }

  /**
   * Set a tag for the current scope
   */
  setTag(key: string, value: string): void {
    if (!this.isEnabled || !this.sentry) return;
    this.sentry.setTag(key, value);
  }

  /**
   * Set extra data for the current scope
   */
  setExtra(key: string, value: any): void {
    if (!this.isEnabled || !this.sentry) return;
    this.sentry.setExtra(key, value);
  }

  /**
   * Start a transaction for performance monitoring
   */
  startTransaction(name: string, op: string): any {
    if (!this.isEnabled || !this.sentry) return null;
    return this.sentry.startTransaction({ name, op });
  }

  /**
   * Execute a function within a Sentry scope
   */
  withScope<T>(callback: (scope: any) => T): T | null {
    if (!this.isEnabled || !this.sentry) {
      return null;
    }

    let result: T | null = null;
    this.sentry.withScope((scope) => {
      result = callback(scope);
    });
    return result;
  }

  /**
   * Check if Sentry is enabled
   */
  isInitialized(): boolean {
    return this.isEnabled;
  }
}
