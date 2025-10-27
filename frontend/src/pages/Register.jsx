import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { toast } from 'sonner';
import { Upload, Loader2 } from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Register = () => {
  const navigate = useNavigate();
  const { register, updateProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [username, setUsername] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [instagramUsername, setInstagramUsername] = useState('');
  const [gender, setGender] = useState('');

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
      
      setProfilePicture(response.data.image_url);
      toast.success('Image uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleStep1Submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await register(email, password);
      setStep(2);
      toast.success('Account created! Please complete your profile.');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await updateProfile({
        username,
        profilePicture: profilePicture || null,
        instagramUsername: instagramUsername || null,
        gender: gender || null
      });
      toast.success('Profile updated successfully!');
      navigate('/');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#16213e] flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-[#1a1a2e]/80 border-[#2d2d44] backdrop-blur-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            {step === 1 ? 'Create Account' : 'Complete Profile'}
          </CardTitle>
          <CardDescription className="text-gray-400">
            {step === 1 ? 'Join the prompt community' : 'Tell us about yourself'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 ? (
            <form onSubmit={handleStep1Submit} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-gray-300">Email</Label>
                <Input
                  id="email"
                  data-testid="register-email-input"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-[#0a0a0f]/50 border-[#2d2d44] text-white placeholder-gray-500"
                />
              </div>
              <div>
                <Label htmlFor="password" className="text-gray-300">Password</Label>
                <Input
                  id="password"
                  data-testid="register-password-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="bg-[#0a0a0f]/50 border-[#2d2d44] text-white placeholder-gray-500"
                />
              </div>
              <Button
                data-testid="register-step1-submit-btn"
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:from-pink-600 hover:via-purple-700 hover:to-indigo-700 text-white rounded-full py-6 font-medium"
              >
                {loading ? 'Creating...' : 'Continue'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleStep2Submit} className="space-y-4">
              <div className="flex flex-col items-center mb-4">
                <Avatar className="w-24 h-24 mb-4 border-2 border-pink-500">
                  <AvatarImage src={profilePicture} alt="Profile" />
                  <AvatarFallback className="bg-gradient-to-r from-pink-500 to-purple-600 text-white text-2xl">
                    {username ? username[0].toUpperCase() : '?'}
                  </AvatarFallback>
                </Avatar>
                <label htmlFor="profile-upload" className="cursor-pointer">
                  <div className="flex items-center space-x-2 text-pink-400 hover:text-pink-300 transition-colors">
                    {uploadingImage ? (
                      <Loader2 className="animate-spin" size={18} />
                    ) : (
                      <Upload size={18} />
                    )}
                    <span className="text-sm font-medium">
                      {uploadingImage ? 'Uploading...' : 'Upload Photo'}
                    </span>
                  </div>
                  <input
                    id="profile-upload"
                    data-testid="register-profile-pic-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              
              <div>
                <Label htmlFor="username" className="text-gray-300">Username *</Label>
                <Input
                  id="username"
                  data-testid="register-username-input"
                  type="text"
                  placeholder="johndoe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="bg-[#0a0a0f]/50 border-[#2d2d44] text-white placeholder-gray-500"
                />
              </div>
              
              <div>
                <Label htmlFor="instagram" className="text-gray-300">Instagram Username</Label>
                <Input
                  id="instagram"
                  data-testid="register-instagram-input"
                  type="text"
                  placeholder="@johndoe"
                  value={instagramUsername}
                  onChange={(e) => setInstagramUsername(e.target.value)}
                  className="bg-[#0a0a0f]/50 border-[#2d2d44] text-white placeholder-gray-500"
                />
              </div>
              
              <div>
                <Label htmlFor="gender" className="text-gray-300">Gender</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger data-testid="register-gender-select" className="bg-[#0a0a0f]/50 border-[#2d2d44] text-white">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a2e] border-[#2d2d44]">
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                    <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button
                data-testid="register-step2-submit-btn"
                type="submit"
                disabled={loading || uploadingImage}
                className="w-full bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:from-pink-600 hover:via-purple-700 hover:to-indigo-700 text-white rounded-full py-6 font-medium"
              >
                {loading ? 'Saving...' : 'Complete Registration'}
              </Button>
            </form>
          )}
          
          {step === 1 && (
            <div className="mt-6 text-center">
              <p className="text-gray-400">
                Already have an account?{' '}
                <button
                  data-testid="goto-login-btn"
                  onClick={() => navigate('/login')}
                  className="text-pink-400 hover:text-pink-300 font-medium"
                >
                  Login
                </button>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Register;