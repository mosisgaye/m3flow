// src/auth/strategies/jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { jwtConstants } from '../jwt.constants';
import { PrismaService } from '../../database/prisma.service'; // Chemin relatif corrigé

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtConstants.secret,
    });
  }

  async validate(payload: any) {
    if (!payload.sub) {
      throw new UnauthorizedException('Invalid token payload');
    }
  
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        profile: true,
      },
    });
  
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
  
    // Make sure to include both id and sub for compatibility
    return {
      id: user.id,
      sub: user.id,  // Include sub explicitly
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
      profile: user.profile,
    };
  }
}