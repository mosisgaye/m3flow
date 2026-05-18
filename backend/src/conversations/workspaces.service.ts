import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

interface CreateWorkspaceDto {
  name: string;
  description?: string;
  ownerId: string;
  logoUrl?: string;
  settings?: any;
}

interface UpdateWorkspaceDto {
  name?: string;
  description?: string;
  logoUrl?: string;
  settings?: any;
}

interface AddMemberDto {
  userId: string;
  role?: 'ADMIN' | 'MEMBER' | 'GUEST';
}

@Injectable()
export class WorkspacesService {
  constructor(private prisma: PrismaService) {}

  async create(createWorkspaceDto: CreateWorkspaceDto) {
    const { name, description, ownerId, logoUrl, settings } = createWorkspaceDto;
    
    // Create a slug from the name
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    // Generate a unique slug
    const existingCount = await this.prisma.workspace.count({
      where: {
        slug: {
          startsWith: slug
        }
      }
    });
    
    const finalSlug = existingCount > 0 ? `${slug}-${existingCount + 1}` : slug;
    
    // Create the workspace
    const workspace = await this.prisma.workspace.create({
      data: {
        name,
        description,
        slug: finalSlug,
        ownerId,
        logoUrl,
        settings
      }
    });
    
    // Add the owner as a member with ADMIN role
    await this.prisma.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId: ownerId,
        role: 'ADMIN',
        joinedAt: new Date()
      }
    });
    
    return workspace;
  }

  async findAll(userId: string, filters: any = {}) {
    const { page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;
    
    // Get workspaces where the user is a member or owner
    const where = {
      OR: [
        { ownerId: userId },
        { members: { some: { userId } } }
      ]
    };
    
    const [data, total] = await Promise.all([
      this.prisma.workspace.findMany({
        where,
        skip,
        take: +limit,
        orderBy: {
          createdAt: 'desc'
        },
        include: {
          owner: {
            select: {
              id: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  avatarUrl: true
                }
              }
            }
          },
          _count: {
            select: {
              members: true,
              agents: true,
              conversations: true
            }
          }
        }
      }),
      this.prisma.workspace.count({ where })
    ]);
    
    return {
      data,
      meta: {
        total,
        page: +page,
        limit: +limit,
        totalPages: Math.ceil(total / +limit)
      }
    };
  }

  async findOne(id: string) {
    return this.prisma.workspace.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                avatarUrl: true
              }
            }
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: {
                  select: {
                    firstName: true,
                    lastName: true,
                    avatarUrl: true
                  }
                }
              }
            }
          }
        },
        _count: {
          select: {
            agents: true,
            conversations: true,
            knowledgeSources: true
          }
        }
      }
    });
  }

  async findBySlug(slug: string) {
    return this.prisma.workspace.findUnique({
      where: { slug },
      include: {
        owner: {
          select: {
            id: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                avatarUrl: true
              }
            }
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                profile: {
                  select: {
                    firstName: true,
                    lastName: true,
                    avatarUrl: true
                  }
                }
              }
            }
          }
        },
        _count: {
          select: {
            agents: true,
            conversations: true,
            knowledgeSources: true
          }
        }
      }
    });
  }

  async update(id: string, updateWorkspaceDto: UpdateWorkspaceDto) {
    const { name, description, logoUrl, settings } = updateWorkspaceDto;
    
    const data: any = {};
    if (name !== undefined) data.name = name;
    if (description !== undefined) data.description = description;
    if (logoUrl !== undefined) data.logoUrl = logoUrl;
    if (settings !== undefined) data.settings = settings;
    
    return this.prisma.workspace.update({
      where: { id },
      data
    });
  }

  async remove(id: string) {
    return this.prisma.workspace.delete({
      where: { id }
    });
  }
  
  async getMembers(workspaceId: string) {
    return this.prisma.workspaceMember.findMany({
      where: { workspaceId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                avatarUrl: true
              }
            }
          }
        }
      }
    });
  }
  
  async addMember(workspaceId: string, addMemberDto: AddMemberDto) {
    const { userId, role = 'MEMBER' } = addMemberDto;
    
    // Check if already a member
    const existingMember = await this.prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId
      }
    });
    
    if (existingMember) {
      return this.prisma.workspaceMember.update({
        where: { id: existingMember.id },
        data: { role },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  avatarUrl: true
                }
              }
            }
          }
        }
      });
    }
    
    return this.prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId,
        role,
        joinedAt: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                avatarUrl: true
              }
            }
          }
        }
      }
    });
  }
  
  async removeMember(workspaceId: string, userId: string) {
    // Cannot remove the owner
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId }
    });
    
    if (workspace.ownerId === userId) {
      throw new Error('Cannot remove the workspace owner');
    }
    
    return this.prisma.workspaceMember.deleteMany({
      where: {
        workspaceId,
        userId
      }
    });
  }
  
  async getWorkspaceStats(workspaceId: string) {
    const [
      memberCount, 
      agentCount, 
      conversationCount, 
      knowledgeSourceCount, 
      messageCount
    ] = await Promise.all([
      this.prisma.workspaceMember.count({
        where: { workspaceId }
      }),
      this.prisma.chatAgent.count({
        where: { workspaceId }
      }),
      this.prisma.chatConversation.count({
        where: { workspaceId }
      }),
      this.prisma.chatKnowledgeSource.count({
        where: { workspaceId }
      }),
      this.prisma.conversationMessage.count({
        where: {
          conversation: {
            workspaceId
          }
        }
      })
    ]);
    
    return {
      memberCount,
      agentCount,
      conversationCount,
      knowledgeSourceCount,
      messageCount
    };
  }
}