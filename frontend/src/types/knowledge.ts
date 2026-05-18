
export interface KnowledgeDocument {
  id: number;
  name: string;
  extension: string;
  size: string;
  uploadDate: string;
  status: 'processed' | 'processing' | 'error';
  chunksGenerated: number;
  vectorized: boolean;
  category: 'billing' | 'support' | 'technical' | 'legal' | 'training';
  tags: string[];
  language: string;
  author?: string;
  version?: string;
  usageCount: number;
  accuracyScore: number;
  lastUsed: string;
  feedbackPositive: number;
  feedbackNegative: number;
}

export interface VectorMetrics {
  totalVectors: number;
  dimensions: number;
  storageSize: string;
  avgSearchTime: string;
  indexPerformance: number;
}

export interface RAGMetrics {
  queriesPerformance: {
    avgResponseTime: string;
    trend: number;
    p50: string;
    p95: string;
    p99: string;
  };
  accuracyScore: {
    overall: number;
    trend: number;
    byCategory: Record<string, number>;
  };
  coverageRate: {
    questionsAnswered: number;
    trend: number;
    gapAnalysis: string[];
  };
  userSatisfaction: {
    rating: number;
    trend: number;
    totalFeedbacks: number;
  };
}

export interface KnowledgeOverview {
  totalDocuments: { value: number; trend: number };
  chunksVectorized: { value: number; avgSize: string };
  queriesProcessed: { value: number; performance: string };
  avgAccuracy: { value: number; improvement: number };
  processing: { value: number; queue: number };
  lastSync: { time: string; status: 'auto' | 'manual' };
}

export interface SystemHealthStatus {
  status: 'optimal' | 'degraded' | 'error';
  latency: string;
  systemOnline: boolean;
}
