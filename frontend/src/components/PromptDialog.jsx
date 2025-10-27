import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import { Copy, ExternalLink, Heart, Bookmark } from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PromptDialog = ({ prompt, isOpen, onClose, isLoggedIn }) => {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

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

  const handleLike = () => {
    if (!liked) {
      setLiked(true);
      updateStats('likes');
      toast.success('Liked!');
    }
  };

  const handleSave = () => {
    if (!saved) {
      setSaved(true);
      updateStats('saved');
      toast.success('Saved!');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent data-testid="prompt-dialog" className="bg-gray-800 border-gray-700 text-white max-w-2xl">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-2xl font-bold mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                {prompt.title}
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                <Badge className="bg-pink-500/20 text-pink-400 border-pink-500/50">
                  {prompt.category}
                </Badge>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        {/* Result Image */}
        {prompt.resultImage && (
          <div className="rounded-lg overflow-hidden mb-4">
            <img
              src={prompt.resultImage}
              alt={prompt.title}
              className="w-full h-64 object-cover"
            />
          </div>
        )}
        
        {/* Prompt Content */}
        <div className="bg-gray-900/50 p-4 rounded-lg mb-4">
          <p className="text-gray-300 whitespace-pre-wrap" data-testid="prompt-content">
            {displayContent}
          </p>
          {!isLoggedIn && (
            <div className="mt-4 text-center">
              <Button
                data-testid="dialog-login-btn"
                onClick={() => {
                  onClose();
                  navigate('/login');
                }}
                className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full"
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
                  className="bg-green-600 hover:bg-green-700 text-white rounded-full"
                >
                  <ExternalLink size={16} className="mr-2" />
                  Send to ChatGPT
                </Button>
                <Button
                  data-testid="send-gemini-btn"
                  onClick={handleSendToGemini}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-full"
                >
                  <ExternalLink size={16} className="mr-2" />
                  Copy & Send to Gemini
                </Button>
              </div>
              
              <Button
                data-testid="copy-prompt-btn"
                onClick={handleCopy}
                variant="outline"
                className="w-full border-gray-600 text-white hover:bg-gray-700 rounded-full"
              >
                <Copy size={16} className="mr-2" />
                Copy Prompt
              </Button>
            </div>
            
            {/* Like & Save */}
            <div className="flex space-x-3 pt-4 border-t border-gray-700">
              <Button
                data-testid="like-btn"
                onClick={handleLike}
                variant="ghost"
                className={`flex-1 ${liked ? 'text-pink-500' : 'text-gray-400'} hover:text-pink-500`}
              >
                <Heart size={18} className="mr-2" fill={liked ? 'currentColor' : 'none'} />
                {liked ? 'Liked' : 'Like'}
              </Button>
              <Button
                data-testid="save-btn"
                onClick={handleSave}
                variant="ghost"
                className={`flex-1 ${saved ? 'text-purple-500' : 'text-gray-400'} hover:text-purple-500`}
              >
                <Bookmark size={18} className="mr-2" fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved' : 'Save'}
              </Button>
            </div>
          </>
        )}
        
        {/* Tags */}
        {prompt.tags && prompt.tags.length > 0 && (
          <div className="pt-4 border-t border-gray-700">
            <p className="text-sm text-gray-500 mb-2">Tags:</p>
            <div className="flex flex-wrap gap-2">
              {prompt.tags.map((tag, index) => (
                <span
                  key={index}
                  className="text-xs bg-gray-700/50 text-gray-300 px-3 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PromptDialog;