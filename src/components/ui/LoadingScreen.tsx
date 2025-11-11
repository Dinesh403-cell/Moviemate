import { FilmIcon } from 'lucide-react';
import { motion } from 'framer-motion';

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 bg-netflix-black flex items-center justify-center z-50">
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 0, 0]
        }}
        transition={{ 
          duration: 1.5, 
          ease: "easeInOut", 
          repeat: Infinity
        }}
        className="flex flex-col items-center"
      >
        <FilmIcon size={50} className="text-netflix-red" />
        <h2 className="text-2xl font-bold mt-4 text-white">Loading...</h2>
        <div className="mt-6 w-48 h-1 bg-gray-800 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-netflix-red"
            animate={{ 
              x: [-192, 192],
            }}
            transition={{ 
              duration: 2, 
              ease: "easeInOut", 
              repeat: Infinity,
              repeatType: "reverse" 
            }}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default LoadingScreen;