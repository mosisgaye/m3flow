
import React from 'react';
import { PhoneCall, Phone, UserCheck, Target, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const CampaignKPIs: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-4 lg:p-6">
          <div className="flex items-center justify-between mb-2">
            <PhoneCall className="w-5 h-5 lg:w-6 lg:h-6 text-blue-400 flex-shrink-0" />
            <Badge variant="outline" className="text-green-400 border-green-400 text-xs">
              Actif
            </Badge>
          </div>
          <div className="text-2xl lg:text-3xl font-bold text-blue-400">3</div>
          <div className="text-sm text-gray-400">Campagnes Actives</div>
          <div className="text-xs text-gray-500 mt-1">1 en pause</div>
        </CardContent>
      </Card>
      
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-4 lg:p-6">
          <div className="flex items-center justify-between mb-2">
            <Phone className="w-5 h-5 lg:w-6 lg:h-6 text-green-400 flex-shrink-0" />
            <span className="text-xs text-green-400 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1 flex-shrink-0" />
              +15%
            </span>
          </div>
          <div className="text-2xl lg:text-3xl font-bold text-green-400">261</div>
          <div className="text-sm text-gray-400">Contacts Appelés</div>
          <div className="text-xs text-gray-500 mt-1">Aujourd'hui</div>
        </CardContent>
      </Card>
      
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-4 lg:p-6">
          <div className="flex items-center justify-between mb-2">
            <UserCheck className="w-5 h-5 lg:w-6 lg:h-6 text-orange-400 flex-shrink-0" />
            <span className="text-xs text-gray-400">41.4%</span>
          </div>
          <div className="text-2xl lg:text-3xl font-bold text-orange-400">108</div>
          <div className="text-sm text-gray-400">Connectés</div>
          <div className="text-xs text-gray-500 mt-1">Taux de réponse</div>
        </CardContent>
      </Card>
      
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-4 lg:p-6">
          <div className="flex items-center justify-between mb-2">
            <Target className="w-5 h-5 lg:w-6 lg:h-6 text-purple-400 flex-shrink-0" />
            <span className="text-xs text-green-400 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1 flex-shrink-0" />
              +2.3%
            </span>
          </div>
          <div className="text-2xl lg:text-3xl font-bold text-purple-400">18.5%</div>
          <div className="text-sm text-gray-400">Taux Conversion</div>
          <div className="text-xs text-gray-500 mt-1">Moyenne globale</div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CampaignKPIs;
