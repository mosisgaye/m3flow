import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateWorkflowDto, UpdateWorkflowDto, TriggerType } from './dto';

@Injectable()
export class WorkflowsService {
  constructor(private prisma: PrismaService) {}

  async create(createWorkflowDto: CreateWorkflowDto, userId: string) {
    // Vérifier que l'utilisateur appartient à une organisation
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }

    // Créer le workflow avec les étapes et déclencheurs dans une transaction
    return this.prisma.$transaction(async (prisma) => {
      // Créer le workflow
      const workflow = await prisma.workflow.create({
        data: {
          name: createWorkflowDto.name,
          description: createWorkflowDto.description,
          isActive: createWorkflowDto.isActive ?? true,
          organizationId: user.organizationId,
          createdBy: userId,
        },
      });

      // Créer les étapes de workflow
      if (createWorkflowDto.steps && createWorkflowDto.steps.length > 0) {
        await Promise.all(
          createWorkflowDto.steps.map((step) =>
            prisma.workflowStep.create({
              data: {
                workflowId: workflow.id,
                name: step.name,
                stepOrder: step.stepOrder,
                actionType: step.actionType,
                actionConfig: step.actionConfig,
                conditionType: step.conditionType,
                conditionConfig: step.conditionConfig,
              },
            }),
          ),
        );
      }

      // Créer les déclencheurs de workflow
      if (createWorkflowDto.triggers && createWorkflowDto.triggers.length > 0) {
        await Promise.all(
          createWorkflowDto.triggers.map((trigger) =>
            prisma.workflowTrigger.create({
              data: {
                workflowId: workflow.id,
                triggerType: trigger.triggerType,
                triggerConfig: trigger.triggerConfig,
                isActive: trigger.isActive ?? true,
                organizationId: user.organizationId,
                documentId: trigger.triggerType === TriggerType.DOCUMENT ? trigger.documentId : undefined,
              },
            }),
          ),
        );
      }

      // Retourner le workflow complet avec étapes et déclencheurs
      return this.findOne(workflow.id, userId);
    });
  }

  async findAll(userId: string) {
    try {
      console.log('Workflows findAll called with userId:', userId);
      
      // Vérifier que l'utilisateur appartient à une organisation
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { organizationId: true },
      });

      console.log('User found:', user);

      if (!user || !user.organizationId) {
        console.log('User does not belong to an organization');
        throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
      }

      // Récupérer tous les workflows de l'organisation
      const workflows = await this.prisma.workflow.findMany({
        where: { organizationId: user.organizationId },
        include: {
          steps: { orderBy: { stepOrder: 'asc' } },
          triggers: true,
          creator: {
            select: {
              id: true,
              email: true,
              profile: true,
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      });

      console.log(`Found ${workflows.length} workflows for organization ${user.organizationId}`);
      return workflows;
    } catch (error) {
      console.error('Error in workflows.findAll:', error);
      throw error;
    }
  }

  async findOne(id: string, userId: string) {
    // Vérifier que l'utilisateur appartient à une organisation
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }

    // Récupérer le workflow avec ses étapes et déclencheurs
    const workflow = await this.prisma.workflow.findUnique({
      where: { id },
      include: {
        steps: { orderBy: { stepOrder: 'asc' } },
        triggers: true,
        creator: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
        runs: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            steps: true,
          },
        },
      },
    });

    if (!workflow) {
      throw new NotFoundException('Workflow non trouvé');
    }

    // Vérifier que le workflow appartient à l'organisation de l'utilisateur
    if (workflow.organizationId !== user.organizationId) {
      throw new ForbiddenException("Vous n'avez pas accès à ce workflow");
    }

    return workflow;
  }

  async update(id: string, updateWorkflowDto: UpdateWorkflowDto, userId: string) {
    // Vérifier que l'utilisateur appartient à une organisation
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }

    // Vérifier que le workflow existe
    const workflow = await this.prisma.workflow.findUnique({
      where: { id },
    });

    if (!workflow) {
      throw new NotFoundException('Workflow non trouvé');
    }

    // Vérifier que le workflow appartient à l'organisation de l'utilisateur
    if (workflow.organizationId !== user.organizationId) {
      throw new ForbiddenException("Vous n'avez pas accès à ce workflow");
    }

    // Mettre à jour le workflow, les étapes et les déclencheurs dans une transaction
    return this.prisma.$transaction(async (prisma) => {
      // Mettre à jour le workflow
      const updatedWorkflow = await prisma.workflow.update({
        where: { id },
        data: {
          name: updateWorkflowDto.name,
          description: updateWorkflowDto.description,
          isActive: updateWorkflowDto.isActive,
        },
      });

      // Mettre à jour les étapes du workflow si elles sont fournies
      if (updateWorkflowDto.steps) {
        // Supprimer toutes les étapes existantes
        await prisma.workflowStep.deleteMany({
          where: { workflowId: id },
        });

        // Créer les nouvelles étapes
        await Promise.all(
          updateWorkflowDto.steps.map((step) =>
            prisma.workflowStep.create({
              data: {
                workflowId: id,
                name: step.name,
                stepOrder: step.stepOrder,
                actionType: step.actionType,
                actionConfig: step.actionConfig,
                conditionType: step.conditionType,
                conditionConfig: step.conditionConfig,
              },
            }),
          ),
        );
      }

      // Mettre à jour les déclencheurs du workflow si ils sont fournis
      if (updateWorkflowDto.triggers) {
        // Supprimer tous les déclencheurs existants
        await prisma.workflowTrigger.deleteMany({
          where: { workflowId: id },
        });

        // Créer les nouveaux déclencheurs
        await Promise.all(
          updateWorkflowDto.triggers.map((trigger) =>
            prisma.workflowTrigger.create({
              data: {
                workflowId: id,
                triggerType: trigger.triggerType,
                triggerConfig: trigger.triggerConfig,
                isActive: trigger.isActive ?? true,
                organizationId: user.organizationId,
                documentId: trigger.triggerType === TriggerType.DOCUMENT ? trigger.documentId : undefined,
              },
            }),
          ),
        );
      }

      // Retourner le workflow mis à jour avec ses étapes et déclencheurs
      return this.findOne(id, userId);
    });
  }

  async remove(id: string, userId: string) {
    // Vérifier que l'utilisateur appartient à une organisation
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }

    // Vérifier que le workflow existe
    const workflow = await this.prisma.workflow.findUnique({
      where: { id },
    });

    if (!workflow) {
      throw new NotFoundException('Workflow non trouvé');
    }

    // Vérifier que le workflow appartient à l'organisation de l'utilisateur
    if (workflow.organizationId !== user.organizationId) {
      throw new ForbiddenException("Vous n'avez pas accès à ce workflow");
    }

    // Supprimer le workflow (les étapes et déclencheurs seront supprimés en cascade)
    return this.prisma.workflow.delete({
      where: { id },
    });
  }

  async findRuns(workflowId: string, userId: string) {
    // Vérifier que l'utilisateur appartient à une organisation
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }

    // Vérifier que le workflow existe et appartient à l'organisation
    const workflow = await this.prisma.workflow.findUnique({
      where: { id: workflowId },
      select: { organizationId: true },
    });

    if (!workflow || workflow.organizationId !== user.organizationId) {
      throw new ForbiddenException("Vous n'avez pas accès à ce workflow");
    }

    // Récupérer l'historique des exécutions pour ce workflow
    return this.prisma.workflowRun.findMany({
      where: { workflowId },
      include: {
        steps: {
          include: {
            workflowStep: true,
          },
        },
        creator: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async toggleWorkflowStatus(id: string, isActive: boolean, userId: string) {
    // Vérifier que l'utilisateur appartient à une organisation
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }

    // Vérifier que le workflow existe
    const workflow = await this.prisma.workflow.findUnique({
      where: { id },
      select: { id: true, organizationId: true },
    });

    if (!workflow) {
      throw new NotFoundException('Workflow non trouvé');
    }

    // Vérifier que le workflow appartient à l'organisation de l'utilisateur
    if (workflow.organizationId !== user.organizationId) {
      throw new ForbiddenException("Vous n'avez pas accès à ce workflow");
    }

    // Mettre à jour le statut du workflow
    return this.prisma.workflow.update({
      where: { id },
      data: { isActive },
    });
  }
}