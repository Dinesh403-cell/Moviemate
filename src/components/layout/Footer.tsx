import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-netflix-black py-12 mt-12">
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">MovieMate</h3>
            <p className="text-gray-400 text-sm">
              Your personal movie companion. Discover, save, and review your favorite movies and TV shows.
            </p>
            <div className="flex items-center mt-4 text-sm text-gray-400">
              <span>Made with</span>
              <Heart size={14} className="mx-1 text-netflix-red" />
              <span>using TMDB API</span>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium mb-3 text-netflix-red">Explore</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-gray-400 hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/movies" className="text-gray-400 hover:text-white transition-colors">Movies</Link>
              </li>
              <li>
                <Link to="/series" className="text-gray-400 hover:text-white transition-colors">Series</Link>
              </li>
              <li>
                <Link to="/search" className="text-gray-400 hover:text-white transition-colors">Search</Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium mb-3 text-netflix-red">Account</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/dashboard" className="text-gray-400 hover:text-white transition-colors">Dashboard</Link>
              </li>
              <li>
                <Link to="/dashboard?tab=favorites" className="text-gray-400 hover:text-white transition-colors">My Favorites</Link>
              </li>
              <li>
                <Link to="/dashboard?tab=reviews" className="text-gray-400 hover:text-white transition-colors">My Reviews</Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium mb-3 text-netflix-red">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
              </li>
              <li>
                <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">TMDB Attribution</a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500 text-sm">
          <p>© {currentYear} MovieMate. All rights reserved.</p>
          <p className="mt-2 text-xs">
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
          <div className="mt-4">
            <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">
              <img 
                src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" 
                alt="TMDB Logo" 
                className="h-4 inline-block" 
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;