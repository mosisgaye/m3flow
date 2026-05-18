// src/auth/auth.service.ts
import { Injectable, ConflictException, UnauthorizedException, BadRequestException, ForbiddenException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../database/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { jwtConstants } from './jwt.constants';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    try {
      // Vérifier si l'utilisateur est verrouillé
      await this.checkAccountLocked(email);
    
      const user = await this.prisma.user.findUnique({
        where: { email },
        include: { profile: true },
      });

      if (!user || !user.encryptedPassword) {
        // Enregistrer la tentative d'authentification échouée
        await this.recordFailedLoginAttempt(email);
        return null;
      }

      const isPasswordValid = await bcrypt.compare(
        password,
        user.encryptedPassword,
      );

      if (!isPasswordValid) {
        // Enregistrer la tentative d'authentification échouée
        await this.recordFailedLoginAttempt(email);
        return null;
      }

      // Réinitialiser les tentatives de connexion échouées après une authentification réussie
      await this.resetFailedLoginAttempts(user.id);

      // Remove sensitive data
      const { encryptedPassword, ...result } = user;
      return result;
    } catch (error) {
      // Si l'erreur est liée au verrouillage du compte, la remonter
      if (error instanceof ForbiddenException) {
        throw error;
      }
      return null;
    }
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Générer les tokens
    const tokens = await this.getTokens(user.id, user.email, user.role, user.organizationId);

    // Enregistrer le refresh token dans la base de données
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    // Update last sign in time
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastSignInAt: new Date() },
    });

    return {
      user,
      ...tokens
    };
  }

  async register(registerDto: RegisterDto) {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email },
    });
  
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }
  
    // Hash the password
    const hashedPassword = await this.hashPassword(registerDto.password);
  
    // Create or get the organization
    let organizationId = registerDto.organizationId;
    
    if (!organizationId && registerDto.organizationName) {
      // Create a new organization
      const newOrganization = await this.prisma.organization.create({
        data: {
          name: registerDto.organizationName,
        },
      });
      organizationId = newOrganization.id;
    }
  
    // Si aucune information d'organisation n'est fournie, créer une organisation par défaut
    if (!organizationId) {
      const defaultOrg = await this.prisma.organization.create({
        data: {
          name: `${registerDto.firstName || 'Personal'}'s Organization`,
        },
      });
      organizationId = defaultOrg.id;
    }
  
    // Create the user with profile
    const newUser = await this.prisma.user.create({
      data: {
        email: registerDto.email,
        encryptedPassword: hashedPassword,
        organizationId,
        // emailConfirmedAt: new Date(), // Retiré: auto-confirmation pour simplifier (à retirer en production)
        profile: {
          create: {
            firstName: registerDto.firstName,
            lastName: registerDto.lastName || null,
          },
        },
      },
      include: {
        profile: true,
      },
    });
  
    // Create session
    await this.prisma.session.create({
      data: {
        userId: newUser.id,
      },
    });
  
    // Remove sensitive data
    const { encryptedPassword, ...user } = newUser;
  
    // Générer les tokens
    const tokens = await this.getTokens(user.id, user.email, user.role, user.organizationId);

    // Enregistrer le refresh token dans la base de données
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      user,
      ...tokens
    };
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const { email } = forgotPasswordDto;
    
    // Find the user
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    // If no user found, still return success to prevent email enumeration
    if (!user) {
      return {
        message: 'If an account with that email exists, a password reset link has been sent.',
      };
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = this.hashToken(resetToken);

    // Save the token to the user record
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        recoveryToken: hashedToken,
        recoverySentAt: new Date(),
      },
    });

    // In a real app, send an email with the reset link
    // Enregistrer l'événement sans exposer le lien en clair dans les logs
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
    this.logger.log(`Password reset requested for user ID: ${user.id}`);

    return {
      message: 'If an account with that email exists, a password reset link has been sent.',
    };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { password, token } = resetPasswordDto;
    
    // Hash the token from the request
    const hashedToken = this.hashToken(token);

    // Find user with this token
    const user = await this.prisma.user.findFirst({
      where: {
        recoveryToken: hashedToken,
        recoverySentAt: {
          gt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Token valid for 24 hours
        },
      },
    });

    if (!user) {
      throw new BadRequestException('Invalid or expired token');
    }

    // Hash the new password
    const hashedPassword = await this.hashPassword(password);

    // Update password and clear reset token
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        encryptedPassword: hashedPassword,
        recoveryToken: null,
        recoverySentAt: null,
        failedLoginAttempts: 0, // Réinitialiser les tentatives échouées
        lockedUntil: null, // Déverrouiller le compte
      },
    });

    // Invalider tous les refresh tokens existants pour cet utilisateur
    await this.prisma.refreshToken.updateMany({
      where: { userId: user.id },
      data: { revoked: true },
    });

    return {
      message: 'Password has been reset successfully',
    };
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Vérifier que le refresh token existe et est valide
    const tokenRecord = await this.prisma.refreshToken.findFirst({
      where: {
        userId,
        token: refreshToken,
        expiresAt: { gt: new Date() },
        revoked: false,
      },
    });

    if (!tokenRecord) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Révoquer l'ancien token
    await this.prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: { revoked: true },
    });

    // Générer de nouveaux tokens
    const tokens = await this.getTokens(user.id, user.email, user.role, user.organizationId);

    // Enregistrer le nouveau refresh token
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return tokens;
  }

  async logout(userId: string, accessToken: string) {
    // Invalider les refresh tokens associés à l'utilisateur
    try {
      await this.prisma.refreshToken.updateMany({
        where: { userId },
        data: { revoked: true },
      });

      // Ajouter le token à une liste de tokens révoqués (blacklist)
      // Cette étape dépend de l'implémentation spécifique, par exemple avec Redis
      // Pour cet exemple, nous supposons que cela est géré séparément

      return { message: 'Logout successful' };
    } catch (error) {
      this.logger.error(`Erreur lors de la déconnexion: ${error.message}`);
      throw new Error('Erreur lors de la déconnexion');
    }
  }

  private async getTokens(userId: string, email: string, role: string, organizationId: string) {
    const jwtPayload = {
      sub: userId,
      email,
      role,
      organizationId,
    };

    // Token d'accès avec une durée de vie courte
    const accessToken = this.jwtService.sign(jwtPayload, {
      secret: jwtConstants.secret,
      expiresIn: jwtConstants.expiresIn,
    });

    // Token de rafraîchissement avec une durée de vie plus longue
    const refreshToken = this.jwtService.sign(jwtPayload, {
      secret: jwtConstants.refreshSecret,
      expiresIn: jwtConstants.refreshExpiresIn,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  private async updateRefreshToken(userId: string, refreshToken: string) {
    // Définir la date d'expiration du token de rafraîchissement (expiresIn est en secondes)
    const expiresInSeconds = jwtConstants.refreshExpiresIn;
    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);

    // Créer un nouveau refresh token dans la base de données
    await this.prisma.refreshToken.create({
      data: {
        id: uuidv4(),
        userId,
        token: refreshToken,
        expiresAt,
        createdAt: new Date(),
        revoked: false,
      },
    });
  }

  private async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  // Méthodes pour le système de blocage de compte

  private async recordFailedLoginAttempt(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Ne pas révéler que l'utilisateur n'existe pas
      return;
    }
    
    // Mise à jour du nombre de tentatives échouées
    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: (user.failedLoginAttempts || 0) + 1,
        lastFailedLoginAt: new Date(),
      },
    });

    // Si plus de 5 tentatives, bloquer le compte pour 30 minutes
    if (updatedUser.failedLoginAttempts >= 5) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          lockedUntil: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
        },
      });
    }
  }

  private async resetFailedLoginAttempts(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  }

  private async checkAccountLocked(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Ne pas révéler que l'utilisateur n'existe pas
      return;
    }

    // Vérifier si le compte est verrouillé
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMinutes = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / (60 * 1000)
      );
      throw new ForbiddenException(
        `Account is locked. Please try again after ${remainingMinutes} minutes.`
      );
    }

    // Si le compte était verrouillé mais que le délai est passé, réinitialiser
    if (user.lockedUntil && user.lockedUntil <= new Date()) {
      await this.resetFailedLoginAttempts(user.id);
    }
  }
}