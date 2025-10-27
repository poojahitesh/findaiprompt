import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { Sparkles } from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AddPrompt = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [resultImage, setResultImage] = useState('');
  const [category, setCategory] = useState('General');
  const [loading, setLoading] = useState(false);

  const categories = ['Image', 'ChatGPT', 'Ads', 'SEO', 'Art', 'General'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await axios.post(
        `${API_URL}/prompts`,
        {
          title,
          content,
          resultImage: resultImage || null,
          category
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      
      toast.success('Prompt created successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create prompt');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-32 pb-12">
        <Card className="max-w-2xl mx-auto bg-gray-800/50 border-gray-700 backdrop-blur-sm">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Sparkles className="text-pink-400 mr-2" size={32} />
            </div>
            <CardTitle className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Create New Prompt
            </CardTitle>
            <CardDescription className="text-gray-400">
              Share your creative prompt with the community. SEO will be auto-generated!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="title" className="text-gray-300">Prompt Title *</Label>
                <Input
                  id="title"
                  data-testid="add-prompt-title-input"
                  type="text"
                  placeholder="e.g., Dreamy Portrait under Golden Sunlight"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400"
                />
              </div>
              
              <div>
                <Label htmlFor="content" className="text-gray-300">Prompt Content *</Label>
                <Textarea
                  id="content"
                  data-testid="add-prompt-content-input"
                  placeholder="Enter your detailed prompt here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  rows={6}
                  className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400"
                />
              </div>
              
              <div>
                <Label htmlFor="resultImage" className="text-gray-300">Result Image URL</Label>
                <Input
                  id="resultImage"
                  data-testid="add-prompt-image-input"
                  type="url"
                  placeholder="https://example.com/result-image.jpg"
                  value={resultImage}
                  onChange={(e) => setResultImage(e.target.value)}
                  className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400"
                />
                <p className="text-sm text-gray-500 mt-1">Optional: Add an image showing the result of this prompt</p>
              </div>
              
              <div>
                <Label htmlFor="category" className="text-gray-300">Category *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger data-testid="add-prompt-category-select" className="bg-gray-700/50 border-gray-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="bg-gray-700/30 p-4 rounded-lg">
                <p className="text-sm text-gray-400">
                  <strong className="text-pink-400">Auto-Generated:</strong> SEO metadata (slug, meta title, description, tags) will be automatically created from your title and content.
                </p>
              </div>
              
              <Button
                data-testid="add-prompt-submit-btn"
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full py-6"
              >
                {loading ? 'Creating...' : 'Create Prompt'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddPrompt;