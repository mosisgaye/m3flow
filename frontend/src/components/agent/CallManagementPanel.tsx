
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Phone, 
  PhoneCall, 
  PhoneOff, 
  Pause, 
  Play, 
  Mic, 
  MicOff, 
  ArrowUpRight, 
  Clock,
  TrendingUp,
  Users,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useCallManagement } from '@/hooks/useCallManagement';
import { formatDuration } from '@/utils/agentDashboardUtils';

interface CallManagementPanelProps {
  className?: string;
}

const CallManagementPanel: React.FC<CallManagementPanelProps> = ({ className = '' }) => {
  const {
    activeCalls,
    callHistory,
    statistics,
    isLoading,
    initiateCall,
    endCall,
    transferCall,
    holdCall,
    muteCall
  } = useCallManagement();

  const [phoneNumber, setPhoneNumber] = useState('');
  const [callType, setCallType] = useState<'vonage' | 'webrtc'>('vonage');
  const [transferNumber, setTransferNumber] = useState('');
  const [selectedCallForTransfer, setSelectedCallForTransfer] = useState<string | null>(null);

  const handleInitiateCall = async () => {
    if (!phoneNumber.trim()) return;
    
    try {
      await initiateCall(phoneNumber, callType);
      setPhoneNumber('');
    } catch (error) {
      console.error('Failed to initiate call:', error);
    }
  };

  const handleTransferCall = async () => {
    if (!selectedCallForTransfer || !transferNumber.trim()) return;
    
    try {
      await transferCall(selectedCallForTransfer, transferNumber);
      setTransferNumber('');
      setSelectedCallForTransfer(null);
    } catch (error) {
      console.error('Failed to transfer call:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'ringing': return 'bg-yellow-100 text-yellow-800';
      case 'answered': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className={`${className} bg-card border-border`} style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
          <PhoneCall className="w-5 h-5" />
          Gestion des Appels
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <Tabs defaultValue="controls" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="controls">Contrôles</TabsTrigger>
            <TabsTrigger value="active">Actifs ({activeCalls.length})</TabsTrigger>
            <TabsTrigger value="history">Historique</TabsTrigger>
            <TabsTrigger value="stats">Statistiques</TabsTrigger>
          </TabsList>

          {/* Call Controls */}
          <TabsContent value="controls" className="space-y-4">
            <div className="space-y-3">
              <div className="flex gap-2">
                <Select value={callType} onValueChange={(value: any) => setCallType(value)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vonage">📞 Vonage</SelectItem>
                    <SelectItem value="webrtc">🌐 WebRTC</SelectItem>
                  </SelectContent>
                </Select>
                
                <Input
                  type="tel"
                  placeholder="Numéro de téléphone"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="flex-1"
                />
                
                <Button
                  onClick={handleInitiateCall}
                  disabled={!phoneNumber.trim()}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Appeler
                </Button>
              </div>

              {/* Transfer Controls */}
              {activeCalls.length > 0 && (
                <div className="p-3 rounded-lg bg-muted space-y-2">
                  <label className="text-sm font-medium text-foreground">Transfert d'appel</label>
                  <div className="flex gap-2">
                    <Select 
                      value={selectedCallForTransfer || ''} 
                      onValueChange={setSelectedCallForTransfer}
                    >
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Sélectionner un appel" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeCalls.map(call => (
                          <SelectItem key={call.id} value={call.id}>
                            {call.to || call.id}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Input
                      type="tel"
                      placeholder="Numéro de transfert"
                      value={transferNumber}
                      onChange={(e) => setTransferNumber(e.target.value)}
                      className="flex-1"
                    />
                    
                    <Button
                      onClick={handleTransferCall}
                      disabled={!selectedCallForTransfer || !transferNumber.trim()}
                      variant="outline"
                    >
                      <ArrowUpRight className="w-4 h-4 mr-2" />
                      Transférer
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Active Calls */}
          <TabsContent value="active" className="space-y-3">
            {activeCalls.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <PhoneOff className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Aucun appel actif</p>
              </div>
            ) : (
              activeCalls.map(call => (
                <div key={call.id} className="p-3 rounded-lg bg-muted space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(call.status)}>
                        {call.status}
                      </Badge>
                      <span className="font-medium">{call.to || 'Inconnu'}</span>
                      <Badge variant="outline">{call.type}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {call.startTime && formatDuration(
                        Math.floor((Date.now() - new Date(call.startTime).getTime()) / 1000)
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      onClick={() => muteCall(call.id, !call.metadata?.isMuted)}
                      variant={call.metadata?.isMuted ? "destructive" : "outline"}
                      size="sm"
                    >
                      {call.metadata?.isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </Button>
                    
                    <Button
                      onClick={() => holdCall(call.id, !call.metadata?.isOnHold)}
                      variant={call.metadata?.isOnHold ? "secondary" : "outline"}
                      size="sm"
                    >
                      {call.metadata?.isOnHold ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    </Button>
                    
                    <Button
                      onClick={() => endCall(call.id)}
                      variant="destructive"
                      size="sm"
                    >
                      <PhoneOff className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </TabsContent>

          {/* Call History */}
          <TabsContent value="history" className="space-y-3">
            <div className="max-h-60 overflow-y-auto space-y-2">
              {callHistory.slice(0, 10).map(call => (
                <div key={call.id} className="p-3 rounded-lg bg-muted">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{call.to || 'Inconnu'}</span>
                      <Badge className={getStatusColor(call.status)}>
                        {call.status}
                      </Badge>
                      <Badge variant="outline">{call.type}</Badge>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {call.startTime && new Date(call.startTime).toLocaleDateString()}
                    </span>
                  </div>
                  {call.duration && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {formatDuration(call.duration)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Statistics */}
          <TabsContent value="stats" className="space-y-4">
            {statistics && (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-muted text-center">
                  <Users className="w-6 h-6 mx-auto mb-1 text-blue-500" />
                  <div className="text-lg font-semibold">{statistics.totalCalls}</div>
                  <div className="text-xs text-muted-foreground">Total appels</div>
                </div>
                
                <div className="p-3 rounded-lg bg-muted text-center">
                  <CheckCircle className="w-6 h-6 mx-auto mb-1 text-green-500" />
                  <div className="text-lg font-semibold">{statistics.successRate.toFixed(1)}%</div>
                  <div className="text-xs text-muted-foreground">Taux de succès</div>
                </div>
                
                <div className="p-3 rounded-lg bg-muted text-center">
                  <Clock className="w-6 h-6 mx-auto mb-1 text-orange-500" />
                  <div className="text-lg font-semibold">{formatDuration(Math.round(statistics.averageDuration))}</div>
                  <div className="text-xs text-muted-foreground">Durée moyenne</div>
                </div>
                
                <div className="p-3 rounded-lg bg-muted text-center">
                  <XCircle className="w-6 h-6 mx-auto mb-1 text-red-500" />
                  <div className="text-lg font-semibold">{statistics.failedCalls}</div>
                  <div className="text-xs text-muted-foreground">Appels échoués</div>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default CallManagementPanel;
