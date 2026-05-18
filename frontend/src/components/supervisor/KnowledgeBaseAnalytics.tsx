
import React from 'react';
import { Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface KnowledgeBaseData {
  totalArticles: number;
  dailyQueries: number;
  aiAccuracy: number;
  popularArticles: Array<{
    title: string;
    usage: number;
    category: string;
  }>;
}

interface KnowledgeBaseAnalyticsProps {
  knowledgeBase: KnowledgeBaseData;
}

const KnowledgeBaseAnalytics: React.FC<KnowledgeBaseAnalyticsProps> = ({ knowledgeBase }) => {
  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Search className="w-5 h-5 mr-2" />
          Analytics Knowledge Base
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">
              {knowledgeBase.totalArticles}
            </div>
            <div className="text-xs text-gray-400">Articles</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">
              {knowledgeBase.dailyQueries.toLocaleString()}
            </div>
            <div className="text-xs text-gray-400">Requêtes/jour</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-400">
              {knowledgeBase.aiAccuracy}%
            </div>
            <div className="text-xs text-gray-400">Précision IA</div>
          </div>
        </div>

        <h4 className="font-medium mb-3">Articles Populaires</h4>
        <div className="space-y-2">
          {knowledgeBase.popularArticles.map((article, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-gray-700 rounded">
              <div>
                <p className="text-sm font-medium">{article.title}</p>
                <p className="text-xs text-gray-400">{article.category}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-blue-400">
                  {article.usage}
                </p>
                <p className="text-xs text-gray-400">utilisations</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default KnowledgeBaseAnalytics;
