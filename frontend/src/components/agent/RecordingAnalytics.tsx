
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Users, 
  MessageSquare,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { recordingService, RecordingAnalysis, RecordingSession } from '@/services/recordingService';

interface RecordingAnalyticsProps {
  sessionId?: string;
  className?: string;
}

const RecordingAnalytics: React.FC<RecordingAnalyticsProps> = ({
  sessionId,
  className = ''
}) => {
  const [analysis, setAnalysis] = useState<RecordingAnalysis | null>(null);
  const [sessions, setSessions] = useState<RecordingSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSession, setSelectedSession] = useState<string | null>(sessionId || null);

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    if (selectedSession) {
      loadAnalysis(selectedSession);
    }
  }, [selectedSession]);

  const loadSessions = async () => {
    try {
      const recordings = await recordingService.getRecordingSessions();
      setSessions(recordings.filter(s => s.status === 'completed'));
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  };

  const loadAnalysis = async (sessionId: string) => {
    setLoading(true);
    try {
      const analytics = await recordingService.getRecordingAnalytics(sessionId);
      setAnalysis(analytics);
    } catch (error) {
      console.error('Failed to load analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSentimentColor = (score: number): string => {
    if (score > 0.2) return 'text-green-500';
    if (score < -0.2) return 'text-red-500';
    return 'text-yellow-500';
  };

  const getSentimentIcon = (score: number) => {
    if (score > 0.2) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (score < -0.2) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <AlertCircle className="w-4 h-4 text-yellow-500" />;
  };

  const formatDuration = (minutes: number): string => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  return (
    <Card className={`${className} bg-card border-border`} style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Analyse d'Enregistrement
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Session Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Sélectionner une session</label>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {sessions.map((session) => (
              <Button
                key={session.id}
                onClick={() => setSelectedSession(session.id)}
                variant={selectedSession === session.id ? "default" : "outline"}
                className="w-full justify-start text-left h-auto p-3"
              >
                <div className="flex flex-col items-start gap-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {session.type}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(session.startTime).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="text-xs">
                    {session.duration ? formatDuration(Math.floor(session.duration / 60)) : 'N/A'}
                  </span>
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* Analysis Results */}
        {analysis && (
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
              <TabsTrigger value="transcript">Transcription</TabsTrigger>
              <TabsTrigger value="insights">Insights</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              {/* Sentiment Analysis */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="p-3 bg-muted">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Sentiment</p>
                      <div className="flex items-center gap-2">
                        {getSentimentIcon(analysis.sentimentScore)}
                        <span className={`font-medium ${getSentimentColor(analysis.sentimentScore)}`}>
                          {analysis.sentimentScore > 0.2 ? 'Positif' : 
                           analysis.sentimentScore < -0.2 ? 'Négatif' : 'Neutre'}
                        </span>
                      </div>
                    </div>
                    <Progress 
                      value={Math.abs(analysis.sentimentScore) * 100} 
                      className="w-16 h-2"
                    />
                  </div>
                </Card>

                <Card className="p-3 bg-muted">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Participants</p>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span className="font-medium">{analysis.speakers.length}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Keywords */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Mots-clés principaux</p>
                <div className="flex flex-wrap gap-2">
                  {analysis.keywords.slice(0, 6).map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Résumé</p>
                <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                  {analysis.summary}
                </p>
              </div>
            </TabsContent>

            <TabsContent value="transcript" className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Transcription complète</p>
                <div className="bg-muted p-3 rounded-lg max-h-60 overflow-y-auto">
                  <p className="text-sm text-foreground whitespace-pre-wrap">
                    {analysis.transcription}
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="insights" className="space-y-4">
              {/* Action Items */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Actions à suivre</p>
                <div className="space-y-2">
                  {analysis.actionItems.map((item, index) => (
                    <div key={index} className="flex items-start gap-2 p-2 bg-muted rounded-lg">
                      <CheckCircle className="w-4 h-4 mt-0.5 text-green-500" />
                      <span className="text-sm text-foreground">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Speakers */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Participants détectés</p>
                <div className="space-y-2">
                  {analysis.speakers.map((speaker, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-xs font-medium text-primary-foreground">
                          {speaker.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="text-sm text-foreground">{speaker}</span>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {loading && (
          <div className="flex items-center justify-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        )}

        {!analysis && !loading && selectedSession && (
          <div className="text-center p-4 text-muted-foreground">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune analyse disponible pour cette session</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecordingAnalytics;
