
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Mic, MicOff, Volume2, VolumeX, Play, Square } from 'lucide-react';
import { useSpeech } from '@/hooks/useSpeech';

interface SpeechControlsProps {
  onTranscription?: (text: string) => void;
  className?: string;
}

const SpeechControls: React.FC<SpeechControlsProps> = ({
  onTranscription,
  className = ''
}) => {
  const [textToSpeak, setTextToSpeak] = useState('');
  const [selectedVoice, setSelectedVoice] = useState<string>('alloy');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('fr');
  
  const {
    isPlaying,
    isRecording,
    isProcessing,
    speak,
    startRecording,
    stopRecording,
    cancelRecording
  } = useSpeech();

  const handleSpeak = async () => {
    if (!textToSpeak.trim()) return;
    await speak(textToSpeak, { voice: selectedVoice as any });
  };

  const handleStartRecording = async () => {
    await startRecording();
  };

  const handleStopRecording = async () => {
    const transcription = await stopRecording({ language: selectedLanguage });
    if (transcription && onTranscription) {
      onTranscription(transcription);
    }
  };

  const voices = [
    { value: 'alloy', label: 'Alloy (Neutre)' },
    { value: 'echo', label: 'Echo (Masculin)' },
    { value: 'fable', label: 'Fable (Féminin)' },
    { value: 'onyx', label: 'Onyx (Masculin)' },
    { value: 'nova', label: 'Nova (Féminin)' },
    { value: 'shimmer', label: 'Shimmer (Féminin)' }
  ];

  const languages = [
    { value: 'fr', label: 'Français' },
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Español' },
    { value: 'de', label: 'Deutsch' },
    { value: 'it', label: 'Italiano' }
  ];

  return (
    <Card className={`${className} bg-card border-border`} style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Volume2 className="w-5 h-5" />
          Contrôles Vocaux
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Text-to-Speech Section */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground">Text-to-Speech</Label>
          
          <div className="flex gap-2">
            <Select value={selectedVoice} onValueChange={setSelectedVoice}>
              <SelectTrigger className="w-40 bg-muted border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {voices.map(voice => (
                  <SelectItem key={voice.value} value={voice.value}>
                    {voice.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex gap-2">
            <Input
              value={textToSpeak}
              onChange={(e) => setTextToSpeak(e.target.value)}
              placeholder="Tapez le texte à lire..."
              className="flex-1 bg-muted border-border"
              onKeyPress={(e) => e.key === 'Enter' && handleSpeak()}
            />
            <Button
              onClick={handleSpeak}
              disabled={!textToSpeak.trim() || isPlaying}
              variant="outline"
              size="sm"
              className="px-3"
            >
              {isPlaying ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Speech-to-Text Section */}
        <div className="space-y-2 pt-2 border-t border-border" style={{ borderColor: '#333333' }}>
          <Label className="text-sm font-medium text-foreground">Speech-to-Text</Label>
          
          <div className="flex gap-2">
            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger className="w-40 bg-muted border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map(lang => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={isRecording ? handleStopRecording : handleStartRecording}
              disabled={isProcessing}
              variant={isRecording ? "destructive" : "outline"}
              className="flex-1"
            >
              {isRecording ? (
                <>
                  <Square className="w-4 h-4 mr-2" />
                  Arrêter l'enregistrement
                </>
              ) : isProcessing ? (
                <>
                  <Mic className="w-4 h-4 mr-2 animate-pulse" />
                  Traitement...
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 mr-2" />
                  Commencer l'enregistrement
                </>
              )}
            </Button>
            
            {isRecording && (
              <Button
                onClick={cancelRecording}
                variant="ghost"
                size="sm"
                className="px-3"
              >
                <MicOff className="w-4 h-4" />
              </Button>
            )}
          </div>
          
          {isRecording && (
            <div className="text-xs text-muted-foreground text-center">
              🔴 Enregistrement en cours... Parlez maintenant
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SpeechControls;
