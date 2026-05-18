import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { Request } from 'express';

@Injectable()
export class WsJwtGuard implements CanActivate {
  private readonly logger = new Logger(WsJwtGuard.name);

  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient();
      const userId = client.data.userId;
      
      // Si le userId est déjà présent, l'authentification a réussi
      if (userId) {
        return true;
      }
      
      // Si le userId n'est pas disponible, vérifier à nouveau le token
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        this.logger.warn('WebSocket request without token');
        throw new WsException('Unauthorized');
      }
      
      try {
        const payload = this.jwtService.verify(token);
        client.data.userId = payload.sub;
        return true;
      } catch (err) {
        this.logger.error(`Invalid JWT token: ${err.message}`);
        throw new WsException('Invalid token');
      }
    } catch (err) {
      this.logger.error(`WebSocket authorization failed: ${err.message}`);
      throw new WsException('Unauthorized');
    }
  }
}