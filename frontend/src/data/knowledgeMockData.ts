
import { KnowledgeDocument, VectorMetrics, RAGMetrics, KnowledgeOverview, SystemHealthStatus } from '@/types/knowledge';

export const mockKnowledgeOverview: KnowledgeOverview = {
  totalDocuments: { value: 45, trend: 8 },
  chunksVectorized: { value: 1247, avgSize: '2.5KB' },
  queriesProcessed: { value: 3459, performance: '1.2ms' },
  avgAccuracy: { value: 92.5, improvement: 2.3 },
  processing: { value: 3, queue: 1 },
  lastSync: { time: '20:45', status: 'auto' }
};

export const mockSystemHealth: SystemHealthStatus = {
  status: 'optimal',
  latency: '1.2ms',
  systemOnline: true
};

export const mockDocuments: KnowledgeDocument[] = [
  {
    id: 1,
    name: 'Guide facturation 2024',
    extension: 'pdf',
    size: '2.4 MB',
    uploadDate: '2024-03-15 14:30',
    status: 'processed',
    chunksGenerated: 45,
    vectorized: true,
    category: 'billing',
    tags: ['FAQ', 'Procédures', 'Facturation'],
    language: 'fr',
    author: 'Sophie Martin',
    version: 'v2.1',
    usageCount: 127,
    accuracyScore: 95,
    lastUsed: '2024-03-20 09:15',
    feedbackPositive: 23,
    feedbackNegative: 2
  },
  {
    id: 2,
    name: 'API Documentation v2.0',
    extension: 'md',
    size: '890 KB',
    uploadDate: '2024-03-18 11:20',
    status: 'processed',
    chunksGenerated: 67,
    vectorized: true,
    category: 'technical',
    tags: ['API', 'Documentation', 'Développeurs'],
    language: 'en',
    author: 'Tech Team',
    version: 'v2.0',
    usageCount: 89,
    accuracyScore: 88,
    lastUsed: '2024-03-20 16:42',
    feedbackPositive: 18,
    feedbackNegative: 3
  },
  {
    id: 3,
    name: 'Procédures Support Client',
    extension: 'docx',
    size: '1.2 MB',
    uploadDate: '2024-03-19 16:45',
    status: 'processing',
    chunksGenerated: 0,
    vectorized: false,
    category: 'support',
    tags: ['Support', 'Client', 'Procédures'],
    language: 'fr',
    usageCount: 0,
    accuracyScore: 0,
    lastUsed: '',
    feedbackPositive: 0,
    feedbackNegative: 0
  },
  {
    id: 4,
    name: 'Formation Nouveaux Agents',
    extension: 'pdf',
    size: '3.1 MB',
    uploadDate: '2024-03-17 09:30',
    status: 'processed',
    chunksGenerated: 78,
    vectorized: true,
    category: 'training',
    tags: ['Formation', 'Agents', 'Onboarding'],
    language: 'fr',
    author: 'RH Team',
    version: 'v1.3',
    usageCount: 56,
    accuracyScore: 90,
    lastUsed: '2024-03-19 14:20',
    feedbackPositive: 12,
    feedbackNegative: 1
  },
  {
    id: 5,
    name: 'Conditions Générales',
    extension: 'pdf',
    size: '1.8 MB',
    uploadDate: '2024-03-16 13:15',
    status: 'error',
    chunksGenerated: 0,
    vectorized: false,
    category: 'legal',
    tags: ['CGV', 'Légal', 'Contrats'],
    language: 'fr',
    author: 'Juridique',
    version: 'v1.0',
    usageCount: 0,
    accuracyScore: 0,
    lastUsed: '',
    feedbackPositive: 0,
    feedbackNegative: 0
  }
];

export const mockVectorMetrics: VectorMetrics = {
  totalVectors: 1247,
  dimensions: 3072,
  storageSize: '45.2 MB',
  avgSearchTime: '0.8ms',
  indexPerformance: 94
};

export const mockRAGMetrics: RAGMetrics = {
  queriesPerformance: {
    avgResponseTime: '1.2s',
    trend: 15,
    p50: '0.8s',
    p95: '2.1s',
    p99: '3.5s'
  },
  accuracyScore: {
    overall: 92.5,
    trend: 2.3,
    byCategory: {
      billing: 95,
      support: 92,
      technical: 88,
      training: 90,
      legal: 85
    }
  },
  coverageRate: {
    questionsAnswered: 87,
    trend: 5,
    gapAnalysis: ['API v2.0 migration', 'RGPD compliance', 'New pricing model']
  },
  userSatisfaction: {
    rating: 4.7,
    trend: 0.3,
    totalFeedbacks: 156
  }
};
