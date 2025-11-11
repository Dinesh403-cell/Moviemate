import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FilmIcon, SearchIcon, MenuIcon, XIcon, UserIcon, HomeIcon, TvIcon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Handle scroll event
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle click outside profile menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle search form submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setShowMobileMenu(false);
    }
  };

  // Handle mobile menu visibility
  const toggleMobileMenu = () => {
    setShowMobileMenu(!showMobileMenu);
    setShowProfileMenu(false);
  };

  // Handle profile menu visibility
  const toggleProfileMenu = () => {
    setShowProfileMenu(!showProfileMenu);
  };

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      scrolled ? 'bg-netflix-black shadow-lg' : 'bg-gradient-to-b from-netflix-black/80 to-transparent'
    }`}>
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <FilmIcon size={32} className="text-netflix-red" />
            <span className="text-xl font-bold hidden sm:inline">MovieMate</span>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/movies" className="nav-link">Movies</Link>
            <Link to="/series" className="nav-link">TV Shows</Link>
          </nav>
          
          {/* Right Section */}
          <div className="flex items-center space-x-4">
            <form onSubmit={handleSearch} className="hidden md:flex items-center">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className="bg-netflix-black/60 border border-gray-600 text-white text-sm rounded-full pl-10 pr-4 py-2 w-40 lg:w-56 focus:outline-none focus:border-netflix-red transition-all"
                />
                <SearchIcon size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </form>
            
            {user ? (
              <div className="relative" ref={profileMenuRef}>
                <button 
                  onClick={toggleProfileMenu}
                  className="flex items-center space-x-2 focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon size={16} />
                    )}
                  </div>
                </button>
                
                <AnimatePresence>
                  {showProfileMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-netflix-black border border-gray-700"
                    >
                      <div className="px-4 py-2 border-b border-gray-700">
                        <p className="text-sm font-medium text-white">{user.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      </div>
                      <Link 
                        to="/dashboard" 
                        className="block px-4 py-2 text-sm text-gray-200 hover:bg-gray-800 hover:text-white"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        Dashboard
                      </Link>
                      <button 
                        onClick={() => {
                          logout();
                          setShowProfileMenu(false);
                        }} 
                        className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-800 hover:text-white"
                      >
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm">
                Sign In
              </Link>
            )}
            
            {/* Mobile Menu Button */}
            <button 
              onClick={toggleMobileMenu}
              className="inline-flex md:hidden items-center justify-center p-2 rounded-md text-gray-400 hover:text-white"
            >
              {showMobileMenu ? (
                <XIcon size={24} />
              ) : (
                <MenuIcon size={24} />
              )}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      <AnimatePresence>
        {showMobileMenu && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-netflix-black border-t border-gray-800"
          >
            <div className="container-custom py-4">
              <nav className="flex flex-col space-y-2">
                <Link to="/" className="nav-link flex items-center space-x-2" onClick={() => setShowMobileMenu(false)}>
                  <HomeIcon size={18} />
                  <span>Home</span>
                </Link>
                <Link to="/movies" className="nav-link flex items-center space-x-2" onClick={() => setShowMobileMenu(false)}>
                  <FilmIcon size={18} />
                  <span>Movies</span>
                </Link>
                <Link to="/series" className="nav-link flex items-center space-x-2" onClick={() => setShowMobileMenu(false)}>
                  <TvIcon size={18} />
                  <span>TV Shows</span>
                </Link>
                
                <form onSubmit={handleSearch} className="pt-2">
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search..."
                      className="w-full bg-netflix-black/60 border border-gray-700 rounded-md pl-10 pr-4 py-2 text-white focus:outline-none focus:border-netflix-red"
                    />
                    <SearchIcon size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                  </div>
                </form>
                
                {user ? (
                  <button 
                    onClick={() => { 
                      logout(); 
                      setShowMobileMenu(false); 
                    }} 
                    className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-800 text-left"
                  >
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <Link to="/login" className="btn-primary text-center" onClick={() => setShowMobileMenu(false)}>
                    Sign In
                  </Link>
                )}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;