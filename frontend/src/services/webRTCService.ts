
export interface WebRTCCall {
  id: string;
  localStream?: MediaStream;
  remoteStream?: MediaStream;
  peerConnection?: RTCPeerConnection;
  status: 'idle' | 'connecting' | 'connected' | 'disconnected' | 'failed';
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
}

export interface WebRTCConfig {
  iceServers: RTCIceServer[];
  mediaConstraints: MediaStreamConstraints;
}

class WebRTCService {
  private calls: Map<string, WebRTCCall> = new Map();
  private config: WebRTCConfig = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ],
    mediaConstraints: {
      video: true,
      audio: true
    }
  };

  async initializeCall(callId: string): Promise<WebRTCCall> {
    console.log('🌐 Initializing WebRTC call:', callId);
    
    const peerConnection = new RTCPeerConnection({
      iceServers: this.config.iceServers
    });

    const call: WebRTCCall = {
      id: callId,
      peerConnection,
      status: 'idle',
      isVideoEnabled: true,
      isAudioEnabled: true
    };

    // Get user media
    try {
      const localStream = await navigator.mediaDevices.getUserMedia(this.config.mediaConstraints);
      call.localStream = localStream;
      
      // Add tracks to peer connection
      localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
      });

      call.status = 'connecting';
    } catch (error) {
      console.error('❌ Failed to get user media:', error);
      call.status = 'failed';
      throw error;
    }

    // Set up peer connection event handlers
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        console.log('🧊 ICE candidate found:', event.candidate);
        // Send candidate to remote peer via signaling server
        this.sendSignalingMessage(callId, 'ice-candidate', event.candidate);
      }
    };

    peerConnection.ontrack = (event) => {
      console.log('🎥 Remote track received');
      call.remoteStream = event.streams[0];
      call.status = 'connected';
    };

    peerConnection.onconnectionstatechange = () => {
      console.log('🔗 Connection state changed:', peerConnection.connectionState);
      switch (peerConnection.connectionState) {
        case 'connected':
          call.status = 'connected';
          break;
        case 'disconnected':
        case 'failed':
          call.status = 'disconnected';
          break;
      }
    };

    this.calls.set(callId, call);
    return call;
  }

  async createOffer(callId: string): Promise<RTCSessionDescriptionInit> {
    const call = this.calls.get(callId);
    if (!call || !call.peerConnection) {
      throw new Error('Call not found or not initialized');
    }

    console.log('📝 Creating offer for call:', callId);
    const offer = await call.peerConnection.createOffer();
    await call.peerConnection.setLocalDescription(offer);
    
    return offer;
  }

  async createAnswer(callId: string, offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> {
    const call = this.calls.get(callId);
    if (!call || !call.peerConnection) {
      throw new Error('Call not found or not initialized');
    }

    console.log('📝 Creating answer for call:', callId);
    await call.peerConnection.setRemoteDescription(offer);
    const answer = await call.peerConnection.createAnswer();
    await call.peerConnection.setLocalDescription(answer);
    
    return answer;
  }

  async handleAnswer(callId: string, answer: RTCSessionDescriptionInit): Promise<void> {
    const call = this.calls.get(callId);
    if (!call || !call.peerConnection) {
      throw new Error('Call not found or not initialized');
    }

    console.log('📝 Handling answer for call:', callId);
    await call.peerConnection.setRemoteDescription(answer);
  }

  async addIceCandidate(callId: string, candidate: RTCIceCandidateInit): Promise<void> {
    const call = this.calls.get(callId);
    if (!call || !call.peerConnection) {
      throw new Error('Call not found or not initialized');
    }

    await call.peerConnection.addIceCandidate(candidate);
  }

  toggleAudio(callId: string): boolean {
    const call = this.calls.get(callId);
    if (!call || !call.localStream) return false;

    const audioTracks = call.localStream.getAudioTracks();
    audioTracks.forEach(track => {
      track.enabled = !track.enabled;
    });
    
    call.isAudioEnabled = audioTracks[0]?.enabled || false;
    return call.isAudioEnabled;
  }

  toggleVideo(callId: string): boolean {
    const call = this.calls.get(callId);
    if (!call || !call.localStream) return false;

    const videoTracks = call.localStream.getVideoTracks();
    videoTracks.forEach(track => {
      track.enabled = !track.enabled;
    });
    
    call.isVideoEnabled = videoTracks[0]?.enabled || false;
    return call.isVideoEnabled;
  }

  endCall(callId: string): void {
    const call = this.calls.get(callId);
    if (!call) return;

    console.log('📴 Ending WebRTC call:', callId);
    
    // Stop local stream
    if (call.localStream) {
      call.localStream.getTracks().forEach(track => track.stop());
    }

    // Close peer connection
    if (call.peerConnection) {
      call.peerConnection.close();
    }

    call.status = 'disconnected';
    this.calls.delete(callId);
  }

  getCall(callId: string): WebRTCCall | undefined {
    return this.calls.get(callId);
  }

  private sendSignalingMessage(callId: string, type: string, data: any): void {
    // This would typically send to a signaling server
    console.log('📡 Sending signaling message:', { callId, type, data });
    // Implementation would depend on your signaling server setup
  }
}

export const webRTCService = new WebRTCService();
