
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { knowledgeService } from '@/services/knowledgeService';
import { KnowledgeDocument, VectorMetrics, RAGMetrics, KnowledgeOverview } from '@/types/knowledge';
import { toast } from '@/hooks/use-toast';

export const useKnowledgeData = () => {
  const queryClient = useQueryClient();

  // Documents
  const {
    data: documents = [],
    isLoading: isLoadingDocuments,
    error: documentsError
  } = useQuery({
    queryKey: ['knowledge', 'documents'],
    queryFn: knowledgeService.getDocuments,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Vector metrics
  const {
    data: vectorMetrics,
    isLoading: isLoadingVectorMetrics
  } = useQuery({
    queryKey: ['knowledge', 'vectorMetrics'],
    queryFn: knowledgeService.getVectorMetrics,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // RAG metrics
  const {
    data: ragMetrics,
    isLoading: isLoadingRAGMetrics
  } = useQuery({
    queryKey: ['knowledge', 'ragMetrics'],
    queryFn: knowledgeService.getRAGMetrics,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Overview
  const {
    data: overview,
    isLoading: isLoadingOverview
  } = useQuery({
    queryKey: ['knowledge', 'overview'],
    queryFn: knowledgeService.getOverview,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: ({ file, category, tags }: { file: File; category: string; tags: string[] }) =>
      knowledgeService.uploadDocument(file, category, tags),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge'] });
      toast({
        title: "Document uploadé",
        description: "Le document a été uploadé avec succès et est en cours de traitement.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erreur d'upload",
        description: "Impossible d'uploader le document.",
        variant: "destructive",
      });
      console.error('Upload error:', error);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: knowledgeService.deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge'] });
      toast({
        title: "Document supprimé",
        description: "Le document a été supprimé avec succès.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erreur de suppression",
        description: "Impossible de supprimer le document.",
        variant: "destructive",
      });
      console.error('Delete error:', error);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<KnowledgeDocument> }) =>
      knowledgeService.updateDocument(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge'] });
      toast({
        title: "Document mis à jour",
        description: "Le document a été mis à jour avec succès.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erreur de mise à jour",
        description: "Impossible de mettre à jour le document.",
        variant: "destructive",
      });
      console.error('Update error:', error);
    },
  });

  // Reprocess mutation
  const reprocessMutation = useMutation({
    mutationFn: knowledgeService.reprocessDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledge'] });
      toast({
        title: "Retraitement lancé",
        description: "Le document est en cours de retraitement.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erreur de retraitement",
        description: "Impossible de relancer le traitement du document.",
        variant: "destructive",
      });
      console.error('Reprocess error:', error);
    },
  });

  // Search function
  const searchDocuments = async (query: string, filters?: {
    category?: string;
    status?: string;
    tags?: string[];
  }) => {
    try {
      const results = await knowledgeService.searchDocuments(query, filters);
      return results;
    } catch (error) {
      toast({
        title: "Erreur de recherche",
        description: "Impossible d'effectuer la recherche.",
        variant: "destructive",
      });
      console.error('Search error:', error);
      return [];
    }
  };

  // Query knowledge
  const queryKnowledge = async (query: string, context?: string) => {
    try {
      const result = await knowledgeService.queryKnowledge(query, context);
      return result;
    } catch (error) {
      toast({
        title: "Erreur de requête",
        description: "Impossible d'interroger la base de connaissances.",
        variant: "destructive",
      });
      console.error('Query error:', error);
      return null;
    }
  };

  return {
    // Data
    documents,
    vectorMetrics,
    ragMetrics,
    overview,
    
    // Loading states
    isLoadingDocuments,
    isLoadingVectorMetrics,
    isLoadingRAGMetrics,
    isLoadingOverview,
    isLoading: isLoadingDocuments || isLoadingVectorMetrics || isLoadingRAGMetrics || isLoadingOverview,
    
    // Errors
    documentsError,
    
    // Actions
    uploadDocument: uploadMutation.mutate,
    deleteDocument: deleteMutation.mutate,
    updateDocument: updateMutation.mutate,
    reprocessDocument: reprocessMutation.mutate,
    searchDocuments,
    queryKnowledge,
    
    // Mutation states
    isUploading: uploadMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isUpdating: updateMutation.isPending,
    isReprocessing: reprocessMutation.isPending,
  };
};
