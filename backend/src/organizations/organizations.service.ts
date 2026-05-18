// src/organizations/organizations.service.ts
import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import * as crypto from 'crypto';

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  // Créer une organisation
  async create(createOrganizationDto: CreateOrganizationDto, userId: string) {
    // Version temporaire sans description pour contourner l'erreur TypeScript
    const organization = await this.prisma.organization.create({
      data: {
        name: createOrganizationDto.name,
        users: {
          connect: { id: userId }
        }
      },
    });

    // Ajouter l'utilisateur comme admin de l'organisation
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        role: 'admin',
        organizationId: organization.id
      }
    });

    return organization;
  }

  // Récupérer toutes les organisations
  async findAll() {
    return this.prisma.organization.findMany({
      include: {
        users: {
          select: {
            id: true,
            email: true,
            role: true,
            profile: true
          }
        }
      }
    });
  }

  // Récupérer une organisation par ID
  async findOne(id: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            role: true,
            profile: true
          }
        }
      }
    });

    if (!organization) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }

    return organization;
  }

  // Mettre à jour une organisation
  async update(id: string, updateOrganizationDto: UpdateOrganizationDto, userId: string) {
    // Vérifier si l'utilisateur est admin
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user.organizationId !== id || user.role !== 'admin') {
      throw new ForbiddenException('You do not have permission to update this organization');
    }

    // Enlever la description si elle n'est pas prise en charge
    const { description, ...updateData } = updateOrganizationDto;
    
    return this.prisma.organization.update({
      where: { id },
      data: updateData,
    });
  }

  // Supprimer une organisation
  async remove(id: string, userId: string) {
    // Vérifier si l'utilisateur est admin
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user.organizationId !== id || user.role !== 'admin') {
      throw new ForbiddenException('You do not have permission to delete this organization');
    }

    // Dissocier les utilisateurs de l'organisation avant suppression
    await this.prisma.user.updateMany({
      where: { organizationId: id },
      data: { 
        organizationId: null,
        role: 'user' // Remettre le rôle par défaut
      }
    });

    return this.prisma.organization.delete({
      where: { id },
    });
  }

  // Inviter un membre à rejoindre l'organisation (version simplifiée sans modèle Invitation)
  async inviteMember(id: string, inviteMemberDto: InviteMemberDto, inviterId: string) {
    // Vérifier si l'inviteur est admin
    const inviter = await this.prisma.user.findUnique({
      where: { id: inviterId },
    });

    if (inviter.organizationId !== id || inviter.role !== 'admin') {
      throw new ForbiddenException('You do not have permission to invite members');
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await this.prisma.user.findUnique({
      where: { email: inviteMemberDto.email },
    });

    // Générer un token d'invitation
    const inviteToken = crypto.randomBytes(32).toString('hex');
    const now = new Date();
    const expiresAt = new Date(now.setDate(now.getDate() + 7));

    // En production, envoyez un email avec le lien d'invitation
    const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/organizations/join?token=${inviteToken}`;
    console.log(`Invitation link for ${inviteMemberDto.email}: ${inviteLink}`);

    // Stockage temporaire de l'invitation dans un autre endroit (comme SystemConfig)
    // Ceci est une solution de contournement jusqu'à ce que le modèle Invitation soit disponible
    await this.prisma.$executeRaw`
      INSERT INTO "SystemConfig" ("id", "key", "value", "description", "createdAt", "updatedAt")
      VALUES (${crypto.randomUUID()}, ${`invite_${inviteToken}`}, ${JSON.stringify({
        email: inviteMemberDto.email,
        role: inviteMemberDto.role,
        organizationId: id,
        inviterId: inviterId,
        expiresAt: expiresAt.toISOString()
      })}, 'Temporary invitation storage', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `;

    return {
      message: `Invitation sent to ${inviteMemberDto.email}`,
      inviteLink // À supprimer en production
    };
  }

  // Accepter une invitation (version simplifiée)
  async acceptInvitation(token: string, userId: string) {
    // Récupérer l'invitation depuis notre stockage temporaire
    const inviteKey = `invite_${token}`;
    const invitationRecord = await this.prisma.systemConfig.findUnique({
      where: { key: inviteKey }
    });

    if (!invitationRecord) {
      throw new NotFoundException('Invitation not found or expired');
    }

    // Convertir la valeur en objet d'invitation
    const invitation = JSON.parse(invitationRecord.value);
    
    // Vérifier si l'invitation est expirée
    if (new Date(invitation.expiresAt) < new Date()) {
      // Supprimer l'invitation expirée
      await this.prisma.systemConfig.delete({ where: { key: inviteKey } });
      throw new ForbiddenException('Invitation has expired');
    }

    // Vérifier que l'utilisateur qui accepte correspond à l'email invité
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (user.email !== invitation.email) {
      throw new ForbiddenException('This invitation is not for you');
    }

    // Récupérer l'organisation
    const organization = await this.prisma.organization.findUnique({
      where: { id: invitation.organizationId }
    });

    // Mettre à jour l'utilisateur avec l'organisation et le rôle
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        organizationId: invitation.organizationId,
        role: invitation.role
      }
    });

    // Supprimer l'invitation
    await this.prisma.systemConfig.delete({ where: { key: inviteKey } });

    return {
      message: `You have joined ${organization.name}`,
      organization
    };
  }

  // Quitter une organisation
  async leaveOrganization(organizationId: string, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { organization: true }
    });

    if (user.organizationId !== organizationId) {
      throw new ForbiddenException('You are not a member of this organization');
    }

    // Vérifier si l'utilisateur est le seul admin
    const isOnlyAdmin = await this.isOnlyAdmin(organizationId, userId);
    if (isOnlyAdmin) {
      throw new ForbiddenException('You cannot leave as you are the only admin. Please promote another member or delete the organization.');
    }

    // Mettre à jour l'utilisateur
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        organizationId: null,
        role: 'user' // Remettre le rôle par défaut
      }
    });

    return { message: `You have left ${user.organization.name}` };
  }

  // Gérer les rôles des membres
  async updateMemberRole(organizationId: string, memberId: string, newRole: string, adminId: string) {
    // Vérifier si l'admin a les droits
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
    });

    if (admin.organizationId !== organizationId || admin.role !== 'admin') {
      throw new ForbiddenException('You do not have permission to update member roles');
    }

    // Vérifier si le membre appartient à l'organisation
    const member = await this.prisma.user.findUnique({
      where: { id: memberId },
    });

    if (member.organizationId !== organizationId) {
      throw new NotFoundException('Member not found in this organization');
    }

    // Mettre à jour le rôle du membre
    return this.prisma.user.update({
      where: { id: memberId },
      data: { role: newRole }
    });
  }

  // Vérifier si l'utilisateur est le seul admin de l'organisation
  private async isOnlyAdmin(organizationId: string, userId: string): Promise<boolean> {
    const adminCount = await this.prisma.user.count({
      where: {
        organizationId,
        role: 'admin'
      }
    });

    if (adminCount <= 1) {
      const isAdmin = await this.prisma.user.findFirst({
        where: {
          id: userId,
          organizationId,
          role: 'admin'
        }
      });
      return !!isAdmin;
    }

    return false;
  }
}