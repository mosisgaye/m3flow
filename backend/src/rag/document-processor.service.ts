import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class DocumentProcessorService {
  private readonly logger = new Logger(DocumentProcessorService.name);
  
  constructor() {}
  
  /**
   * Extract text from a document
   * 
   * Note: This is a simplified implementation that only handles text files.
   * In a real application, you would use libraries like pdf-parse, mammoth,
   * or other document parsing libraries to extract text from various formats.
   */
  async extractText(filePath: string): Promise<string> {
    this.logger.debug(`Extracting text from ${filePath}`);
    
    const extension = path.extname(filePath).toLowerCase();
    
    switch (extension) {
      case '.txt':
        return this.extractFromTextFile(filePath);
      case '.md':
        return this.extractFromTextFile(filePath);
      case '.html':
        return this.extractFromTextFile(filePath); // In a real app, use an HTML parser
      case '.pdf':
        return this.mockExtractFromPDF(filePath); // Mock PDF extraction
      case '.docx':
        return this.mockExtractFromDOCX(filePath); // Mock DOCX extraction
      default:
        this.logger.warn(`Unsupported file type: ${extension}`);
        return `[Content of ${path.basename(filePath)}]`;
    }
  }
  
  private async extractFromTextFile(filePath: string): Promise<string> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return content;
    } catch (error) {
      this.logger.error(`Error reading text file: ${error.message}`);
      throw error;
    }
  }
  
  // Mock extraction methods - in a real app, use proper parsing libraries
  private async mockExtractFromPDF(filePath: string): Promise<string> {
    // In a real application, use a library like pdf-parse
    const filename = path.basename(filePath);
    return `This is mock content extracted from the PDF file: ${filename}\n\n` +
           `It would contain multiple paragraphs of actual content from the PDF document. ` +
           `The PDF might have headings, bullet points, tables, and other formatted content. ` +
           `A real PDF parser would extract all this content properly.\n\n` +
           `This is just a mock implementation for demonstration purposes.`;
  }
  
  private async mockExtractFromDOCX(filePath: string): Promise<string> {
    // In a real application, use a library like mammoth.js
    const filename = path.basename(filePath);
    return `This is mock content extracted from the DOCX file: ${filename}\n\n` +
           `It would contain multiple paragraphs of actual content from the Word document. ` +
           `The document might have headings, bullet points, tables, and other formatted content. ` +
           `A real DOCX parser would extract all this content properly.\n\n` +
           `This is just a mock implementation for demonstration purposes.`;
  }
  
  /**
   * Split text into chunks of appropriate size for embedding
   * This is a simple implementation that splits by paragraphs and then
   * combines small paragraphs or splits large ones to maintain a target size
   */
  async chunkText(text: string, targetSize: number = 1000, overlap: number = 200): Promise<string[]> {
    this.logger.debug(`Chunking text of length ${text.length}`);
    
    // Split text into paragraphs (using double newlines as separator)
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    
    // Initialize chunks array
    const chunks: string[] = [];
    let currentChunk = '';
    
    for (const paragraph of paragraphs) {
      // If paragraph is very large, split it further
      if (paragraph.length > targetSize) {
        // Add current chunk if not empty
        if (currentChunk.length > 0) {
          chunks.push(currentChunk);
          currentChunk = '';
        }
        
        // Split large paragraph into sentences
        const sentences = paragraph.match(/[^.!?]+[.!?]+/g) || [paragraph];
        let sentenceChunk = '';
        
        for (const sentence of sentences) {
          if (sentenceChunk.length + sentence.length <= targetSize) {
            sentenceChunk += sentence;
          } else {
            if (sentenceChunk.length > 0) {
              chunks.push(sentenceChunk);
            }
            
            // If a single sentence is longer than target size, we need to split it arbitrarily
            if (sentence.length > targetSize) {
              for (let i = 0; i < sentence.length; i += targetSize - overlap) {
                const end = Math.min(i + targetSize, sentence.length);
                chunks.push(sentence.substring(i, end));
              }
            } else {
              sentenceChunk = sentence;
            }
          }
        }
        
        if (sentenceChunk.length > 0) {
          chunks.push(sentenceChunk);
        }
      } else if (currentChunk.length + paragraph.length + 1 <= targetSize) {
        // Add paragraph to current chunk if it fits
        currentChunk += (currentChunk.length > 0 ? '\n\n' : '') + paragraph;
      } else {
        // Start a new chunk
        if (currentChunk.length > 0) {
          chunks.push(currentChunk);
        }
        currentChunk = paragraph;
      }
    }
    
    // Add the last chunk if not empty
    if (currentChunk.length > 0) {
      chunks.push(currentChunk);
    }
    
    return chunks;
  }
}
