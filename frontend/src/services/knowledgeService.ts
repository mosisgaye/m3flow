
import { apiService } from './apiService';
import { KnowledgeDocument, VectorMetrics, RAGMetrics, KnowledgeOverview } from '@/types/knowledge';

class KnowledgeService {
  async getDocuments(): Promise<KnowledgeDocument[]> {
    console.log('📚 Fetching documents from backend...');
    return apiService.get<KnowledgeDocument[]>('/documents');
  }

  async uploadDocument(file: File, category: string, tags: string[]): Promise<KnowledgeDocument> {
    console.log('📤 Uploading document to backend...');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    formData.append('tags', JSON.stringify(tags));

    return apiService.request<KnowledgeDocument>('/documents', {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'any',
        ...(apiService as any).accessToken && { 'Authorization': `Bearer ${(apiService as any).accessToken}` }
      }
    });
  }

  async deleteDocument(id: number): Promise<void> {
    console.log(`🗑️ Deleting document ${id}...`);
    await apiService.delete(`/documents/${id}`);
  }

  async updateDocument(id: number, data: Partial<KnowledgeDocument>): Promise<KnowledgeDocument> {
    console.log(`✏️ Updating document ${id}...`);
    return apiService.patch<KnowledgeDocument>(`/documents/${id}`, data);
  }

  async reprocessDocument(id: number): Promise<void> {
    console.log(`🔄 Reprocessing document ${id}...`);
    await apiService.post(`/documents/${id}/reprocess`);
  }

  async searchDocuments(query: string, filters?: {
    category?: string;
    status?: string;
    tags?: string[];
  }): Promise<KnowledgeDocument[]> {
    console.log('🔍 Searching documents...');
    const params = new URLSearchParams();
    params.append('q', query);
    
    if (filters?.category) params.append('category', filters.category);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.tags) params.append('tags', filters.tags.join(','));

    return apiService.get<KnowledgeDocument[]>(`/documents/search?${params.toString()}`);
  }

  async getVectorMetrics(): Promise<VectorMetrics> {
    console.log('📊 Fetching vector metrics...');
    return apiService.get<VectorMetrics>('/documents/vectors/metrics');
  }

  async getRAGMetrics(): Promise<RAGMetrics> {
    console.log('📈 Fetching RAG metrics...');
    return apiService.get<RAGMetrics>('/documents/rag/metrics');
  }

  async getOverview(): Promise<KnowledgeOverview> {
    console.log('📋 Fetching knowledge overview...');
    return apiService.get<KnowledgeOverview>('/documents/overview');
  }

  async queryKnowledge(query: string, context?: string): Promise<{
    answer: string;
    sources: KnowledgeDocument[];
    confidence: number;
  }> {
    console.log('💬 Querying knowledge base...');
    return apiService.post('/documents/query', { query, context });
  }
}

export const knowledgeService = new KnowledgeService();
