
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useSoftphone } from '@/hooks/useSoftphone';
import SoftphoneHeader from './softphone/SoftphoneHeader';
import SoftphoneAutoDialerInfo from './softphone/SoftphoneAutoDialerInfo';
import SoftphoneCallControls from './softphone/SoftphoneCallControls';
import SoftphoneTabs from './softphone/SoftphoneTabs';
import SoftphoneDialer from './softphone/SoftphoneDialer';
import SoftphoneHistory from './softphone/SoftphoneHistory';
import SoftphoneSettings from './softphone/SoftphoneSettings';

interface SoftphoneWidgetProps {
  className?: string;
  isExpanded?: boolean;
  onToggleExpanded?: () => void;
  // Auto-dialer integration props
  isAutoDialerActive?: boolean;
  currentCampaign?: string | null;
  onStartAutoDialer?: (campaignId: string) => void;
  onStopAutoDialer?: () => void;
}

const SoftphoneWidget: React.FC<SoftphoneWidgetProps> = ({
  className = '',
  isExpanded = false,
  onToggleExpanded,
  isAutoDialerActive = false,
  currentCampaign = null,
  onStartAutoDialer,
  onStopAutoDialer
}) => {
  const {
    isActive,
    currentCall,
    isDialing,
    isMuted,
    isOnHold,
    volume,
    phoneNumber,
    formatDuration,
    callHistory,
    initiateCall,
    hangupCall,
    toggleMute,
    toggleHold,
    setVolume,
    setPhoneNumber,
    loadCallHistory,
    // Auto-dialer specific
    isAutoDialerMode,
    currentContact,
    pendingAutoCall,
    enableAutoDialer,
    disableAutoDialer,
    skipAutoCall
  } = useSoftphone();

  const [activeTab, setActiveTab] = useState<'dialer' | 'history' | 'settings'>('dialer');

  useEffect(() => {
    loadCallHistory();
  }, [loadCallHistory]);

  // Sync auto-dialer state with external controls
  useEffect(() => {
    if (isAutoDialerActive && currentCampaign && !isAutoDialerMode) {
      enableAutoDialer(currentCampaign);
    } else if (!isAutoDialerActive && isAutoDialerMode) {
      disableAutoDialer();
    }
  }, [isAutoDialerActive, currentCampaign, isAutoDialerMode, enableAutoDialer, disableAutoDialer]);

  return (
    <Card className={`${className} bg-card border-border`} style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}>
      <CardHeader className="pb-3">
        <SoftphoneHeader
          isAutoDialerMode={isAutoDialerMode}
          isActive={isActive}
          isDialing={isDialing}
          isOnHold={isOnHold}
          isExpanded={isExpanded}
          onToggleExpanded={onToggleExpanded}
        />
      </CardHeader>

      <CardContent>
        {/* Auto-dialer current contact info */}
        <SoftphoneAutoDialerInfo
          currentContact={currentContact}
          pendingAutoCall={pendingAutoCall}
          isActive={isActive}
          onSkipAutoCall={skipAutoCall}
        />

        {/* Informations d'appel actuel */}
        <SoftphoneCallControls
          currentCall={currentCall}
          currentContact={currentContact}
          formatDuration={formatDuration}
          isMuted={isMuted}
          isOnHold={isOnHold}
          onToggleMute={toggleMute}
          onToggleHold={toggleHold}
          onHangupCall={() => hangupCall()}
        />

        {isExpanded && (
          <>
            {/* Navigation des onglets */}
            <SoftphoneTabs
              activeTab={activeTab}
              onSetActiveTab={setActiveTab}
            />

            {/* Contenu des onglets */}
            {activeTab === 'dialer' && (
              <SoftphoneDialer
                phoneNumber={phoneNumber}
                isActive={isActive}
                isDialing={isDialing}
                onSetPhoneNumber={setPhoneNumber}
                onInitiateCall={initiateCall}
              />
            )}

            {activeTab === 'history' && (
              <SoftphoneHistory
                callHistory={callHistory}
                onSelectNumber={setPhoneNumber}
              />
            )}

            {activeTab === 'settings' && (
              <SoftphoneSettings
                volume={volume}
                onSetVolume={setVolume}
              />
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default SoftphoneWidget;
