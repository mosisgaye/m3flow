
import React from 'react';
import { Bell, Users, Clock, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface AgentHeaderProps {
  agentStatus: string;
  setAgentStatus: (status: string) => void;
  notifications: number;
}

const AgentHeader: React.FC<AgentHeaderProps> = ({
  agentStatus,
  setAgentStatus,
  notifications
}) => {
  return (
    <header className="bg-card border-b border-border bg-[#0a0a0a] text-white px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <h1 className="text-h1 text-foreground">Agent Dashboard</h1>
            <Badge variant="outline" className="text-micro text-muted-foreground border-border">v2.1.3</Badge>
          </div>
          
          {/* Agent Status */}
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${
              agentStatus === 'available' ? 'bg-modern-green' : 
              agentStatus === 'busy' ? 'bg-warning' :
              agentStatus === 'away' ? 'bg-destructive' : 'bg-muted'
            }`}></div>
            <select 
              value={agentStatus} 
              onChange={(e) => setAgentStatus(e.target.value)}
              className="bg-input text-small rounded px-3 py-1 border border-border focus:ring-2 focus:ring-primary text-foreground"
            >
              <option value="available">🟢 Disponible</option>
              <option value="busy">🟠 Occupé</option>
              <option value="away">🔴 Absent</option>
              <option value="pause">⏸️ Pause (15 min)</option>
            </select>
          </div>
        </div>
        
        {/* Real-time Indicators */}
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-4 text-small">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-modern-green" />
              <span className="text-foreground">24 actives</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-modern-blue" />
              <span className="text-foreground">2m 15s moy.</span>
            </div>
            <div className="flex items-center space-x-2">
              <MessageCircle className="w-4 h-4 text-primary" />
              <span className="text-foreground">12 en attente</span>
            </div>
          </div>
          
          {/* Notifications */}
          <div className="relative">
            <Bell className="w-5 h-5 cursor-pointer hover:text-primary text-foreground transition-colors" />
            {notifications > 0 && (
              <Badge className="absolute -top-2 -right-2 bg-destructive text-white text-micro min-w-[20px] h-5 flex items-center justify-center rounded-full">
                {notifications}
              </Badge>
            )}
          </div>
          
          {/* Agent Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                className="flex items-center space-x-2 hover:bg-muted text-foreground p-2"
              >
                <div className="w-8 h-8 bg-modern-green rounded-full flex items-center justify-center text-small font-medium text-black">
                  AG
                </div>
                <div className="text-small text-left">
                  <div className="font-medium text-foreground">Agent</div>
                  <div className="text-muted-foreground text-micro">Support L1</div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent 
              align="end" 
              className="w-48 bg-card border-border"
              style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}
            >
              <DropdownMenuItem className="flex items-center space-x-2 cursor-pointer text-foreground hover:bg-muted">
                <div className="w-4 h-4">👤</div>
                <span>Profil</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center space-x-2 cursor-pointer text-foreground hover:bg-muted">
                <div className="w-4 h-4">⚙️</div>
                <span>Paramètres</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-border" style={{ backgroundColor: '#333333' }} />
              <DropdownMenuItem 
                className="flex items-center space-x-2 cursor-pointer text-foreground hover:bg-muted"
                onClick={() => window.location.href = '/'}
              >
                <div className="w-4 h-4">🚪</div>
                <span>Déconnexion</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default AgentHeader;
