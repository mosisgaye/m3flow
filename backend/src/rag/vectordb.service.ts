import { Injectable, Logger } from '@nestjs/common';

interface EmbeddingData {
  id: string;
  text: string;
  embedding: number[];
  metadata: Record<string, any>;
}

interface SearchResult {
  id: string;
  text: string;
  metadata: Record<string, any>;
  similarity: number;
}

@Injectable()
export class VectorDBService {
  private readonly logger = new Logger(VectorDBService.name);
  
  // This is a simplified in-memory store for demonstration purposes
  // In a real app, you would use a vector database like Pinecone, Milvus, or Weaviate
  private vectorStore: EmbeddingData[] = [];
  
  constructor() {}
  
  async storeEmbedding(data: EmbeddingData): Promise<void> {
    this.logger.debug(`Storing embedding: ${data.id}`);
    // In a real app, this would be a call to your vector DB
    this.vectorStore.push(data);
  }
  
  async deleteByMetadata(metadata: Record<string, any>): Promise<void> {
    this.logger.debug(`Deleting embeddings by metadata: ${JSON.stringify(metadata)}`);
    // Filter out items that match the provided metadata
    this.vectorStore = this.vectorStore.filter(item => {
      // Check if all metadata keys match
      return !Object.entries(metadata).every(([key, value]) => {
        return item.metadata[key] === value;
      });
    });
  }
  
  async searchSimilar(
    knowledgeBaseId: string,
    queryEmbedding: number[],
    limit: number = 5
  ): Promise<SearchResult[]> {
    this.logger.debug(`Searching similar vectors in knowledge base ${knowledgeBaseId}`);
    
    // Filter by knowledge base ID
    const filteredVectors = this.vectorStore.filter(
      vector => vector.metadata.knowledgeBaseId === knowledgeBaseId
    );
    
    // Calculate similarity scores (cosine similarity)
    const results = filteredVectors.map(vector => {
      const similarity = this.cosineSimilarity(queryEmbedding, vector.embedding);
      return {
        id: vector.id,
        text: vector.text,
        metadata: vector.metadata,
        similarity,
      };
    });
    
    // Sort by similarity and limit results
    return results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
  }
  
  // Helper method to calculate cosine similarity
  private cosineSimilarity(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      throw new Error('Vectors must have the same length');
    }
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vectorA.length; i++) {
      dotProduct += vectorA[i] * vectorB[i];
      normA += vectorA[i] * vectorA[i];
      normB += vectorB[i] * vectorB[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}
