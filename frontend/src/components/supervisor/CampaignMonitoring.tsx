
import React from 'react';
import { Activity, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const CampaignMonitoring: React.FC = () => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center text-base lg:text-lg">
            <Activity className="w-4 h-4 lg:w-5 lg:h-5 mr-2 flex-shrink-0" />
            <span className="truncate">Monitoring Temps Réel</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-700 rounded">
              <div className="flex items-center space-x-3 min-w-0 flex-1">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse flex-shrink-0"></div>
                <span className="font-medium truncate">Sarah Dubois</span>
              </div>
              <span className="text-sm text-green-400 ml-2 whitespace-nowrap">Appel connecté</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-700 rounded">
              <div className="flex items-center space-x-3 min-w-0 flex-1">
                <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse flex-shrink-0"></div>
                <span className="font-medium truncate">Marc Laurent</span>
              </div>
              <span className="text-sm text-orange-400 ml-2 whitespace-nowrap">Composition en cours</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-700 rounded">
              <div className="flex items-center space-x-3 min-w-0 flex-1">
                <div className="w-3 h-3 bg-gray-500 rounded-full flex-shrink-0"></div>
                <span className="font-medium truncate">Emma Martin</span>
              </div>
              <span className="text-sm text-gray-400 ml-2 whitespace-nowrap">En pause (2 min)</span>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-medium mb-3">Métriques Temps Réel</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-2 bg-gray-700 rounded">
                <div className="text-blue-400 font-bold">4</div>
                <div className="text-gray-400 text-xs">Appels simultanés</div>
              </div>
              <div className="p-2 bg-gray-700 rounded">
                <div className="text-orange-400 font-bold">12</div>
                <div className="text-gray-400 text-xs">File d'attente</div>
              </div>
              <div className="p-2 bg-gray-700 rounded">
                <div className="text-green-400 font-bold">6</div>
                <div className="text-gray-400 text-xs">Agents libres</div>
              </div>
              <div className="p-2 bg-gray-700 rounded">
                <div className="text-purple-400 font-bold">3</div>
                <div className="text-gray-400 text-xs">RDV aujourd'hui</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center text-base lg:text-lg">
            <BarChart3 className="w-4 h-4 lg:w-5 lg:h-5 mr-2 flex-shrink-0" />
            <span className="truncate">Performance Aujourd'hui</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="truncate">Taux de réponse</span>
                <span className="text-green-400 ml-2">41.4%</span>
              </div>
              <Progress value={41.4} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="truncate">Taux de conversion</span>
                <span className="text-purple-400 ml-2">18.5% / 20%</span>
              </div>
              <Progress value={92.5} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="truncate">Objectif quotidien</span>
                <span className="text-blue-400 ml-2">73% complété</span>
              </div>
              <Progress value={73} className="h-2" />
              <div className="text-xs text-gray-400 mt-1">
                ETA fin: 16h30
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="font-medium mb-3">Top Performers</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="truncate">Emma Martin</span>
                <span className="text-green-400 ml-2 whitespace-nowrap">27.8% conversion</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="truncate">Sarah Dubois</span>
                <span className="text-blue-400 ml-2 whitespace-nowrap">89 appels</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="truncate">Marc Laurent</span>
                <span className="text-yellow-400 ml-2 whitespace-nowrap">4.9★ satisfaction</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CampaignMonitoring;
