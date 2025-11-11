import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { getImageUrl } from '../../services/tmdb';

interface ContentItem {
  id: number;
  title?: string;
  name?: string;
  poster_path: string;
  backdrop_path?: string;
  media_type?: 'movie' | 'tv';
}

interface ContentRowProps {
  title: string;
  items: ContentItem[];
  mediaType?: 'movie' | 'tv';
}

const ContentRow = ({ title, items, mediaType = 'movie' }: ContentRowProps) => {
  const [showControls, setShowControls] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);
  
  if (!items.length) return null;
  
  const scroll = (direction: 'left' | 'right') => {
    const slider = sliderRef.current;
    if (!slider) return;
    
    const scrollAmount = slider.clientWidth * 0.75;
    const scrollLeft = direction === 'left' 
      ? slider.scrollLeft - scrollAmount 
      : slider.scrollLeft + scrollAmount;
      
    slider.scrollTo({
      left: scrollLeft,
      behavior: 'smooth'
    });
  };
  
  return (
    <section className="mt-8 md:mt-12 relative" 
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      <h2 className="text-xl md:text-2xl font-bold mb-4 container-custom">
        {title}
      </h2>
      
      <div className="relative group">
        {/* Left Control */}
        <button 
          className={`absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 p-2 rounded-full text-white transition-opacity duration-300 ${
            showControls ? 'opacity-70 hover:opacity-100' : 'opacity-0'
          }`}
          onClick={() => scroll('left')}
          aria-label="Scroll left"
        >
          <ChevronLeftIcon size={24} />
        </button>
        
        {/* Content Slider */}
        <div 
          ref={sliderRef}
          className="flex overflow-x-auto scrollbar-hide py-4 gap-4 container-custom"
          style={{ scrollbarWidth: 'none' }}
        >
          {items.map((item) => {
            const type = item.media_type || mediaType;
            const itemTitle = item.title || item.name || 'Unknown';
            const posterPath = getImageUrl(item.poster_path, 'w342');
            
            if (!posterPath) return null;
            
            return (
              <motion.div 
                key={`${type}-${item.id}`}
                whileHover={{ scale: 1.05 }}
                className="flex-none w-[160px] sm:w-[180px] md:w-[200px] movie-card group"
              >
                <Link to={`/${type}/${item.id}`}>
                  <div className="relative h-full rounded-md overflow-hidden">
                    <img 
                      src={posterPath} 
                      alt={itemTitle}
                      className="w-full h-auto object-cover rounded-md"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <h3 className="text-sm font-medium text-white line-clamp-1">{itemTitle}</h3>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
        
        {/* Right Control */}
        <button 
          className={`absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/50 p-2 rounded-full text-white transition-opacity duration-300 ${
            showControls ? 'opacity-70 hover:opacity-100' : 'opacity-0'
          }`}
          onClick={() => scroll('right')}
          aria-label="Scroll right"
        >
          <ChevronRightIcon size={24} />
        </button>
      </div>
    </section>
  );
};

export default ContentRow;