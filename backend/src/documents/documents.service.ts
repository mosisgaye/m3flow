// src/documents/documents.service.ts
import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { ShareDocumentDto } from './dto/share-document.dto';
import { CreateVersionDto } from './dto/create-version.dto';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {
    // Nettoyer les fichiers temporaires au démarrage du service
    this.cleanTempFiles();
  }
  
  // ============= MÉTHODES POUR LES DOSSIERS =============
  
  // Créer un nouveau dossier
  async createFolder(createFolderDto: CreateFolderDto, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }
    
    // Vérifier que le dossier parent existe s'il est spécifié
    if (createFolderDto.parentFolderId) {
      const parentFolder = await this.prisma.folder.findUnique({
        where: { id: createFolderDto.parentFolderId },
      });
      
      if (!parentFolder) {
        throw new NotFoundException("Le dossier parent spécifié n'existe pas");
      }
      
      // Vérifier que le dossier parent appartient à la même organisation
      if (parentFolder.organizationId !== user.organizationId) {
        throw new ForbiddenException("Vous n'avez pas accès à ce dossier parent");
      }
    }
    
    // Créer le dossier
    return this.prisma.folder.create({
      data: {
        name: createFolderDto.name,
        description: createFolderDto.description,
        color: createFolderDto.color,
        icon: createFolderDto.icon,
        parentFolderId: createFolderDto.parentFolderId,
        organizationId: user.organizationId,
        createdBy: userId,
      },
    });
  }
  
  // Récupérer tous les dossiers d'un utilisateur
  async findAllFolders(userId: string, parentFolderId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }
    
    return this.prisma.folder.findMany({
      where: {
        organizationId: user.organizationId,
        parentFolderId: parentFolderId || null,
      },
      include: {
        subFolders: {
          select: {
            id: true,
            name: true,
            icon: true,
            color: true,
          }
        },
        documents: {
          select: {
            id: true,
            title: true,
            mimeType: true,
          }
        },
        creator: {
          select: {
            id: true,
            email: true,
            profile: true,
          }
        }
      },
      orderBy: {
        name: 'asc',
      },
    });
  }
  
  // Récupérer un dossier par ID
  async findOneFolder(id: string, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }
    
    const folder = await this.prisma.folder.findUnique({
      where: { id },
      include: {
        subFolders: true,
        documents: {
          where: {
            isArchived: false,
          },
          orderBy: {
            updatedAt: 'desc',
          },
        },
        creator: {
          select: {
            id: true,
            email: true,
            profile: true,
          }
        },
        parentFolder: true,
      },
    });
    
    if (!folder) {
      throw new NotFoundException('Dossier non trouvé');
    }
    
    // Vérifier que le dossier appartient à la même organisation
    if (folder.organizationId !== user.organizationId) {
      throw new ForbiddenException("Vous n'avez pas accès à ce dossier");
    }
    
    return folder;
  }
  
  // Mettre à jour un dossier
  async updateFolder(id: string, updateFolderDto: UpdateFolderDto, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }
    
    // Vérifier que le dossier existe
    const folder = await this.prisma.folder.findUnique({
      where: { id },
    });
    
    if (!folder) {
      throw new NotFoundException('Dossier non trouvé');
    }
    
    // Vérifier que le dossier appartient à la même organisation
    if (folder.organizationId !== user.organizationId) {
      throw new ForbiddenException("Vous n'avez pas accès à ce dossier");
    }
    
    // Vérifier que le dossier parent existe s'il est spécifié
    if (updateFolderDto.parentFolderId) {
      // Vérifier que le parent n'est pas le dossier lui-même
      if (updateFolderDto.parentFolderId === id) {
        throw new BadRequestException("Un dossier ne peut pas être son propre parent");
      }
      
      const parentFolder = await this.prisma.folder.findUnique({
        where: { id: updateFolderDto.parentFolderId },
      });
      
      if (!parentFolder) {
        throw new NotFoundException("Le dossier parent spécifié n'existe pas");
      }
      
      // Vérifier que le dossier parent appartient à la même organisation
      if (parentFolder.organizationId !== user.organizationId) {
        throw new ForbiddenException("Vous n'avez pas accès à ce dossier parent");
      }
      
      // Vérifier que le parent n'est pas un descendant du dossier
      const isParentADescendant = await this.isDescendant(id, updateFolderDto.parentFolderId);
      if (isParentADescendant) {
        throw new BadRequestException("Un dossier ne peut pas être déplacé dans un de ses sous-dossiers");
      }
    }
    
    // Mettre à jour le dossier
    return this.prisma.folder.update({
      where: { id },
      data: updateFolderDto,
    });
  }
  
  // Vérifier si un dossier est descendant d'un autre
  private async isDescendant(folderId: string, potentialDescendantId: string): Promise<boolean> {
    // Si les IDs sont identiques, c'est un descendant (ou plutôt le même dossier)
    if (folderId === potentialDescendantId) {
      return true;
    }
    
    // Récupérer tous les sous-dossiers directs du dossier potentiellement descendant
    const subFolders = await this.prisma.folder.findMany({
      where: { parentFolderId: potentialDescendantId },
      select: { id: true },
    });
    
    // Pour chaque sous-dossier, vérifier récursivement
    for (const subFolder of subFolders) {
      if (await this.isDescendant(folderId, subFolder.id)) {
        return true;
      }
    }
    
    return false;
  }
  
  // Supprimer un dossier
  async removeFolder(id: string, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }
    
    // Vérifier que le dossier existe
    const folder = await this.prisma.folder.findUnique({
      where: { id },
      include: {
        subFolders: true,
        documents: true,
      },
    });
    
    if (!folder) {
      throw new NotFoundException('Dossier non trouvé');
    }
    
    // Vérifier que le dossier appartient à la même organisation
    if (folder.organizationId !== user.organizationId) {
      throw new ForbiddenException("Vous n'avez pas accès à ce dossier");
    }
    
    // Vérifier que le dossier est vide (pas de sous-dossiers ni de documents)
    if (folder.subFolders.length > 0 || folder.documents.length > 0) {
      throw new BadRequestException("Le dossier n'est pas vide et ne peut pas être supprimé");
    }
    
    // Supprimer le dossier
    return this.prisma.folder.delete({
      where: { id },
    });
  }
  
  // ============= MÉTHODES POUR LES CATÉGORIES =============
  
  // Récupérer toutes les catégories disponibles dans une organisation
  async getAllCategories(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }
    
    // Récupérer les catégories uniques à partir des documents
    const documents = await this.prisma.document.findMany({
      where: {
        organizationId: user.organizationId,
        category: {
          not: null,
        },
      },
      select: {
        category: true,
      },
      distinct: ['category'],
    });
    
    // Transformer la liste de documents en liste simple de catégories
    return documents
      .map(doc => doc.category)
      .filter((category): category is string => category !== null)
      .sort();
  }
  
  // ============= MÉTHODES POUR LES TAGS =============
  
  // Récupérer tous les tags utilisés dans une organisation
  async getAllTags(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }
    
    // Récupérer tous les documents avec des tags (PostgreSQL native arrays)
    const documents = await this.prisma.document.findMany({
      where: {
        organizationId: user.organizationId,
        tags: {
          isEmpty: false,  // Pour PostgreSQL, tableau non vide
        },
      },
      select: {
        tags: true,
      },
    });

    // Extraire tous les tags uniques (tags est maintenant un tableau natif)
    const allTags = new Set<string>();
    documents.forEach(doc => {
      if (doc.tags && Array.isArray(doc.tags)) {
        doc.tags.forEach(tag => allTags.add(tag));
      }
    });

    // Convertir en tableau et trier
    return Array.from(allTags).sort();
  }

  // Création d'un dossier d'uploads si inexistant
  private ensureUploadsDir() {
    const uploadsDir = path.join(process.cwd(), 'uploads');
    const documentsDir = path.join(uploadsDir, 'documents');
    const tempDir = path.join(uploadsDir, 'temp');
    
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir);
    }
    
    if (!fs.existsSync(documentsDir)) {
      fs.mkdirSync(documentsDir);
    }
    
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir);
    }
    
    return documentsDir;
  }
  
  // Nettoyage des fichiers temporaires de plus d'un jour
  private cleanTempFiles() {
    const tempDir = path.join(process.cwd(), 'uploads', 'temp');
    if (!fs.existsSync(tempDir)) return;
    
    const files = fs.readdirSync(tempDir);
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    files.forEach(file => {
      const filePath = path.join(tempDir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isFile() && stats.mtime < oneDayAgo) {
        try {
          fs.unlinkSync(filePath);
        } catch (error) {
          console.error(`Failed to delete temp file ${filePath}:`, error);
        }
      }
    });
  }

  // Récupérer tous les documents d'un utilisateur avec filtrage
  async findAll(userId: string, filters?: {
    category?: string,
    tag?: string,
    isFavorite?: boolean,
    isArchived?: boolean,
    folderId?: string
  }) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }

    // Construire le filtre de base
    const where: any = {
      organizationId: user.organizationId,
    };

    // Ajouter les filtres supplémentaires si fournis
    if (filters) {
      if (filters.category) {
        where.category = filters.category;
      }
      
      if (filters.tag) {
        where.tags = {
          has: filters.tag,
        };
      }
      
      if (filters.isFavorite !== undefined) {
        where.isFavorite = filters.isFavorite;
      }
      
      if (filters.isArchived !== undefined) {
        where.isArchived = filters.isArchived;
      } else {
        // Par défaut, ne pas montrer les documents archivés
        where.isArchived = false;
      }
      
      if (filters.folderId) {
        where.folderId = filters.folderId;
      }
    } else {
      // Par défaut, ne pas montrer les documents archivés
      where.isArchived = false;
    }

    return this.prisma.document.findMany({
      where,
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            profile: true
          }
        }
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  // Récupérer les documents partagés avec un utilisateur
  async findSharedWithMe(userId: string) {
    return this.prisma.document.findMany({
      where: {
        shares: {
          some: {
            sharedWithId: userId,
            isActive: true,
          },
        },
      },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            profile: true,
          },
        },
        // Important : inclure aussi les shares
        shares: true
      },
    });
  }
  // Récupérer les documents partagés par un utilisateur
  async findSharedByMe(userId: string) {
    return this.prisma.document.findMany({
      where: {
        shares: {
          some: {
            sharedById: userId,
            isActive: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  // Récupérer un document par ID
  async findOne(id: string, userId: string, incrementViewCount = false) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            profile: true
          }
        }
      }
    });

    if (!document) {
      throw new NotFoundException('Document non trouvé');
    }

    // Vérifier si l'utilisateur a accès au document
    const hasAccess = await this.checkDocumentAccess(id, userId);
    if (!hasAccess) {
      throw new ForbiddenException("Vous n'avez pas accès à ce document");
    }

    // Incrémenter le compteur de vues et mettre à jour la date de dernière consultation
    if (incrementViewCount) {
      await this.prisma.document.update({
        where: { id },
        data: {
          viewCount: { increment: 1 },
          lastViewedAt: new Date()
        }
      });

      // Si c'est un document partagé, mettre à jour aussi les statistiques du partage
      const share = await this.prisma.documentShare.findFirst({
        where: {
          documentId: id,
          sharedWithId: userId,
          isActive: true
        }
      });

      if (share) {
        await this.prisma.documentShare.update({
          where: { id: share.id },
          data: {
            viewCount: { increment: 1 },
            lastViewedAt: new Date()
          }
        });
      }
    }

    return document;
  }

  // Créer un nouveau document
  async create(createDocumentDto: CreateDocumentDto, userId: string, file?: Express.Multer.File) {
    // Nettoyage des fichiers temporaires à chaque exécution
    this.cleanTempFiles();
    
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (!user || !user.organizationId) {
      throw new BadRequestException("L'utilisateur n'appartient à aucune organisation");
    }

    let storageUrl = null;
    let mimeType = null;
    let size = null;

    // Si un fichier est fourni
    if (file) {
      // Vérification des types MIME autorisés
      const allowedMimeTypes = [
        // Images
        'image/jpeg', 'image/png', 'image/gif', 'image/svg+xml', 'image/webp',
        // Documents
        'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        // Texte
        'text/plain', 'text/html', 'text/csv', 'text/markdown',
        // Archives
        'application/zip', 'application/x-rar-compressed',
        // Audio/Video
        'audio/mpeg', 'audio/wav', 'audio/ogg',
        'video/mp4', 'video/webm', 'video/ogg'
      ];
      
      if (!allowedMimeTypes.includes(file.mimetype)) {
        throw new BadRequestException(`Type de fichier non autorisé: ${file.mimetype}`);
      }
      
      // Vérification de la taille
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        throw new BadRequestException(`Taille du fichier trop importante. Maximum autorisé: 10MB`);
      }
      
      const uploadsDir = this.ensureUploadsDir();
      const filename = `${uuidv4()}${path.extname(file.originalname)}`;
      const filePath = path.join(uploadsDir, filename);
      
      // Écrire le fichier
      fs.writeFileSync(filePath, file.buffer);
      
      storageUrl = `/uploads/documents/${filename}`;
      mimeType = file.mimetype;
      size = file.size;
    }

    // Gérer les tags
    const tags = createDocumentDto.tags || [];
    
    // Créer le document dans la base de données
    return this.prisma.document.create({
      data: {
        title: createDocumentDto.title,
        description: createDocumentDto.description,
        content: !file ? createDocumentDto.content : null,
        storageUrl,
        mimeType,
        size,
        category: createDocumentDto.category,
        tags: tags || [],
        isFavorite: createDocumentDto.isFavorite || false,
        folderId: createDocumentDto.folderId,
        organizationId: user.organizationId,
        createdBy: userId,
        viewCount: 0,
      },
    });
  }

  // Mettre à jour un document
  async update(id: string, updateDocumentDto: UpdateDocumentDto, userId: string) {
    // Vérifier si le document existe
    const document = await this.prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      throw new NotFoundException('Document non trouvé');
    }

    // Vérifier si l'utilisateur est le créateur ou a des droits d'édition
    const canEdit = await this.checkDocumentEditRights(id, userId);
    if (!canEdit) {
      throw new ForbiddenException("Vous n'avez pas le droit de modifier ce document");
    }

    // Préparer les données pour la mise à jour
    const updateData: any = { ...updateDocumentDto };
    
    // Gérer les tags correctement s'ils sont fournis
    if (updateDocumentDto.tags !== undefined) {
      updateData.tags = updateDocumentDto.tags;
    }
    
    // Mettre à jour uniquement les champs fournis
    return this.prisma.document.update({
      where: { id },
      data: updateData,
    });
  }

  // Supprimer ou archiver un document
  async remove(id: string, userId: string, permanent = false) {
    // Vérifier si le document existe
    const document = await this.prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      throw new NotFoundException('Document non trouvé');
    }

    // Seul le créateur peut supprimer/archiver le document
    if (document.createdBy !== userId) {
      throw new ForbiddenException("Vous n'avez pas le droit de supprimer ce document");
    }

    if (permanent) {
      // Supprimer le fichier si présent
      if (document.storageUrl) {
        const filePath = path.join(process.cwd(), document.storageUrl.replace(/^\//, ''));
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      // Supprimer le document de la base de données
      return this.prisma.document.delete({
        where: { id },
      });
    } else {
      // Archiver le document au lieu de le supprimer
      return this.prisma.document.update({
        where: { id },
        data: {
          isArchived: true,
        },
      });
    }
  }

  // Créer une nouvelle version d'un document
  // Remplacez par cette définition qui correspond à l'appel du contrôleur
async createVersion(
  id: string,
  createVersionDto: CreateVersionDto,
  userId: string,
  file?: Express.Multer.File
) {
  // Nettoyage des fichiers temporaires à chaque exécution
  this.cleanTempFiles();
  
  // Chercher le document avec ses versions
  const document = await this.prisma.document.findUnique({
    where: { id },
    include: { versions: true },
  });

  if (!document) {
    throw new NotFoundException('Document non trouvé');
  }

  // Vérifier que l'utilisateur est le créateur du document ou a droit d'édition
  const canEdit = await this.checkDocumentEditRights(id, userId);
  if (!canEdit) {
    throw new ForbiddenException("Vous n'avez pas le droit de créer des versions pour ce document");
  }

  // Calculer le numéro de version suivant
  const nextVersion = document.versions.length > 0 
    ? Math.max(...document.versions.map(v => v.version)) + 1 
    : 1;

  // Déterminer le contenu et l'URL de stockage
  let storageUrl = document.storageUrl;
  let documentContent = null;
  let fileMimeType = null;
  let fileSize = null;

  if (file) {
    // Si un fichier est fourni, le sauvegarder et mettre à jour l'URL de stockage
    const uploadsDir = this.ensureUploadsDir();
    const filename = `${uuidv4()}${path.extname(file.originalname)}`;
    const filePath = path.join(uploadsDir, filename);
    
    // Écrire le fichier
    fs.writeFileSync(filePath, file.buffer);
    
    storageUrl = `/uploads/documents/${filename}`;
    fileMimeType = file.mimetype;
    fileSize = file.size;
  } else if (createVersionDto.content) {
    // Si le contenu est fourni dans le DTO
    documentContent = createVersionDto.content;
  }

  // Créer une nouvelle version
  const newVersion = await this.prisma.documentVersion.create({
    data: {
      documentId: id,
      version: nextVersion,
      content: documentContent,
      storageUrl,
      createdBy: userId,
    },
  });
  
  // Mettre à jour le document principal si nécessaire
  if (file || createVersionDto.content) {
    await this.prisma.document.update({
      where: { id },
      data: {
        content: documentContent,
        storageUrl,
        mimeType: fileMimeType,
        size: fileSize,
        updatedAt: new Date(),
      },
    });
  }

  return newVersion;
}
  // Récupérer les versions d'un document
  async findVersions(id: string, userId: string) {
    // Vérifier si le document existe
    const document = await this.prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      throw new NotFoundException('Document non trouvé');
    }

    // Vérifier si l'utilisateur a accès au document
    const hasAccess = await this.checkDocumentAccess(id, userId);
    if (!hasAccess) {
      throw new ForbiddenException("Vous n'avez pas accès à ce document");
    }

    return this.prisma.documentVersion.findMany({
      where: { documentId: id },
      orderBy: { version: 'desc' },
    });
  }

  // Récupérer une version spécifique
  async findVersion(documentId: string, versionId: string, userId: string) {
    // Vérifier si l'utilisateur a accès au document
    const hasAccess = await this.checkDocumentAccess(documentId, userId);
    if (!hasAccess) {
      throw new ForbiddenException("Vous n'avez pas accès à ce document");
    }

    const version = await this.prisma.documentVersion.findFirst({
      where: {
        id: versionId,
        documentId,
      },
    });

    if (!version) {
      throw new NotFoundException('Version non trouvée');
    }

    return version;
  }

  // Partager un document
  async shareDocument(documentId: string, shareDto: ShareDocumentDto, userId: string) {
    // Vérifier si le document existe
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document non trouvé');
    }

    // Vérifier si l'utilisateur est le créateur du document
    if (document.createdBy !== userId) {
      throw new ForbiddenException("Vous n'avez pas le droit de partager ce document");
    }

    // Vérifier que l'email ou l'userId est fourni, mais pas les deux
    if ((!shareDto.email && !shareDto.userId) || (shareDto.email && shareDto.userId)) {
      throw new BadRequestException('Vous devez fournir soit un email, soit un ID utilisateur');
    }

    // Si un userId est fourni, vérifie que l'utilisateur existe
    if (shareDto.userId) {
      const targetUser = await this.prisma.user.findUnique({
        where: { id: shareDto.userId },
      });

      if (!targetUser) {
        throw new NotFoundException("L'utilisateur cible n'existe pas");
      }
    }

    // Générer un token d'accès pour les partages par email
    const accessToken = shareDto.email ? uuidv4() : null;

    // Vérifier si un partage existe déjà pour cet utilisateur/email
    const existingShare = await this.prisma.documentShare.findFirst({
      where: {
        documentId,
        OR: [
          { sharedWithId: shareDto.userId },
          { sharedEmail: shareDto.email },
        ],
      },
    });

    if (existingShare) {
      // Mettre à jour le partage existant
      return this.prisma.documentShare.update({
        where: { id: existingShare.id },
        data: {
          permission: shareDto.permission,
          expiresAt: shareDto.expiresAt,
          isActive: true,
          accessToken,
        },
      });
    }

    // Créer un nouveau partage
    return this.prisma.documentShare.create({
      data: {
        documentId,
        sharedById: userId,
        sharedWithId: shareDto.userId,
        sharedEmail: shareDto.email,
        permission: shareDto.permission,
        accessToken,
        expiresAt: shareDto.expiresAt,
        isActive: true,
      },
    });
  }

  // Récupérer les partages d'un document
  async findShares(documentId: string, userId: string) {
    // Vérifier si le document existe
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document non trouvé');
    }

    // Vérifier si l'utilisateur est le créateur du document
    if (document.createdBy !== userId) {
      throw new ForbiddenException("Vous n'avez pas le droit de voir les partages de ce document");
    }

    return this.prisma.documentShare.findMany({
      where: { documentId },
      include: {
        sharedWith: {
          select: {
            email: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });
  }

  // Mettre à jour un partage
  async updateShare(documentId: string, shareId: string, data: { permission?: string; isActive?: boolean }, userId: string) {
    // Vérifier si le document existe
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document non trouvé');
    }

    // Vérifier si l'utilisateur est le créateur du document
    if (document.createdBy !== userId) {
      throw new ForbiddenException("Vous n'avez pas le droit de modifier les partages de ce document");
    }

    // Vérifier si le partage existe
    const share = await this.prisma.documentShare.findUnique({
      where: { id: shareId },
    });

    if (!share || share.documentId !== documentId) {
      throw new NotFoundException('Partage non trouvé');
    }

    // Mettre à jour le partage
    return this.prisma.documentShare.update({
      where: { id: shareId },
      data,
    });
  }

  // Supprimer un partage
  async removeShare(documentId: string, shareId: string, userId: string) {
    // Vérifier si le document existe
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document non trouvé');
    }

    // Vérifier si l'utilisateur est le créateur du document
    if (document.createdBy !== userId) {
      throw new ForbiddenException("Vous n'avez pas le droit de supprimer les partages de ce document");
    }

    // Vérifier si le partage existe
    const share = await this.prisma.documentShare.findUnique({
      where: { id: shareId },
    });

    if (!share || share.documentId !== documentId) {
      throw new NotFoundException('Partage non trouvé');
    }

    // Supprimer le partage
    return this.prisma.documentShare.delete({
      where: { id: shareId },
    });
  }

  // Vérifie si un utilisateur a accès à un document
  private async checkDocumentAccess(documentId: string, userId: string): Promise<boolean> {
    // Récupérer le document avec son organisation
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
      select: { 
        organizationId: true,
        createdBy: true,
      },
    });

    if (!document) {
      return false;
    }

    // Vérifier si l'utilisateur est le créateur
    if (document.createdBy === userId) {
      return true;
    }

    // Vérifier si l'utilisateur appartient à l'organisation
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true },
    });

    if (user?.organizationId === document.organizationId) {
      return true;
    }

    // Vérifier si le document est partagé avec l'utilisateur
    const share = await this.prisma.documentShare.findFirst({
      where: {
        documentId,
        sharedWithId: userId,
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } },
        ],
      },
    });

    return !!share;
  }

  // Vérifie si un utilisateur a le droit de modifier un document
  private async checkDocumentEditRights(documentId: string, userId: string): Promise<boolean> {
    // Récupérer le document
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      return false;
    }

    // Le créateur a toujours le droit de modifier
    if (document.createdBy === userId) {
      return true;
    }

    // Vérifier si l'utilisateur a des droits d'édition via un partage
    const share = await this.prisma.documentShare.findFirst({
      where: {
        documentId,
        sharedWithId: userId,
        permission: 'edit',
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } },
        ],
      },
    });

    return !!share;
  }
}