
import React from 'react';
import { FileText, Search, Target, Star, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const PremiumMetricsCards = () => {
  const metrics = [
    {
      icon: FileText,
      title: 'Documents',
      value: '247',
      trend: '+12%',
      timeframe: '7j',
      color: '#00d084',
      isPositive: true
    },
    {
      icon: Search,
      title: 'Requêtes/jour',
      value: '1,456',
      trend: '+8.2%',
      timeframe: '24h',
      color: '#00d084',
      isPositive: true
    },
    {
      icon: Target,
      title: 'Précision IA',
      value: '94%',
      trend: '+2.1%',
      timeframe: '30j',
      color: '#00d084',
      isPositive: true
    },
    {
      icon: Star,
      title: 'Favoris Agents',
      value: '89',
      trend: '-5%',
      timeframe: '7j',
      color: '#ef4444',
      isPositive: false
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => {
        const Icon = metric.icon;
        const TrendIcon = metric.isPositive ? TrendingUp : TrendingDown;
        
        return (
          <Card 
            key={index}
            className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#00d084] transition-all duration-300 hover:shadow-xl hover:shadow-[#00d084]/10 hover:-translate-y-1 group"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-[#00d084]/10 group-hover:bg-[#00d084]/20 transition-colors duration-200">
                    <Icon className="w-5 h-5 text-[#00d084]" />
                  </div>
                  <span className="text-sm font-medium text-[#888888]">
                    {metric.title}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-3xl font-bold text-white">
                  {metric.value}
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <TrendIcon 
                      className={`w-4 h-4 ${metric.isPositive ? 'text-[#00d084]' : 'text-[#ef4444]'}`} 
                    />
                    <span 
                      className={`text-sm font-medium ${metric.isPositive ? 'text-[#00d084]' : 'text-[#ef4444]'}`}
                    >
                      {metric.trend}
                    </span>
                  </div>
                  <span className="text-xs text-[#666666]">
                    {metric.timeframe}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default PremiumMetricsCards;
