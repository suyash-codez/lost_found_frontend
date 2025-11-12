import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, Search, User, LogOut, Shield } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 border-b border-slate-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <Link to="/" className="flex items-center space-x-2" data-testid="navbar-logo">
            <Search className="w-7 h-7 text-blue-600" />
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              FindIt
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-5">
            <Link to="/" className="text-slate-700 hover:text-blue-600 font-medium transition-colors text-sm" data-testid="nav-home">
              Home
            </Link>
            <Link to="/items/lost" className="text-slate-700 hover:text-blue-600 font-medium transition-colors text-sm" data-testid="nav-lost-items">
              Lost Items
            </Link>
            <Link to="/items/found" className="text-slate-700 hover:text-blue-600 font-medium transition-colors text-sm" data-testid="nav-found-items">
              Found Items
            </Link>
            
            {user ? (
              <>
                <Link to="/profile" className="text-slate-700 hover:text-blue-600 font-medium transition-colors text-sm" data-testid="nav-profile">
                  Profile
                </Link>
                <Link to="/claims" className="text-slate-700 hover:text-blue-600 font-medium transition-colors text-sm" data-testid="nav-claims">
                  My Claims
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="flex items-center text-slate-700 hover:text-blue-600 font-medium transition-colors text-sm" data-testid="nav-admin">
                    <Shield className="w-3.5 h-3.5 mr-1" />
                    Admin
                  </Link>
                )}
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-medium text-slate-600" data-testid="nav-user-name">{user.name}</span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-xs"
                    data-testid="nav-logout-btn"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-700 hover:text-blue-600 font-medium transition-colors text-sm" data-testid="nav-login">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all text-xs"
                  data-testid="nav-register"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100"
            data-testid="mobile-menu-btn"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-3 space-y-2" data-testid="mobile-menu">
            <Link to="/" className="block py-2 text-slate-700 hover:text-blue-600 text-sm" onClick={() => setIsOpen(false)}>
              Home
            </Link>
            <Link to="/items/lost" className="block py-2 text-slate-700 hover:text-blue-600 text-sm" onClick={() => setIsOpen(false)}>
              Lost Items
            </Link>
            <Link to="/items/found" className="block py-2 text-slate-700 hover:text-blue-600 text-sm" onClick={() => setIsOpen(false)}>
              Found Items
            </Link>
            {user ? (
              <>
                <Link to="/profile" className="block py-2 text-slate-700 hover:text-blue-600 text-sm" onClick={() => setIsOpen(false)}>
                  Profile
                </Link>
                <Link to="/claims" className="block py-2 text-slate-700 hover:text-blue-600 text-sm" onClick={() => setIsOpen(false)}>
                  My Claims
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="block py-2 text-slate-700 hover:text-blue-600 text-sm" onClick={() => setIsOpen(false)}>
                    Admin Panel
                  </Link>
                )}
                <button onClick={handleLogout} className="w-full text-left py-2 text-red-600 text-sm">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block py-2 text-slate-700 hover:text-blue-600 text-sm" onClick={() => setIsOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="block py-2 text-blue-600 font-semibold text-sm" onClick={() => setIsOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;