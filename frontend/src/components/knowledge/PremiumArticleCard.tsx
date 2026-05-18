
import React, { useState } from 'react';
import { 
  ExternalLink, 
  Copy, 
  Star, 
  Share2, 
  Clock, 
  User,
  Tag,
  Zap,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ArticleCard {
  id: string;
  title: string;
  description: string;
  category: 'Support' | 'Technique' | 'Procédures' | 'FAQ';
  urgency?: 'high' | 'medium' | 'low';
  popularity: number;
  isNew?: boolean;
  isFavorite?: boolean;
  tags: string[];
  lastUpdated: string;
  author: string;
  usageCount: number;
}

interface PremiumArticleCardProps {
  article: ArticleCard;
  onUse?: (articleId: string) => void;
  onFavorite?: (articleId: string) => void;
  onShare?: (articleId: string) => void;
  isConversationActive?: boolean;
}

const PremiumArticleCard: React.FC<PremiumArticleCardProps> = ({
  article,
  onUse,
  onFavorite,
  onShare,
  isConversationActive = false
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Support':
        return '🎧';
      case 'Technique':
        return '⚙️';
      case 'Procédures':
        return '📋';
      case 'FAQ':
        return '❓';
      default:
        return '📄';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Support':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Technique':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Procédures':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'FAQ':
        return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getUrgencyIndicator = (urgency?: string) => {
    if (urgency === 'high') {
      return <AlertCircle className="w-4 h-4 text-red-400" />;
    }
    return null;
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(`${article.title}\n\n${article.description}`);
      // Toast notification would go here
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <Card 
      className={`
        card-premium group cursor-pointer transition-all duration-200
        ${isConversationActive && article.category === 'Support' 
          ? 'ring-2 ring-primary/50 bg-success-subtle' 
          : ''
        }
        ${article.isNew ? 'border-l-4 border-l-primary' : ''}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="text-2xl">
              {getCategoryIcon(article.category)}
            </div>
            <div className="flex items-center gap-2">
              <Badge 
                variant="outline"
                className={`text-xs ${getCategoryColor(article.category)}`}
              >
                {article.category}
              </Badge>
              {article.isNew && (
                <Badge className="bg-primary text-primary-foreground text-xs px-2 animate-pulse">
                  Nouveau
                </Badge>
              )}
              {getUrgencyIndicator(article.urgency)}
            </div>
          </div>

          {/* Quick Actions - Visible on Hover */}
          <div className={`
            flex items-center gap-1 transition-opacity duration-200
            ${isHovered ? 'opacity-100' : 'opacity-0'}
          `}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onFavorite?.(article.id)}
              className="h-8 w-8 p-0"
            >
              <Star className={`w-4 h-4 ${article.isFavorite ? 'fill-yellow-400 text-yellow-400' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={copyToClipboard}
              className="h-8 w-8 p-0"
            >
              <Copy className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onShare?.(article.id)}
              className="h-8 w-8 p-0"
            >
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-h3 mb-2 group-hover:text-primary transition-colors">
          {article.title}
        </h3>

        {/* Description */}
        <p className="text-body text-muted-foreground mb-4 line-clamp-2">
          {article.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {article.tags.slice(0, 3).map((tag, index) => (
            <div
              key={index}
              className="flex items-center gap-1 px-2 py-1 bg-muted rounded-md text-small"
            >
              <Tag className="w-3 h-3" />
              <span>{tag}</span>
            </div>
          ))}
          {article.tags.length > 3 && (
            <span className="text-small text-muted-foreground">
              +{article.tags.length - 3} autres
            </span>
          )}
        </div>

        {/* Metadata */}
        <div className="flex items-center justify-between text-small text-muted-foreground mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span>{article.author}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{article.lastUpdated}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3" />
            <span>{article.usageCount} utilisations</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => onUse?.(article.id)}
            className="flex-1 animate-button-hover"
            size="sm"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Utiliser
          </Button>
          
          {isConversationActive && (
            <Button
              variant="outline"
              size="sm"
              className="animate-button-hover"
            >
              Partager client
            </Button>
          )}
        </div>

        {/* Popularity Indicator */}
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-small text-muted-foreground">Popularité</span>
            <div className="flex items-center gap-2">
              <div className="w-16 h-1 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${article.popularity}%` }}
                />
              </div>
              <span className="text-small font-medium">{article.popularity}%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PremiumArticleCard;
