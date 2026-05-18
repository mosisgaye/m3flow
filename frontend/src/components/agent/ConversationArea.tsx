
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Phone, 
  Paperclip, 
  Mic, 
  Send,
  MoreVertical,
  ChevronDown
} from 'lucide-react';
import { Conversation } from '@/types/agent';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import EmptyConversationArea from './EmptyConversationArea';

interface ConversationAreaProps {
  selectedConversation: Conversation | null;
  getChannelIcon: (channel: string) => JSX.Element;
  getChannelColor: (channel: string) => string;
  getPriorityColor: (priority: string) => string;
  getTierColor: (tier: string) => string;
}

const ConversationArea: React.FC<ConversationAreaProps> = ({
  selectedConversation,
  getChannelIcon,
  getChannelColor,
  getPriorityColor,
  getTierColor
}) => {
  const [message, setMessage] = useState('');

  if (!selectedConversation) {
    return <EmptyConversationArea />;
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Conversation Header - Simplified */}
      <div className="p-4 border-b border-border bg-card flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="text-2xl">{selectedConversation.avatar}</div>
            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-micro ${getChannelColor(selectedConversation.channel)}`}>
              {getChannelIcon(selectedConversation.channel)}
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-h2 font-medium text-foreground">{selectedConversation.client}</h2>
              <Badge className={getTierColor(selectedConversation.tier)} variant="outline">
                {selectedConversation.tier}
              </Badge>
            </div>
            <p className="text-small text-muted-foreground">{selectedConversation.company}</p>
          </div>
        </div>
        
        {/* Simplified header actions */}
        <div className="flex items-center space-x-2">
          <Button size="sm" className="bg-modern-green hover:bg-green-600 text-black">
            <Phone className="w-4 h-4 mr-2" />
            Appeler
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border text-foreground hover:bg-muted">
                <MoreVertical className="w-4 h-4" />
                Plus d'actions
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-card border-border">
              <DropdownMenuItem className="text-foreground hover:bg-muted">
                📹 Appel vidéo
              </DropdownMenuItem>
              <DropdownMenuItem className="text-foreground hover:bg-muted">
                ↗️ Ouvrir dans nouvel onglet
              </DropdownMenuItem>
              <DropdownMenuItem className="text-foreground hover:bg-muted">
                ⋮ Autres options
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {/* Sample messages */}
        <div className="flex justify-start">
          <Card className="max-w-xs bg-card border-border">
            <CardContent className="p-3">
              <p className="text-small text-foreground">Bonjour, j'ai un problème avec ma commande #12345</p>
              <span className="text-micro text-muted-foreground">Il y a 5 min</span>
            </CardContent>
          </Card>
        </div>
        
        <div className="flex justify-end">
          <Card className="max-w-xs bg-modern-green">
            <CardContent className="p-3">
              <p className="text-small text-black">Bonjour ! Je regarde ça tout de suite pour vous.</p>
              <span className="text-micro text-gray-700">Il y a 4 min</span>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* AI Actions Panel - Simplified */}
      <div className="p-3 border-t border-border bg-card">
        <div className="flex items-center space-x-2 mb-3">
          <Button className="bg-modern-green hover:bg-green-600 text-black text-small">
            Traiter
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-border text-foreground hover:bg-muted">
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48 bg-card border-border">
              <DropdownMenuItem className="text-foreground hover:bg-muted">
                Adapter la réponse
              </DropdownMenuItem>
              <DropdownMenuItem className="text-foreground hover:bg-muted">
                Escalader
              </DropdownMenuItem>
              <DropdownMenuItem className="text-foreground hover:bg-muted">
                Autres actions
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Message Input - Simplified with only attachment and voice */}
      <div className="p-4 border-t border-border bg-card">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" className="text-foreground hover:bg-muted p-2">
            <Paperclip className="w-4 h-4" />
          </Button>
          
          <Input 
            placeholder="Tapez votre message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 bg-input border-border text-foreground"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                console.log('Message envoyé:', message);
                setMessage('');
              }
            }}
          />
          
          <Button variant="ghost" size="sm" className="text-foreground hover:bg-muted p-2">
            <Mic className="w-4 h-4" />
          </Button>
          
          <Button 
            size="sm" 
            className="bg-modern-green hover:bg-green-600 text-black"
            onClick={() => {
              console.log('Message envoyé:', message);
              setMessage('');
            }}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConversationArea;
