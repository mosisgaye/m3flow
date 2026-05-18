
import React from 'react';
import { TrendingUp, Target, Users, CheckCircle, BarChart3, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RAGMetrics } from '@/types/knowledge';

interface AnalyticsTabProps {
  ragMetrics: RAGMetrics;
}

const AnalyticsTab = ({ ragMetrics }: AnalyticsTabProps) => {
  const categoryLabels = {
    billing: 'Facturation',
    support: 'Support',
    technical: 'Technique',
    training: 'Formation',
    legal: 'Légal'
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 95) return 'text-green-400';
    if (score >= 90) return 'text-blue-400';
    if (score >= 85) return 'text-orange-400';
    return 'text-red-400';
  };

  const getPerformanceLabel = (score: number) => {
    if (score >= 95) return 'Excellent';
    if (score >= 90) return 'Très bon';
    if (score >= 85) return 'Bon';
    return 'À améliorer';
  };

  return (
    <div className="space-y-6">
      {/* KPIs Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-5 h-5 text-blue-400" />
              <div className="flex items-center text-green-400 text-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                +{ragMetrics.queriesPerformance.trend}%
              </div>
            </div>
            <div className="text-2xl font-bold text-blue-400 mb-1">
              {ragMetrics.queriesPerformance.avgResponseTime}
            </div>
            <div className="text-sm text-gray-400 mb-1">Temps Moyen Réponse</div>
            <div className="text-xs text-gray-500">
              P95: {ragMetrics.queriesPerformance.p95}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between mb-2">
              <Target className="w-5 h-5 text-green-400" />
              <div className="flex items-center text-green-400 text-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                +{ragMetrics.accuracyScore.trend}%
              </div>
            </div>
            <div className="text-2xl font-bold text-green-400 mb-1">
              {ragMetrics.accuracyScore.overall}%
            </div>
            <div className="text-sm text-gray-400 mb-1">Précision Globale</div>
            <div className="text-xs text-gray-500">Amélioration continue</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-5 h-5 text-orange-400" />
              <div className="flex items-center text-green-400 text-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                +{ragMetrics.coverageRate.trend}%
              </div>
            </div>
            <div className="text-2xl font-bold text-orange-400 mb-1">
              {ragMetrics.coverageRate.questionsAnswered}%
            </div>
            <div className="text-sm text-gray-400 mb-1">Questions Répondues</div>
            <div className="text-xs text-gray-500">Taux de couverture</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4 lg:p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-5 h-5 text-purple-400" />
              <div className="flex items-center text-green-400 text-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                +{ragMetrics.userSatisfaction.trend}
              </div>
            </div>
            <div className="text-2xl font-bold text-purple-400 mb-1">
              {ragMetrics.userSatisfaction.rating}/5
            </div>
            <div className="text-sm text-gray-400 mb-1">Satisfaction Utilisateur</div>
            <div className="text-xs text-gray-500">
              {ragMetrics.userSatisfaction.totalFeedbacks} feedbacks
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Précision par Catégorie */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            Précision par Catégorie
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(ragMetrics.accuracyScore.byCategory).map(([category, score]) => (
              <div key={category} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-gray-300 min-w-24">
                    {categoryLabels[category as keyof typeof categoryLabels]}
                  </span>
                  <div className="flex-1 bg-gray-700 rounded-full h-2 min-w-32">
                    <div 
                      className={`h-2 rounded-full ${score >= 95 ? 'bg-green-500' : score >= 90 ? 'bg-blue-500' : score >= 85 ? 'bg-orange-500' : 'bg-red-500'}`}
                      style={{ width: `${score}%` }}
                    ></div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`font-bold ${getPerformanceColor(score)}`}>
                    {score}%
                  </span>
                  <Badge variant="outline" className={`text-xs ${getPerformanceColor(score)} border-current`}>
                    {getPerformanceLabel(score)}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Documents Top Performers */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Documents Top Performers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
              <div>
                <h4 className="text-white font-medium">Guide facturation 2024.pdf</h4>
                <p className="text-sm text-gray-400">127 utilisations • 95% précision</p>
              </div>
              <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
                Top Performer
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
              <div>
                <h4 className="text-white font-medium">Formation Nouveaux Agents.pdf</h4>
                <p className="text-sm text-gray-400">56 utilisations • 90% précision</p>
              </div>
              <Badge variant="outline" className="text-blue-400 border-blue-500/20">
                Populaire
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg">
              <div>
                <h4 className="text-white font-medium">API Documentation v2.0.md</h4>
                <p className="text-sm text-gray-400">89 utilisations • 88% précision</p>
              </div>
              <Badge variant="outline" className="text-orange-400 border-orange-500/20">
                À améliorer
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gap Analysis */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Analyse des Lacunes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p className="text-gray-400 mb-4">
              Sujets émergents détectés automatiquement nécessitant une attention :
            </p>
            {ragMetrics.coverageRate.gapAnalysis.map((gap, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <span className="text-gray-300">{gap}</span>
                <Badge variant="outline" className="text-yellow-400 border-yellow-500/20">
                  Lacune identifiée
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Modèles */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Performance Modèles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-700 rounded-lg p-4">
            <h4 className="text-white font-medium mb-3">OpenAI text-embedding-3-large</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <span className="text-gray-400 text-sm">Précision</span>
                <div className="text-lg font-bold text-green-400">94%</div>
              </div>
              <div>
                <span className="text-gray-400 text-sm">Vitesse</span>
                <div className="text-lg font-bold text-blue-400">0.8s</div>
              </div>
              <div>
                <span className="text-gray-400 text-sm">Coût/1K</span>
                <div className="text-lg font-bold text-orange-400">$0.13</div>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-3">
              Recommandations optimisation coût/performance disponibles
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsTab;
