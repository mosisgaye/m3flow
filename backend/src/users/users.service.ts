// src/users/users.service.ts
import { Injectable, NotFoundException, BadRequestException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    if (!id) {
      throw new UnauthorizedException('User ID is required');
    }
    
    const user = await this.prisma.user.findUnique({
      where: { id },  // Utilisez la valeur de id directement
      include: { profile: true },
    });
  
    if (!user) {
      throw new NotFoundException('User not found');
    }
  
    // Remove sensitive data
    const { encryptedPassword, ...result } = user;
    return result;
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    // Vérifiez si l'utilisateur existe
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Mettre à jour le profil
    const updatedProfile = await this.prisma.profile.update({
      where: { userId },
      data: {
        firstName: updateProfileDto.firstName,
        lastName: updateProfileDto.lastName,
        jobTitle: updateProfileDto.jobTitle,
        department: updateProfileDto.department,
        avatarUrl: updateProfileDto.avatarUrl,
      },
    });

    return updatedProfile;
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto) {
    // Vérifiez si l'utilisateur existe
    if (!userId) {
      throw new UnauthorizedException('User ID is required');
    }
    
    // Vérifiez si l'utilisateur existe
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
  
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Vérifiez l'ancien mot de passe
    const isPasswordValid = await bcrypt.compare(
      changePasswordDto.currentPassword,
      user.encryptedPassword,
    );

    if (!isPasswordValid) {
      // Modifié ici pour lancer une exception BadRequestException
      throw new BadRequestException('Current password is incorrect');
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 12);

    // Mettre à jour le mot de passe
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        encryptedPassword: hashedPassword,
      },
    });

    return { message: 'Password changed successfully' };
  }

  async uploadAvatar(userId: string, fileUrl: string) {
    // Vérifiez si l'utilisateur existe
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Mettre à jour l'URL de l'avatar
    const updatedProfile = await this.prisma.profile.update({
      where: { userId },
      data: {
        avatarUrl: fileUrl,
      },
    });

    return updatedProfile;
  }

  // Nouvelles méthodes pour le système de blocage de compte

  async recordFailedLoginAttempt(email: string) {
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

  async resetFailedLoginAttempts(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  }

  async checkAccountLocked(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Ne pas révéler que l'utilisateur n'existe pas
      return false;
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

    return false;
  }
}