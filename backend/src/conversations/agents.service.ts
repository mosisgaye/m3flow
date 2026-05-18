import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateAgentDto, AgentStatus } from './dto/create-agent.dto';
import { UpdateAgentDto } from './dto/update-agent.dto';

@Injectable()
export class AgentsService {
  constructor(private prisma: PrismaService) {}

  async create(createAgentDto: CreateAgentDto) {
    const {
      workspaceId,
      name,
      description,
      agentType,
      model,
      iconName,
      prompts,
      promptTemplates,
      languages,
      knowledgeBaseIds,
      status = AgentStatus.ACTIVE,
      modelConfig, 
      voiceConfig, 
      persona, 
      visibility,
      avatarUrl,
      webhookUrls
    } = createAgentDto;
    
    // Check if workspace exists
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId }
    });
    
    if (!workspace) {
      throw new NotFoundException(`Workspace with ID ${workspaceId} not found`);
    }

    // Start a transaction to create the agent and related data
    return this.prisma.$transaction(async (tx) => {
      // Create the agent
      const agent = await tx.chatAgent.create({
        data: {
          workspaceId,
          name,
          description,
          agentType,
          isActive: status === AgentStatus.ACTIVE,
          avatarUrl,
          modelConfig: modelConfig ? {
            ...JSON.parse(JSON.stringify(modelConfig || {})),
            model: model || (modelConfig?.model || 'gpt-4o'),
          } : { model: 'gpt-4o' },
          voiceConfig,
          persona,
          visibility: visibility || 'WORKSPACE',
        }
      });

      // Process prompt templates if provided
      if (prompts) {
        // Update the agent with prompts as a JSON field
        const currentConfig = agent.modelConfig ? JSON.parse(JSON.stringify(agent.modelConfig)) : {};
        await tx.chatAgent.update({
          where: { id: agent.id },
          data: {
            modelConfig: {
              ...currentConfig,
              prompts
            }
          }
        });
      }

      // Connect knowledge sources if provided
      if (knowledgeBaseIds && knowledgeBaseIds.length > 0) {
        await Promise.all(
          knowledgeBaseIds.map((sourceId, index) => 
            tx.agentKnowledgeSource.create({
              data: {
                agentId: agent.id,
                knowledgeSourceId: sourceId,
                priority: knowledgeBaseIds.length - index // Higher priority for earlier entries
              }
            })
          )
        );
      }

      // Store webhooks if provided
      if (webhookUrls && webhookUrls.length > 0) {
        const webhookConfig = agent.modelConfig ? JSON.parse(JSON.stringify(agent.modelConfig)) : {};
        await tx.chatAgent.update({
          where: { id: agent.id },
          data: {
            modelConfig: {
              ...webhookConfig,
              webhooks: webhookUrls
            }
          }
        });
      }

      // Return the complete agent with associations
      return this.findOne(agent.id);
    });
  }

  async findAll(workspaceId: string, filters: any = {}) {
    const { agentType, isActive, visibility, search, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;
    
    // Check if workspace exists
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId }
    });
    
    if (!workspace) {
      throw new NotFoundException(`Workspace with ID ${workspaceId} not found`);
    }
    
    const where = {
      workspaceId,
      ...(agentType && { agentType }),
      ...(isActive !== undefined && { isActive: isActive === 'true' }),
      ...(visibility && { visibility }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } }
        ]
      })
    };

    const [data, total] = await Promise.all([
      this.prisma.chatAgent.findMany({
        where,
        skip,
        take: +limit,
        orderBy: {
          updatedAt: 'desc'
        },
        include: {
          knowledgeSources: {
            include: {
              knowledgeSource: {
                select: {
                  id: true,
                  name: true,
                  sourceType: true
                }
              }
            },
            orderBy: {
              priority: 'desc'
            }
          },
          conversations: {
            select: {
              id: true,
              status: true
            },
            take: 5,
            orderBy: {
              startedAt: 'desc'
            }
          }
        }
      }),
      this.prisma.chatAgent.count({ where })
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
    const agent = await this.prisma.chatAgent.findUnique({
      where: { id },
      include: {
        knowledgeSources: {
          include: {
            knowledgeSource: true
          },
          orderBy: {
            priority: 'desc'
          }
        },
        workspace: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        },
        conversations: {
          select: {
            id: true,
            title: true,
            status: true,
            startedAt: true,
            endedAt: true
          },
          take: 10,
          orderBy: {
            startedAt: 'desc'
          }
        }
      }
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    return agent;
  }

  async update(id: string, updateAgentDto: UpdateAgentDto) {
    // Check if agent exists
    const agent = await this.prisma.chatAgent.findUnique({
      where: { id },
      include: {
        knowledgeSources: true
      }
    });
    
    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }

    const {
      name,
      description,
      agentType,
      status,
      model,
      iconName,
      prompts,
      promptTemplates,
      languages,
      knowledgeBaseIds,
      modelConfig, 
      voiceConfig, 
      persona, 
      visibility,
      avatarUrl,
      webhookUrls
    } = updateAgentDto;
    
    return this.prisma.$transaction(async (tx) => {
      // Update basic agent data
      const updatedAgent = await tx.chatAgent.update({
        where: { id },
        data: {
          ...(name !== undefined && { name }),
          ...(description !== undefined && { description }),
          ...(agentType !== undefined && { agentType }),
          ...(status !== undefined && { isActive: status === AgentStatus.ACTIVE }),
          ...(avatarUrl !== undefined && { avatarUrl }),
          ...(persona !== undefined && { persona }),
          ...(visibility !== undefined && { visibility }),
          ...(modelConfig && { modelConfig: {
            ...(agent.modelConfig ? JSON.parse(JSON.stringify(agent.modelConfig)) : {}),
            ...(modelConfig ? JSON.parse(JSON.stringify(modelConfig)) : {}),
            ...(model && { model })
          }}),
          ...(voiceConfig && { voiceConfig }),
        }
      });

      // Update prompts if provided
      if (prompts) {
        const updatedConfig = updatedAgent.modelConfig ? JSON.parse(JSON.stringify(updatedAgent.modelConfig)) : {};
        await tx.chatAgent.update({
          where: { id },
          data: {
            modelConfig: {
              ...updatedConfig,
              prompts
            }
          }
        });
      }

      // Update knowledge sources if provided
      if (knowledgeBaseIds) {
        // Remove existing associations
        await tx.agentKnowledgeSource.deleteMany({
          where: { agentId: id }
        });

        // Create new associations
        if (knowledgeBaseIds.length > 0) {
          await Promise.all(
            knowledgeBaseIds.map((sourceId, index) => 
              tx.agentKnowledgeSource.create({
                data: {
                  agentId: id,
                  knowledgeSourceId: sourceId,
                  priority: knowledgeBaseIds.length - index
                }
              })
            )
          );
        }
      }

      // Update webhooks if provided
      if (webhookUrls) {
        const currentConfig = updatedAgent.modelConfig ? JSON.parse(JSON.stringify(updatedAgent.modelConfig)) : {};
        await tx.chatAgent.update({
          where: { id },
          data: {
            modelConfig: {
              ...currentConfig,
              webhooks: webhookUrls
            }
          }
        });
      }

      // Return updated agent with associations
      return this.findOne(id);
    });
  }

  async remove(id: string) {
    // Check if agent exists
    const agent = await this.prisma.chatAgent.findUnique({
      where: { id },
      include: {
        conversations: {
          where: {
            status: 'ACTIVE'
          }
        }
      }
    });
    
    if (!agent) {
      throw new NotFoundException(`Agent with ID ${id} not found`);
    }
    
    // Check for active conversations
    if (agent.conversations.length > 0) {
      throw new ConflictException(
        `Cannot delete agent with ${agent.conversations.length} active conversations`
      );
    }
    
    return this.prisma.chatAgent.delete({
      where: { id }
    });
  }
  
  async addKnowledgeSource(agentId: string, knowledgeSourceId: string, priority: number = 0) {
    // Check if agent exists
    const agent = await this.prisma.chatAgent.findUnique({
      where: { id: agentId }
    });
    
    if (!agent) {
      throw new NotFoundException(`Agent with ID ${agentId} not found`);
    }
    
    // Check if knowledge source exists
    const knowledgeSource = await this.prisma.chatKnowledgeSource.findUnique({
      where: { id: knowledgeSourceId }
    });
    
    if (!knowledgeSource) {
      throw new NotFoundException(`Knowledge source with ID ${knowledgeSourceId} not found`);
    }
    
    // Check if the association already exists
    const existing = await this.prisma.agentKnowledgeSource.findFirst({
      where: {
        agentId,
        knowledgeSourceId
      }
    });
    
    if (existing) {
      // Update priority if exists
      return this.prisma.agentKnowledgeSource.update({
        where: { id: existing.id },
        data: { priority },
        include: {
          knowledgeSource: true
        }
      });
    }
    
    // Create new association
    return this.prisma.agentKnowledgeSource.create({
      data: {
        agentId,
        knowledgeSourceId,
        priority
      },
      include: {
        knowledgeSource: true
      }
    });
  }
  
  async removeKnowledgeSource(agentId: string, knowledgeSourceId: string) {
    // Check if agent exists
    const agent = await this.prisma.chatAgent.findUnique({
      where: { id: agentId }
    });
    
    if (!agent) {
      throw new NotFoundException(`Agent with ID ${agentId} not found`);
    }
    
    return this.prisma.agentKnowledgeSource.deleteMany({
      where: {
        agentId,
        knowledgeSourceId
      }
    });
  }
  
  async getAgentStats(workspaceId: string) {
    // Check if workspace exists
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId }
    });
    
    if (!workspace) {
      throw new NotFoundException(`Workspace with ID ${workspaceId} not found`);
    }
    
    const [totalAgents, aiAgents, humanAgents, hybridAgents, activeAgents, 
           totalConversations, activeConversations] = await Promise.all([
      this.prisma.chatAgent.count({
        where: { workspaceId }
      }),
      this.prisma.chatAgent.count({
        where: { 
          workspaceId,
          agentType: 'AI'
        }
      }),
      this.prisma.chatAgent.count({
        where: { 
          workspaceId,
          agentType: 'HUMAN'
        }
      }),
      this.prisma.chatAgent.count({
        where: { 
          workspaceId,
          agentType: 'HYBRID'
        }
      }),
      this.prisma.chatAgent.count({
        where: { 
          workspaceId,
          isActive: true
        }
      }),
      this.prisma.chatConversation.count({
        where: {
          workspaceId
        }
      }),
      this.prisma.chatConversation.count({
        where: {
          workspaceId,
          status: 'ACTIVE'
        }
      })
    ]);
    
    return {
      total: totalAgents,
      ai: aiAgents,
      human: humanAgents,
      hybrid: hybridAgents,
      active: activeAgents,
      inactive: totalAgents - activeAgents,
      totalConversations,
      activeConversations
    };
  }
}