import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class EmbeddingsService {
  private readonly logger = new Logger(EmbeddingsService.name);
  private readonly embeddingDimension = 768; // Standard size for many embedding models
  
  constructor() {}
  
  /**
   * Create an embedding for a text string
   * 
   * Note: This is a mock implementation that generates random embeddings.
   * In a real application, you would call an embedding API like OpenAI Ada, 
   * Cohere, or another embedding service.
   */
  async createEmbedding(text: string): Promise<number[]> {
    this.logger.debug(`Creating embedding for text: ${text.substring(0, 50)}...`);
    
    // In a real implementation, you would call your embedding provider here
    // For example, with OpenAI:
    // const response = await openai.embeddings.create({
    //   model: "text-embedding-ada-002",
    //   input: text,
    // });
    // return response.data[0].embedding;
    
    // Mock implementation: Generate deterministic random embeddings based on input text
    // This ensures the same text always gets the same embedding vector
    return this.generateDeterministicEmbedding(text, this.embeddingDimension);
  }
  
  /**
   * Generate a deterministic "random" embedding based on the input text
   * This is only for demonstration purposes
   */
  private generateDeterministicEmbedding(text: string, dimensions: number): number[] {
    // Create a hash of the input text
    const hash = crypto.createHash('sha256').update(text).digest('hex');
    
    // Use the hash to seed a pseudo-random number generator
    const embedding: number[] = [];
    
    for (let i = 0; i < dimensions; i++) {
      // Use different parts of the hash for each dimension
      const partialHash = crypto
        .createHash('md5')
        .update(`${hash}-${i}`)
        .digest('hex');
      
      // Convert the hex string to a number between -1 and 1
      const hashValue = parseInt(partialHash.substring(0, 8), 16);
      const normalized = (hashValue / 0xffffffff) * 2 - 1;
      
      embedding.push(normalized);
    }
    
    // Normalize the embedding to unit length (important for cosine similarity)
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => val / magnitude);
  }
}
