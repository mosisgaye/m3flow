// src/common/guards/csrf.guard.ts
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';
import * as csrf from 'csrf';

@Injectable()
export class CsrfGuard implements CanActivate {
  private tokens = new csrf();

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    
    // Skip for non-mutating requests
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
      return true;
    }

    // En mode développement, on peut désactiver temporairement la validation CSRF
    // pour faciliter les tests et le débogage
    if (process.env.NODE_ENV === 'development' && process.env.DISABLE_CSRF === 'true') {
      console.warn('⚠️ AVERTISSEMENT: La protection CSRF est désactivée en mode développement');
      return true;
    }

    // Get CSRF token from header (être flexible avec la casse et le format)
    const token = 
      request.headers['csrf-token'] || 
      request.headers['x-csrf-token'] || 
      request.headers['CSRF-Token'] ||
      request.headers['X-CSRF-TOKEN'];
    
    // Check if CSRF token exists
    if (!token) {
      console.error('CSRF token missing in headers:', Object.keys(request.headers));
      throw new UnauthorizedException('CSRF token missing');
    }

    // Get session secret from request
    const sessionSecret = request.session?.csrfSecret;
    
    if (!sessionSecret) {
      console.error('CSRF secret missing in session');
      throw new UnauthorizedException('CSRF secret missing');
    }

    // Verify token
    if (!this.tokens.verify(sessionSecret, token)) {
      console.error('Invalid CSRF token verification');
      throw new UnauthorizedException('Invalid CSRF token');
    }

    return true;
  }
}