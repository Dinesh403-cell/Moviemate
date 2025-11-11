import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlayIcon, HeartIcon, StarIcon } from 'lucide-react';
import { getImageUrl } from '../../services/tmdb';
import { useFavorites } from '../../contexts/FavoritesContext';

interface MovieCardProps {
  id: number;
  title: string;
  posterPath: string | null;
  backdropPath?: string | null;
  voteAverage?: number;
  releaseDate?: string;
  type: 'movie' | 'tv';
}

const MovieCard = ({
  id,
  title,
  posterPath,
  backdropPath,
  voteAverage = 0,
  releaseDate,
  type
}: MovieCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const isFav = isFavorite(id, type);
  
  const handleFavoriteToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isFav) {
      removeFromFavorites(id, type);
    } else {
      addToFavorites({
        id,
        title,
        posterPath: posterPath || '',
        type
      });
    }
  };
  
  const posterUrl = getImageUrl(posterPath, 'w342');
  const backdropUrl = getImageUrl(backdropPath, 'w780') || posterUrl;
  const year = releaseDate ? new Date(releaseDate).getFullYear() : '';
  
  return (
    <motion.div
      className="movie-card group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.05, zIndex: 20 }}
    >
      <Link to={`/${type}/${id}`}>
        <div className="relative overflow-hidden rounded-md">
          {/* Card Image */}
          <img
            src={isHovered ? backdropUrl : posterUrl}
            alt={title}
            className={`w-full h-auto object-cover transition-all duration-300 ${isHovered ? 'brightness-50' : 'brightness-90'}`}
            loading="lazy"
          />
          
          {/* Card Overlay (visible on hover) */}
          <div className={`absolute inset-0 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
            <div className="absolute inset-x-0 bottom-0 card-gradient p-4">
              <h3 className="text-white text-sm font-medium line-clamp-1">{title}</h3>
              
              {/* Movie Info */}
              <div className="flex items-center mt-1 text-xs text-gray-300 space-x-2">
                {voteAverage > 0 && (
                  <div className="flex items-center">
                    <StarIcon size={12} className="text-yellow-400 mr-1" />
                    <span>{voteAverage.toFixed(1)}</span>
                  </div>
                )}
                {year && <span>{year}</span>}
              </div>
              
              {/* Action buttons */}
              <div className="flex items-center space-x-2 mt-3">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  className="p-2 bg-netflix-red rounded-full"
                >
                  <PlayIcon size={16} className="text-white" />
                </motion.button>
                
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleFavoriteToggle}
                  className={`p-2 rounded-full ${isFav ? 'bg-white' : 'bg-gray-600'}`}
                >
                  <HeartIcon size={16} className={`${isFav ? 'text-netflix-red' : 'text-white'} ${isFav ? 'fill-netflix-red' : ''}`} />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default MovieCard;