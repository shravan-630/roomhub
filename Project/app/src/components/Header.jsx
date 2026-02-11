import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, LogOut, PlusCircle, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext.jsx';
import { Button } from '@/components/ui/button.jsx';
import { useToast } from '@/components/ui/use-toast';
const Header = () => {
  const {
    isAuthenticated,
    userType,
    logout
  } = useAuth();
  const navigate = useNavigate();
  const {
    toast
  } = useToast();
  const handleLogout = () => {
    logout();
    navigate('/');
    toast({
      title: 'Logged out successfully',
      description: 'See you again soon!'
    });
  };
  return <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <Home className="w-6 h-6 text-teal-600" />
            <span className="text-xl font-bold text-gray-900">Room Hub</span>
          </Link>

          <nav className="flex items-center space-x-4">
            {!isAuthenticated ? <>
                <Link to="/" className="text-gray-700 hover:text-teal-600 transition-colors font-medium">
                  Find Rooms
                </Link>
                <div className="h-6 w-px bg-gray-200 mx-2"></div>
                <Link to="/owner/login">
                  <Button variant="ghost" className="text-gray-700 hover:text-teal-600">
                    Owner Login
                  </Button>
                </Link>
                <Link to="/user/login">
                  <Button className="bg-teal-600 hover:bg-teal-700 text-white">
                    User Login
                  </Button>
                </Link>
              </> : userType === 'owner' ? <>
                <Link to="/owner-dashboard">
                  <Button variant="ghost" className="text-gray-700 hover:text-teal-600">
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    My Listings
                  </Button>
                </Link>
                <Link to="/add-room">
                  <Button className="bg-teal-600 hover:bg-teal-700 text-white">
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Add Room
                  </Button>
                </Link>
                <Button onClick={handleLogout} variant="outline" size="sm" className="border-gray-200 text-gray-600 hover:bg-gray-50 ml-2">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </> : <>
                <Link to="/" className="text-gray-700 hover:text-teal-600 transition-colors font-medium">
                  Browse Rooms
                </Link>
                <Button onClick={handleLogout} variant="outline" size="sm" className="border-gray-200 text-gray-600 hover:bg-gray-50 ml-2">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>}
          </nav>
        </div>
      </div>
    </header>;
};
export default Header;