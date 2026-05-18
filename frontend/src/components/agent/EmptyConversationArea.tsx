
import React from 'react';
import { MessageCircle, AlertTriangle, TrendingUp, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface EmptyConversationAreaProps {
  onNewConversation?: () => void;
  onUrgentConversations?: () => void;
}

const EmptyConversationArea: React.FC<EmptyConversationAreaProps> = ({
  onNewConversation,
  onUrgentConversations
}) => {
  return (
    <div className="flex-1 flex items-center justify-center p-8 bg-background">
      <div className="text-center max-w-md space-y-6">
        <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-4">
          <MessageCircle className="w-8 h-8 text-muted-foreground" />
        </div>
        
        <div className="space-y-2">
          <h3 className="text-h3 font-medium text-foreground">Sélectionnez une conversation</h3>
          <p className="text-small text-muted-foreground">
            Choisissez une conversation dans la sidebar pour commencer
          </p>
        </div>

        {/* Useful shortcuts */}
        <div className="space-y-3">
          <Button 
            onClick={onNewConversation}
            className="w-full bg-modern-green hover:bg-green-600 text-black font-medium"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle conversation
          </Button>
          
          <Button 
            onClick={onUrgentConversations}
            variant="outline" 
            className="w-full border-border text-foreground hover:bg-muted"
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            Conversations urgentes
          </Button>
        </div>

        {/* Quick metrics */}
        <div className="pt-4 border-t border-border">
          <h4 className="text-small font-medium text-foreground mb-3">Métriques du jour</h4>
          <div className="grid grid-cols-2 gap-3">
            <Card className="bg-card border-border">
              <CardContent className="p-3 text-center">
                <div className="text-lg font-bold text-modern-green">24</div>
                <div className="text-micro text-muted-foreground">Conversations</div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="p-3 text-center">
                <div className="text-lg font-bold text-modern-green">2m 15s</div>
                <div className="text-micro text-muted-foreground">Temps moy.</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmptyConversationArea;
