import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { Sparkles, Upload, X, Loader2, Plus } from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AddPrompt = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [resultImage, setResultImage] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(['General']);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      const cats = response.data.categories.filter(c => c !== 'All');
      setAvailableCategories(cats);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }
    
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await axios.post(`${API_URL}/upload/image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setResultImage(response.data.image_url);
      toast.success('Image uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const toggleCategory = (category) => {
    if (selectedCategories.includes(category)) {
      if (selectedCategories.length === 1) {
        toast.error('At least one category must be selected');
        return;
      }
      setSelectedCategories(selectedCategories.filter(c => c !== category));
    } else {
      if (selectedCategories.length >= 5) {
        toast.error('Maximum 5 categories allowed');
        return;
      }
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const handleAddCategory = () => {
    if (!newCategory.trim()) {
      toast.error('Category name cannot be empty');
      return;
    }
    
    const trimmedCategory = newCategory.trim();
    
    if (availableCategories.includes(trimmedCategory)) {
      toast.error('Category already exists');
      return;
    }
    
    if (selectedCategories.length >= 5) {
      toast.error('Maximum 5 categories allowed');
      return;
    }
    
    setAvailableCategories([...availableCategories, trimmedCategory]);
    setSelectedCategories([...selectedCategories, trimmedCategory]);
    setNewCategory('');
    setShowAddCategory(false);
    toast.success('Category added!');
  };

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
          categories: selectedCategories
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
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#16213e]">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-32 pb-12">
        <Card className="max-w-2xl mx-auto bg-[#1a1a2e]/80 border-[#2d2d44] backdrop-blur-sm">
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
                  className="bg-[#0a0a0f]/50 border-[#2d2d44] text-white placeholder-gray-500"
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
                  className="bg-[#0a0a0f]/50 border-[#2d2d44] text-white placeholder-gray-500"
                />
              </div>
              
              <div>
                <Label className="text-gray-300 mb-2 block">Result Image</Label>
                {resultImage ? (
                  <div className="relative">
                    <img src={resultImage} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => setResultImage('')}
                      className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ) : (
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <div className="border-2 border-dashed border-[#2d2d44] rounded-lg p-8 text-center hover:border-pink-500/50 transition-colors">
                      {uploadingImage ? (
                        <Loader2 className="animate-spin mx-auto mb-2 text-pink-400" size={32} />
                      ) : (
                        <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                      )}
                      <p className="text-gray-400">
                        {uploadingImage ? 'Uploading...' : 'Click to upload image'}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">Max 5MB</p>
                    </div>
                    <input
                      id="image-upload"
                      data-testid="add-prompt-image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              
              <div>
                <Label className="text-gray-300 mb-2 block">Categories * (Max 5)</Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {availableCategories.map(cat => (
                    <Badge
                      key={cat}
                      data-testid={`category-badge-${cat.toLowerCase()}`}
                      onClick={() => toggleCategory(cat)}
                      className={`cursor-pointer transition-all ${
                        selectedCategories.includes(cat)
                          ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-none'
                          : 'bg-[#0a0a0f]/50 text-gray-400 border-[#2d2d44] hover:bg-[#2d2d44]/50'
                      }`}
                    >
                      {cat}
                      {selectedCategories.includes(cat) && (
                        <X size={14} className="ml-1" />
                      )}
                    </Badge>
                  ))}
                </div>
                
                {showAddCategory ? (
                  <div className="flex gap-2">
                    <Input
                      data-testid="new-category-input"
                      type="text"
                      placeholder="New category name"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCategory())}
                      className="bg-[#0a0a0f]/50 border-[#2d2d44] text-white placeholder-gray-500"
                    />
                    <Button
                      data-testid="add-category-confirm-btn"
                      type="button"
                      onClick={handleAddCategory}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Add
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setShowAddCategory(false)}
                      variant="outline"
                      className="border-[#2d2d44] text-gray-400"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    data-testid="add-category-btn"
                    type="button"
                    onClick={() => setShowAddCategory(true)}
                    variant="outline"
                    className="border-[#2d2d44] text-pink-400 hover:bg-[#2d2d44]/50"
                  >
                    <Plus size={16} className="mr-2" />
                    Add Custom Category
                  </Button>
                )}
                
                <p className="text-sm text-gray-500 mt-2">
                  Selected: {selectedCategories.join(', ')}
                </p>
              </div>
              
              <div className="bg-[#0a0a0f]/30 p-4 rounded-lg">
                <p className="text-sm text-gray-400">
                  <strong className="text-pink-400">Auto-Generated:</strong> SEO metadata (slug, meta title, description, tags) will be automatically created from your title and content.
                </p>
              </div>
              
              <Button
                data-testid="add-prompt-submit-btn"
                type="submit"
                disabled={loading || uploadingImage}
                className="w-full bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:from-pink-600 hover:via-purple-700 hover:to-indigo-700 text-white rounded-full py-6 font-medium"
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