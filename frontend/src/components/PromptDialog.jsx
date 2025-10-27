import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import { Copy, ExternalLink, Heart, Bookmark, Share2, ZoomIn, X } from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PromptDialog = ({ prompt, isOpen, onClose, isLoggedIn }) => {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(prompt.stats.likes);
  const [saveCount, setSaveCount] = useState(prompt.stats.saved);
  const [showZoom, setShowZoom] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  const displayContent = isLoggedIn
    ? prompt.content
    : prompt.content.substring(0, Math.floor(prompt.content.length / 2)) + '...';

  const updateStats = async (statType) => {
    try {
      await axios.put(`${API_URL}/prompts/${prompt.id}/stats`, {
        [statType]: 1
      });
    } catch (error) {
      console.error('Failed to update stats:', error);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt.content);
    toast.success('Prompt copied to clipboard!');
    updateStats('uses');
  };

  const handleSendToChatGPT = () => {
    const url = `https://chat.openai.com/?q=${encodeURIComponent(prompt.content)}`;
    window.open(url, '_blank');
    updateStats('uses');
  };

  const handleSendToGemini = () => {
    navigator.clipboard.writeText(prompt.content);
    toast.success('Prompt copied! Opening Gemini...');
    window.open('https://gemini.google.com/', '_blank');
    updateStats('uses');
  };

  const handleShare = async () => {
    const shareData = {
      title: prompt.title,
      text: prompt.metaDescription,
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        toast.success('Shared successfully!');
      } else {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
      }
    }
  };

  const handleLike = () => {
    if (!liked) {
      setIsLiking(true);
      setLiked(true);
      setLikeCount(prev => prev + 1);
      updateStats('likes');
      toast.success('Liked!');
      setTimeout(() => setIsLiking(false), 600);
    }
  };

  const handleSave = () => {
    if (!saved) {
      setSaved(true);
      setSaveCount(prev => prev + 1);
      updateStats('saved');
      toast.success('Saved!');
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent data-testid="prompt-dialog" className="bg-[#1a1a2e] border-[#2d2d44] text-white max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <DialogTitle className="text-2xl font-bold mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  {prompt.title}
                </DialogTitle>
                <DialogDescription className="flex flex-wrap gap-2">
                  {prompt.categories.map(cat => (
                    <Badge key={cat} className="bg-gradient-to-r from-pink-500/20 to-purple-600/20 text-pink-400 border-pink-500/50">
                      {cat}
                    </Badge>
                  ))}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          
          {/* Result Image */}
          {prompt.resultImage && (
            <div className="relative rounded-lg overflow-hidden mb-4 group">
              <img
                src={prompt.resultImage}
                alt={prompt.title}
                className="w-full h-80 object-cover"
              />
              <button
                data-testid="zoom-btn"
                onClick={() => setShowZoom(true)}
                className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white rounded-full p-3 transition-all opacity-0 group-hover:opacity-100"
              >
                <ZoomIn size={20} />
              </button>
            </div>
          )}
          
          {/* Prompt Content */}
          <div className="bg-[#0a0a0f]/50 p-5 rounded-lg mb-4 border border-[#2d2d44]">
            <p className="text-gray-300 whitespace-pre-wrap leading-relaxed" data-testid="prompt-content">
              {displayContent}
            </p>
            {!isLoggedIn && (
              <div className="mt-6 text-center">
                <Button
                  data-testid="dialog-login-btn"
                  onClick={() => {
                    onClose();
                    navigate('/login');
                  }}
                  className="bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:from-pink-600 hover:via-purple-700 hover:to-indigo-700 text-white rounded-full px-8 py-6 font-medium"
                >
                  Login to View Full Prompt
                </Button>
              </div>
            )}
          </div>
          
          {isLoggedIn && (
            <>
              {/* Action Buttons */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    data-testid="send-chatgpt-btn"
                    onClick={handleSendToChatGPT}
                    className="bg-green-600 hover:bg-green-700 text-white rounded-full font-medium"
                  >
                    <ExternalLink size={16} className="mr-2" />
                    Send to ChatGPT
                  </Button>
                  <Button
                    data-testid="send-gemini-btn"
                    onClick={handleSendToGemini}
                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-full font-medium"
                  >
                    <ExternalLink size={16} className="mr-2" />
                    Copy & Send to Gemini
                  </Button>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    data-testid="copy-prompt-btn"
                    onClick={handleCopy}
                    variant="outline"
                    className="border-[#2d2d44] text-white hover:bg-[#2d2d44]/50 rounded-full font-medium"
                  >
                    <Copy size={16} className="mr-2" />
                    Copy Prompt
                  </Button>
                  <Button
                    data-testid="share-btn"
                    onClick={handleShare}
                    variant="outline"
                    className="border-[#2d2d44] text-white hover:bg-[#2d2d44]/50 rounded-full font-medium"
                  >
                    <Share2 size={16} className="mr-2" />
                    Share
                  </Button>
                </div>
              </div>
              
              {/* Like & Save with Counts */}
              <div className="flex gap-3 pt-4 border-t border-[#2d2d44]">
                <Button
                  data-testid="like-btn"
                  onClick={handleLike}
                  variant="ghost"
                  className={`flex-1 flex items-center justify-center gap-2 ${liked ? 'text-pink-500' : 'text-gray-400'} hover:text-pink-500 transition-all ${
                    isLiking ? 'animate-pulse scale-110' : ''
                  }`}
                >
                  <Heart 
                    size={20} 
                    fill={liked ? 'currentColor' : 'none'}
                    className={isLiking ? 'animate-ping' : ''}
                  />
                  <span className="font-medium">{likeCount}</span>
                  <span>{liked ? 'Liked' : 'Like'}</span>
                </Button>
                <Button
                  data-testid="save-btn"
                  onClick={handleSave}
                  variant="ghost"
                  className={`flex-1 flex items-center justify-center gap-2 ${saved ? 'text-purple-500' : 'text-gray-400'} hover:text-purple-500`}
                >
                  <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} />
                  <span className="font-medium">{saveCount}</span>
                  <span>{saved ? 'Saved' : 'Save'}</span>
                </Button>
              </div>
            </>
          )}
          
          {/* Tags */}
          {prompt.tags && prompt.tags.length > 0 && (
            <div className="pt-4 border-t border-[#2d2d44]">
              <p className="text-sm text-gray-500 mb-3">Tags:</p>
              <div className="flex flex-wrap gap-2">
                {prompt.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="text-xs bg-[#0a0a0f]/50 text-gray-400 px-3 py-1 rounded-full border border-[#2d2d44]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Zoom Modal */}
      {showZoom && prompt.resultImage && (
        <div 
          data-testid="zoom-modal"
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
          onClick={() => setShowZoom(false)}
        >
          <button
            onClick={() => setShowZoom(false)}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-all"
          >
            <X size={24} />
          </button>
          <img
            src={prompt.resultImage}
            alt={prompt.title}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};

export default PromptDialog;