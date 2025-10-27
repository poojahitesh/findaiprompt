import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import PromptCard from '../components/PromptCard';
import PromptDialog from '../components/PromptDialog';
import { Search } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Home = () => {
  const { user } = useAuth();
  const [prompts, setPrompts] = useState([]);
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState(['All']);
  const [filterCategory, setFilterCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchPrompts();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      setCategories(response.data.categories);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchPrompts = async () => {
    try {
      const response = await axios.get(`${API_URL}/prompts`);
      setPrompts(response.data);
    } catch (error) {
      console.error('Failed to fetch prompts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPrompts = prompts.filter(prompt => {
    const matchesSearch = prompt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prompt.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'All' || prompt.categories.includes(filterCategory);
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#16213e]">
      <Navbar />
      
      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-32 pb-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            What will you <span className="bg-gradient-to-r from-pink-400 via-purple-500 to-indigo-500 bg-clip-text text-transparent">make</span> today?
          </h1>
          
          {/* Search Bar */}
          <div className="max-w-3xl mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={22} />
              <Input
                data-testid="search-input"
                type="text"
                placeholder="Search for prompts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-14 py-7 bg-[#1a1a2e]/80 border-[#2d2d44] text-white placeholder-gray-400 rounded-2xl backdrop-blur-sm text-lg focus:border-pink-500/50 transition-all"
              />
            </div>
          </div>
          
          {/* Categories */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map(cat => (
              <Button
                key={cat}
                data-testid={`category-${cat.toLowerCase()}-btn`}
                onClick={() => setFilterCategory(cat)}
                variant={filterCategory === cat ? "default" : "outline"}
                className={`rounded-full px-6 py-2 transition-all font-medium ${
                  filterCategory === cat
                    ? 'bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 text-white border-none shadow-lg shadow-pink-500/30'
                    : 'bg-[#1a1a2e]/60 text-gray-300 border-[#2d2d44] hover:bg-[#2d2d44]/60 hover:border-pink-500/30'
                }`}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>
        
        {/* Explore Prompts Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Explore Prompts
          </h2>
        </div>
        
        {/* Prompts Grid */}
        {loading ? (
          <div className="text-center text-gray-400 py-20">Loading prompts...</div>
        ) : filteredPrompts.length === 0 ? (
          <div className="text-center text-gray-400 py-20">No prompts found</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="prompts-grid">
            {filteredPrompts.map(prompt => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                onClick={() => setSelectedPrompt(prompt)}
              />
            ))}
          </div>
        )}
      </div>
      
      {/* Prompt Dialog */}
      {selectedPrompt && (
        <PromptDialog
          prompt={selectedPrompt}
          isOpen={!!selectedPrompt}
          onClose={() => setSelectedPrompt(null)}
          isLoggedIn={!!user}
        />
      )}
    </div>
  );
};

export default Home;