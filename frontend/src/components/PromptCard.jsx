import React from 'react';
import { Card, CardContent } from './ui/card';
import { Eye, Copy, Heart, Bookmark } from 'lucide-react';

const PromptCard = ({ prompt, onClick }) => {
  const formatStat = (num) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num;
  };

  const primaryCategory = prompt.categories?.[0] || 'General';

  return (
    <Card
      data-testid={`prompt-card-${prompt.slug}`}
      onClick={onClick}
      className="bg-[#1a1a2e]/60 border-[#2d2d44] hover:border-pink-500/50 transition-all cursor-pointer group backdrop-blur-sm overflow-hidden hover:shadow-lg hover:shadow-pink-500/20"
    >
      <CardContent className="p-0">
        {/* Image */}
        {prompt.resultImage ? (
          <div className="relative h-56 overflow-hidden">
            <img
              src={prompt.resultImage}
              alt={prompt.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-transparent to-transparent" />
            
            {/* Category Badge on Image */}
            <div className="absolute top-3 left-3">
              <span className="bg-gradient-to-r from-pink-500/90 to-purple-600/90 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full font-medium">
                {primaryCategory}
              </span>
            </div>
          </div>
        ) : (
          <div className="h-56 bg-gradient-to-br from-pink-500/10 to-purple-600/10 flex items-center justify-center relative">
            <div className="text-7xl">💡</div>
            <div className="absolute top-3 left-3">
              <span className="bg-gradient-to-r from-pink-500/90 to-purple-600/90 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full font-medium">
                {primaryCategory}
              </span>
            </div>
          </div>
        )}
        
        {/* Content */}
        <div className="p-4">
          <h3 className="text-white font-semibold text-lg mb-2 line-clamp-2 group-hover:text-pink-400 transition-colors" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            {prompt.title}
          </h3>
          <p className="text-gray-400 text-sm line-clamp-2 mb-4">
            {prompt.content}
          </p>
          
          {/* Stats */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1" data-testid={`impressions-${prompt.slug}`}>
                <Eye size={15} className="text-blue-400" />
                <span>{formatStat(prompt.stats.impressions)}</span>
              </div>
              <div className="flex items-center space-x-1" data-testid={`uses-${prompt.slug}`}>
                <Copy size={15} className="text-green-400" />
                <span>{formatStat(prompt.stats.uses)}</span>
              </div>
              <div className="flex items-center space-x-1" data-testid={`saved-${prompt.slug}`}>
                <Bookmark size={15} className="text-yellow-400" />
                <span>{formatStat(prompt.stats.saved)}</span>
              </div>
              <div className="flex items-center space-x-1" data-testid={`likes-${prompt.slug}`}>
                <Heart size={15} className="text-pink-400" />
                <span>{formatStat(prompt.stats.likes)}</span>
              </div>
            </div>
          </div>
          
          {/* Author */}
          {prompt.authorUsername && (
            <div className="mt-3 text-xs text-gray-600">
              by <span className="text-pink-400">{prompt.authorUsername}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PromptCard;