import React from 'react';
import { Card, CardContent } from './ui/card';
import { Eye, Copy, Heart, Bookmark } from 'lucide-react';

const PromptCard = ({ prompt, onClick }) => {
  const formatStat = (num) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num;
  };

  return (
    <Card
      data-testid={`prompt-card-${prompt.slug}`}
      onClick={onClick}
      className="bg-gray-800/50 border-gray-700 hover:border-pink-500/50 transition-all cursor-pointer group backdrop-blur-sm overflow-hidden"
    >
      <CardContent className="p-0">
        {/* Image */}
        {prompt.resultImage ? (
          <div className="relative h-48 overflow-hidden">
            <img
              src={prompt.resultImage}
              alt={prompt.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />
          </div>
        ) : (
          <div className="h-48 bg-gradient-to-br from-pink-500/20 to-purple-600/20 flex items-center justify-center">
            <div className="text-6xl">💡</div>
          </div>
        )}
        
        {/* Content */}
        <div className="p-4">
          <div className="mb-2">
            <span className="text-xs text-pink-400 font-medium">{prompt.category}</span>
          </div>
          <h3 className="text-white font-semibold text-lg mb-2 line-clamp-2 group-hover:text-pink-400 transition-colors">
            {prompt.title}
          </h3>
          <p className="text-gray-400 text-sm line-clamp-2 mb-4">
            {prompt.content}
          </p>
          
          {/* Stats */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1" data-testid={`impressions-${prompt.slug}`}>
                <Eye size={14} />
                <span>{formatStat(prompt.stats.impressions)}</span>
              </div>
              <div className="flex items-center space-x-1" data-testid={`uses-${prompt.slug}`}>
                <Copy size={14} />
                <span>{formatStat(prompt.stats.uses)}</span>
              </div>
              <div className="flex items-center space-x-1" data-testid={`saved-${prompt.slug}`}>
                <Bookmark size={14} />
                <span>{formatStat(prompt.stats.saved)}</span>
              </div>
              <div className="flex items-center space-x-1" data-testid={`likes-${prompt.slug}`}>
                <Heart size={14} />
                <span>{formatStat(prompt.stats.likes)}</span>
              </div>
            </div>
          </div>
          
          {/* Author */}
          {prompt.authorUsername && (
            <div className="mt-3 text-xs text-gray-600">
              by {prompt.authorUsername}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PromptCard;