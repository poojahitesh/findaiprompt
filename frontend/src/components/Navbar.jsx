import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Plus, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-md border-b border-gray-800">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div
            onClick={() => navigate('/')}
            className="cursor-pointer flex items-center space-x-2"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-xl">P</span>
            </div>
            <span className="text-white text-xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              PromptHub
            </span>
          </div>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Button
                  data-testid="add-prompt-nav-btn"
                  onClick={() => navigate('/add-prompt')}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full"
                >
                  <Plus size={18} className="mr-2" />
                  Add Prompt
                </Button>
                
                <DropdownMenu>
                  <DropdownMenuTrigger data-testid="user-menu-trigger">
                    <Avatar className="cursor-pointer border-2 border-pink-500">
                      <AvatarImage src={user.profilePicture} alt={user.username} />
                      <AvatarFallback className="bg-gradient-to-r from-pink-500 to-purple-600 text-white">
                        {user.username ? user.username[0].toUpperCase() : user.email[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-gray-800 border-gray-700">
                    <DropdownMenuItem className="text-gray-300">
                      <User size={16} className="mr-2" />
                      {user.username || user.email}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      data-testid="logout-btn"
                      onClick={handleLogout}
                      className="text-pink-400 cursor-pointer"
                    >
                      <LogOut size={16} className="mr-2" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Button
                  data-testid="nav-login-btn"
                  onClick={() => navigate('/login')}
                  variant="outline"
                  className="border-gray-600 text-white hover:bg-gray-800 rounded-full"
                >
                  Login
                </Button>
                <Button
                  data-testid="nav-register-btn"
                  onClick={() => navigate('/register')}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-full"
                >
                  Sign Up
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;