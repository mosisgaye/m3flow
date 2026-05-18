
import React, { useState } from 'react';
import { Cpu, Search, BarChart3, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { VectorMetrics } from '@/types/knowledge';

interface VectorsTabProps {
  vectorMetrics: VectorMetrics;
}

const VectorsTab = ({ vectorMetrics }: VectorsTabProps) => {
  const [testQuery, setTestQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{id: number; text: string; score: number}>>([]);

  const handleTestSearch = () => {
    // Simulation de recherche sémantique
    const mockResults = [
      { id: 1, text: "Comment calculer les frais de facturation pour un client premium?", score: 0.95 },
      { id: 2, text: "Procédure de facturation mensuelle automatisée", score: 0.87 },
      { id: 3, text: "Gestion des remises et tarifications spéciales", score: 0.82 }
    ];
    setSearchResults(mockResults);
  };

  return (
    <div className="space-y-6">
      {/* Statistiques techniques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Cpu className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-2xl font-bold text-purple-400 mb-1">
              {vectorMetrics.totalVectors.toLocaleString()}
            </div>
            <div className="text-sm text-gray-400">Total Vecteurs</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <BarChart3 className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-2xl font-bold text-blue-400 mb-1">
              {vectorMetrics.dimensions.toLocaleString()}
            </div>
            <div className="text-sm text-gray-400">Dimensions</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Cpu className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-2xl font-bold text-green-400 mb-1">
              {vectorMetrics.storageSize}
            </div>
            <div className="text-sm text-gray-400">Taille Stockage</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Zap className="w-5 h-5 text-orange-400" />
            </div>
            <div className="text-2xl font-bold text-orange-400 mb-1">
              {vectorMetrics.avgSearchTime}
            </div>
            <div className="text-sm text-gray-400">Temps Recherche</div>
          </CardContent>
        </Card>
      </div>

      {/* Visualisation 3D placeholder */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            Visualisation des Embeddings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-900 rounded-lg p-8 text-center min-h-64 flex items-center justify-center">
            <div>
              <Cpu className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <p className="text-gray-400 mb-2">Représentation t-SNE des vecteurs</p>
              <p className="text-sm text-gray-500">
                Clustering automatique par similarité - Navigation interactive disponible
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test de recherche sémantique */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Search className="w-5 h-5 mr-2" />
            Test de Recherche Sémantique
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Entrez votre requête naturelle..."
              value={testQuery}
              onChange={(e) => setTestQuery(e.target.value)}
              className="bg-gray-700 border-gray-600 text-white flex-1"
            />
            <Button onClick={handleTestSearch} className="bg-purple-600 hover:bg-purple-700">
              Rechercher
            </Button>
          </div>

          {searchResults.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-white font-medium">Résultats avec scores de similarité :</h4>
              {searchResults.map((result) => (
                <div key={result.id} className="bg-gray-700 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-gray-300 flex-1">{result.text}</p>
                    <span className="text-green-400 font-medium ml-4">
                      {(result.score * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance index */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Performance Index</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-400">Performance globale</span>
            <span className="text-2xl font-bold text-green-400">{vectorMetrics.indexPerformance}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full" 
              style={{ width: `${vectorMetrics.indexPerformance}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Optimisations automatiques appliquées
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default VectorsTab;
