import { useState, useCallback, useRef, useEffect } from 'react';
import { vonageService, VonageCall } from '@/services/vonageService';
import { webRTCService, WebRTCCall } from '@/services/webRTCService';
import { campaignService } from '@/services/campaignService';

export interface SoftphoneState {
  isActive: boolean;
  currentCall: VonageCall | null;
  isDialing: boolean;
  isMuted: boolean;
  isOnHold: boolean;
  volume: number;
  duration: number;
  phoneNumber: string;
  callHistory: VonageCall[];
  connectionType: 'vonage' | 'webrtc';
  // Auto-dialer integration
  isAutoDialerMode: boolean;
  currentCampaignId: string | null;
  currentContact: any | null;
  pendingAutoCall: boolean;
}

export const useSoftphone = () => {
  const [state, setState] = useState<SoftphoneState>({
    isActive: false,
    currentCall: null,
    isDialing: false,
    isMuted: false,
    isOnHold: false,
    volume: 80,
    duration: 0,
    phoneNumber: '',
    callHistory: [],
    connectionType: 'vonage',
    isAutoDialerMode: false,
    currentCampaignId: null,
    currentContact: null,
    pendingAutoCall: false
  });

  const durationInterval = useRef<NodeJS.Timeout | null>(null);
  const autoDialerInterval = useRef<NodeJS.Timeout | null>(null);

  // Démarrer le compteur de durée
  const startDurationCounter = useCallback(() => {
    if (durationInterval.current) {
      clearInterval(durationInterval.current);
    }
    setState(prev => ({ ...prev, duration: 0 }));
    durationInterval.current = setInterval(() => {
      setState(prev => ({ ...prev, duration: prev.duration + 1 }));
    }, 1000);
  }, []);

  // Arrêter le compteur de durée
  const stopDurationCounter = useCallback(() => {
    if (durationInterval.current) {
      clearInterval(durationInterval.current);
      durationInterval.current = null;
    }
  }, []);

  // Enable auto-dialer mode with campaign
  const enableAutoDialer = useCallback((campaignId: string) => {
    setState(prev => ({
      ...prev,
      isAutoDialerMode: true,
      currentCampaignId: campaignId,
      pendingAutoCall: true
    }));
    
    // Start auto-dialing process
    if (autoDialerInterval.current) {
      clearInterval(autoDialerInterval.current);
    }
    
    autoDialerInterval.current = setInterval(() => {
      if (!state.isActive && state.pendingAutoCall && state.currentCampaignId) {
        processNextAutoCall();
      }
    }, 3000); // Check every 3 seconds for next call
  }, [state.isActive, state.pendingAutoCall, state.currentCampaignId]);

  // Disable auto-dialer mode
  const disableAutoDialer = useCallback(() => {
    if (autoDialerInterval.current) {
      clearInterval(autoDialerInterval.current);
      autoDialerInterval.current = null;
    }
    
    setState(prev => ({
      ...prev,
      isAutoDialerMode: false,
      currentCampaignId: null,
      currentContact: null,
      pendingAutoCall: false
    }));
  }, []);

  // Process next auto call from campaign
  const processNextAutoCall = useCallback(async () => {
    if (!state.currentCampaignId || state.isActive) return;

    try {
      setState(prev => ({ ...prev, pendingAutoCall: false }));
      
      // Get next contact from campaign (mock implementation)
      const nextContact = await getNextCampaignContact(state.currentCampaignId);
      
      if (nextContact) {
        setState(prev => ({ 
          ...prev, 
          currentContact: nextContact,
          phoneNumber: nextContact.phone 
        }));
        
        // Auto-initiate call after 2 seconds
        setTimeout(() => {
          initiateAutoCall(nextContact.phone, nextContact);
        }, 2000);
      } else {
        // No more contacts, disable auto-dialer
        disableAutoDialer();
      }
    } catch (error) {
      console.error('❌ Failed to process next auto call:', error);
      setState(prev => ({ ...prev, pendingAutoCall: true }));
    }
  }, [state.currentCampaignId, state.isActive]);

  // Mock function to get next contact from campaign
  const getNextCampaignContact = async (campaignId: string) => {
    // This would normally fetch from the campaign service
    const mockContacts = [
      { id: 1, name: 'Marie Dubois', phone: '+33123456789', company: 'TechStart SARL' },
      { id: 2, name: 'Pierre Martin', phone: '+33987654321', company: 'Innovation Corp' },
      { id: 3, name: 'Sophie Laurent', phone: '+33555666777', company: 'Digital Pro' }
    ];
    
    // Return random contact for demo
    return mockContacts[Math.floor(Math.random() * mockContacts.length)];
  };

  // Initiate auto call with campaign context
  const initiateAutoCall = useCallback(async (phoneNumber: string, contact?: any) => {
    if (!phoneNumber.trim()) return;

    setState(prev => ({ ...prev, isDialing: true, phoneNumber }));

    try {
      if (state.connectionType === 'vonage') {
        const call = await vonageService.initiateCall({
          to: phoneNumber,
          from: '+33123456789',
          answerUrl: 'https://your-domain.com/webhooks/answer',
          eventUrl: 'https://your-domain.com/webhooks/events'
        });

        setState(prev => ({
          ...prev,
          currentCall: call,
          isActive: true,
          isDialing: false
        }));

        if (call.status === 'answered') {
          startDurationCounter();
        }
      } else {
        // WebRTC implementation
        const callId = `webrtc-${Date.now()}`;
        await webRTCService.initializeCall(callId);
        const offer = await webRTCService.createOffer(callId);
        
        setState(prev => ({
          ...prev,
          isActive: true,
          isDialing: false
        }));
        
        startDurationCounter();
      }
    } catch (error) {
      console.error('❌ Failed to initiate auto call:', error);
      setState(prev => ({ ...prev, isDialing: false }));
      
      // Schedule next call if auto-dialer is active
      if (state.isAutoDialerMode) {
        setTimeout(() => {
          setState(prev => ({ ...prev, pendingAutoCall: true }));
        }, 5000); // Wait 5 seconds before next attempt
      }
    }
  }, [state.connectionType, state.isAutoDialerMode, startDurationCounter]);

  // Initier un appel
  const initiateCall = useCallback(async (phoneNumber: string) => {
    if (!phoneNumber.trim()) return;

    setState(prev => ({ ...prev, isDialing: true, phoneNumber }));

    try {
      if (state.connectionType === 'vonage') {
        const call = await vonageService.initiateCall({
          to: phoneNumber,
          from: '+33123456789', // Numéro de l'entreprise
          answerUrl: 'https://your-domain.com/webhooks/answer',
          eventUrl: 'https://your-domain.com/webhooks/events'
        });

        setState(prev => ({
          ...prev,
          currentCall: call,
          isActive: true,
          isDialing: false
        }));

        // Démarrer le compteur quand l'appel est répondu
        if (call.status === 'answered') {
          startDurationCounter();
        }
      } else {
        // WebRTC
        const callId = `webrtc-${Date.now()}`;
        await webRTCService.initializeCall(callId);
        const offer = await webRTCService.createOffer(callId);
        
        setState(prev => ({
          ...prev,
          isActive: true,
          isDialing: false
        }));
        
        startDurationCounter();
      }
    } catch (error) {
      console.error('❌ Failed to initiate call:', error);
      setState(prev => ({ ...prev, isDialing: false }));
    }
  }, [state.connectionType, startDurationCounter]);

  // Enhanced hangup with campaign result tracking
  const hangupCall = useCallback(async (callResult?: 'connected' | 'no_answer' | 'busy' | 'voicemail' | 'interested' | 'not_interested') => {
    if (!state.currentCall) return;

    try {
      if (state.connectionType === 'vonage') {
        await vonageService.hangupCall(state.currentCall.id);
      } else {
        webRTCService.endCall(state.currentCall.id);
      }

      // Track call result for campaign if in auto-dialer mode
      if (state.isAutoDialerMode && state.currentCampaignId && state.currentContact) {
        await trackCampaignCallResult(
          state.currentCampaignId,
          state.currentContact.id,
          callResult || 'no_answer',
          state.duration
        );
      }

      stopDurationCounter();
      setState(prev => ({
        ...prev,
        currentCall: null,
        isActive: false,
        isDialing: false,
        isMuted: false,
        isOnHold: false,
        duration: 0,
        currentContact: null
      }));

      // Schedule next auto call if auto-dialer is active
      if (state.isAutoDialerMode) {
        setTimeout(() => {
          setState(prev => ({ ...prev, pendingAutoCall: true }));
        }, 2000); // Wait 2 seconds before next call
      }
    } catch (error) {
      console.error('❌ Failed to hangup call:', error);
    }
  }, [state.currentCall, state.connectionType, state.isAutoDialerMode, state.currentCampaignId, state.currentContact, state.duration, stopDurationCounter]);

  // Track campaign call result
  const trackCampaignCallResult = async (campaignId: string, contactId: string, result: string, duration: number) => {
    try {
      // This would normally update the campaign contact status
      console.log('📊 Tracking call result:', { campaignId, contactId, result, duration });
      
      // Mock API call to update contact status
      // await campaignService.updateContactStatus(campaignId, contactId, result);
    } catch (error) {
      console.error('❌ Failed to track call result:', error);
    }
  };

  // Skip current auto call and move to next
  const skipAutoCall = useCallback(() => {
    if (state.isAutoDialerMode && !state.isActive) {
      setState(prev => ({ 
        ...prev, 
        pendingAutoCall: true,
        currentContact: null,
        phoneNumber: ''
      }));
    }
  }, [state.isAutoDialerMode, state.isActive]);

  // Couper/rétablir le micro
  const toggleMute = useCallback(() => {
    if (state.connectionType === 'webrtc' && state.currentCall) {
      const newMuteState = webRTCService.toggleAudio(state.currentCall.id);
      setState(prev => ({ ...prev, isMuted: !newMuteState }));
    } else {
      setState(prev => ({ ...prev, isMuted: !prev.isMuted }));
    }
  }, [state.connectionType, state.currentCall]);

  // Mettre en attente
  const toggleHold = useCallback(() => {
    setState(prev => ({ ...prev, isOnHold: !prev.isOnHold }));
  }, []);

  // Changer le volume
  const setVolume = useCallback((volume: number) => {
    setState(prev => ({ ...prev, volume: Math.max(0, Math.min(100, volume)) }));
  }, []);

  // Changer le numéro de téléphone
  const setPhoneNumber = useCallback((phoneNumber: string) => {
    setState(prev => ({ ...prev, phoneNumber }));
  }, []);

  // Charger l'historique des appels
  const loadCallHistory = useCallback(async () => {
    try {
      const history = await vonageService.getCallHistory();
      setState(prev => ({ ...prev, callHistory: history }));
    } catch (error) {
      console.error('❌ Failed to load call history:', error);
    }
  }, []);

  // Formater la durée
  const formatDuration = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Cleanup intervals on unmount
  useEffect(() => {
    return () => {
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }
      if (autoDialerInterval.current) {
        clearInterval(autoDialerInterval.current);
      }
    };
  }, []);

  return {
    ...state,
    initiateCall,
    initiateAutoCall,
    hangupCall,
    toggleMute,
    toggleHold,
    setVolume,
    setPhoneNumber,
    loadCallHistory,
    formatDuration: formatDuration(state.duration),
    // Auto-dialer functions
    enableAutoDialer,
    disableAutoDialer,
    skipAutoCall
  };
};
