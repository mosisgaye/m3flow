
import { useState, useCallback, useEffect } from 'react';
import { callManagementService, UnifiedCall, CallStatistics } from '@/services/callManagementService';
import { useToast } from '@/components/ui/use-toast';

export const useCallManagement = () => {
  const { toast } = useToast();
  const [activeCalls, setActiveCalls] = useState<UnifiedCall[]>([]);
  const [callHistory, setCallHistory] = useState<UnifiedCall[]>([]);
  const [statistics, setStatistics] = useState<CallStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load call history and statistics
  const loadCallData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [history, stats] = await Promise.all([
        callManagementService.getCallHistory(),
        callManagementService.getCallStatistics()
      ]);
      
      setCallHistory(history);
      setStatistics(stats);
    } catch (error) {
      console.error('Failed to load call data:', error);
      toast({
        title: "Erreur de chargement",
        description: "Impossible de charger les données d'appels",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Initiate a new call
  const initiateCall = useCallback(async (
    to: string, 
    type: 'vonage' | 'webrtc' = 'vonage',
    options?: any
  ) => {
    try {
      const call = await callManagementService.initiateCall(to, type, options);
      setActiveCalls(prev => [...prev, call]);
      
      toast({
        title: "Appel initié",
        description: `Appel vers ${to} en cours...`,
      });
      
      return call;
    } catch (error) {
      console.error('Failed to initiate call:', error);
      toast({
        title: "Erreur d'appel",
        description: "Impossible d'initier l'appel",
        variant: "destructive",
      });
      throw error;
    }
  }, [toast]);

  // End a call
  const endCall = useCallback(async (callId: string) => {
    try {
      await callManagementService.endCall(callId);
      setActiveCalls(prev => prev.filter(call => call.id !== callId));
      
      // Reload data to get updated history
      await loadCallData();
      
      toast({
        title: "Appel terminé",
        description: "L'appel a été terminé avec succès",
      });
    } catch (error) {
      console.error('Failed to end call:', error);
      toast({
        title: "Erreur",
        description: "Impossible de terminer l'appel",
        variant: "destructive",
      });
    }
  }, [toast, loadCallData]);

  // Transfer a call
  const transferCall = useCallback(async (callId: string, targetNumber: string) => {
    try {
      await callManagementService.transferCall(callId, targetNumber);
      
      toast({
        title: "Transfert d'appel",
        description: `Appel transféré vers ${targetNumber}`,
      });
    } catch (error) {
      console.error('Failed to transfer call:', error);
      toast({
        title: "Erreur de transfert",
        description: "Impossible de transférer l'appel",
        variant: "destructive",
      });
    }
  }, [toast]);

  // Hold/Resume a call
  const holdCall = useCallback(async (callId: string, hold: boolean) => {
    try {
      await callManagementService.holdCall(callId, hold);
      
      // Update local state
      setActiveCalls(prev => prev.map(call => 
        call.id === callId 
          ? { ...call, metadata: { ...call.metadata, isOnHold: hold } }
          : call
      ));
      
      toast({
        title: hold ? "Appel en attente" : "Appel repris",
        description: hold ? "L'appel a été mis en attente" : "L'appel a été repris",
      });
    } catch (error) {
      console.error('Failed to hold/resume call:', error);
      toast({
        title: "Erreur",
        description: `Impossible de ${hold ? 'mettre en attente' : 'reprendre'} l'appel`,
        variant: "destructive",
      });
    }
  }, [toast]);

  // Mute/Unmute a call
  const muteCall = useCallback(async (callId: string, muted: boolean) => {
    try {
      await callManagementService.muteCall(callId, muted);
      
      // Update local state
      setActiveCalls(prev => prev.map(call => 
        call.id === callId 
          ? { ...call, metadata: { ...call.metadata, isMuted: muted } }
          : call
      ));
      
      toast({
        title: muted ? "Micro coupé" : "Micro activé",
        description: muted ? "Le micro a été coupé" : "Le micro a été activé",
      });
    } catch (error) {
      console.error('Failed to mute/unmute call:', error);
      toast({
        title: "Erreur",
        description: `Impossible de ${muted ? 'couper' : 'activer'} le micro`,
        variant: "destructive",
      });
    }
  }, [toast]);

  // Get call status
  const getCallStatus = useCallback(async (callId: string) => {
    try {
      return await callManagementService.getCallStatus(callId);
    } catch (error) {
      console.error('Failed to get call status:', error);
      return null;
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    loadCallData();
    
    // Refresh active calls periodically
    const interval = setInterval(() => {
      const currentActiveCalls = callManagementService.getActiveCalls();
      setActiveCalls(currentActiveCalls);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [loadCallData]);

  return {
    activeCalls,
    callHistory,
    statistics,
    isLoading,
    initiateCall,
    endCall,
    transferCall,
    holdCall,
    muteCall,
    getCallStatus,
    refreshData: loadCallData
  };
};
