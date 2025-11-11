import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Film, Home } from 'lucide-react';

const NotFound = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-12"
    >
      <Film size={80} className="text-netflix-red mb-6" />
      
      <h1 className="text-5xl md:text-6xl font-bold mb-4 text-center">404</h1>
      <p className="text-2xl md:text-3xl font-medium mb-6 text-center">Page Not Found</p>
      
      <p className="text-gray-400 max-w-lg text-center mb-8">
        The page you're looking for doesn't exist or has been moved.
        Let's get you back to watching some movies!
      </p>
      
      <div className="flex flex-wrap gap-4 justify-center">
        <Link to="/" className="btn-primary flex items-center">
          <Home size={18} className="mr-2" />
          Back to Home
        </Link>
        
        <Link to="/movies" className="btn-secondary flex items-center">
          <Film size={18} className="mr-2" />
          Browse Movies
        </Link>
      </div>
    </motion.div>
  );
};

export default NotFound;