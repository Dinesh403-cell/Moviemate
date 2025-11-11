import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlayIcon, InfoIcon, VolumeXIcon, Volume2Icon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { getTrending, getImageUrl, getMovieTrailers } from '../../services/tmdb';

interface HeroItem {
  id: number;
  title?: string;
  name?: string;
  backdrop_path: string;
  overview: string;
  media_type: 'movie' | 'tv';
  genre_ids: number[];
  videoKey?: string | null;
}

const Hero = () => {
  const [heroItems, setHeroItems] = useState<HeroItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const playerRef = useRef<HTMLIFrameElement>(null);
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchHeroContent = async () => {
      try {
        const data = await getTrending();
        // Filter for items with backdrop images and take top 5
        const filteredItems = data.results
          .filter((item: any) => item.backdrop_path)
          .slice(0, 5);
        
        // Load all trailers in advance
        const itemsWithTrailers = await Promise.all(
          filteredItems.map(async (item) => {
            if (item.media_type === 'movie') {
              try {
                const videos = await getMovieTrailers(item.id);
                const trailer = videos.find((video: any) => 
                  video.type === 'Trailer' && video.site === 'YouTube'
                );
                return { ...item, videoKey: trailer ? trailer.key : null };
              } catch (error) {
                console.error(`Error loading trailer for movie ${item.id}:`, error);
                return { ...item, videoKey: null };
              }
            }
            return { ...item, videoKey: null };
          })
        );
        
        setHeroItems(itemsWithTrailers);
      } catch (error) {
        console.error('Error fetching hero content:', error);
      }
    };
    
    fetchHeroContent();
  }, []);

  const handleVideoEnd = () => {
    handleSlide('right');
  };

  const handleSlide = async (direction: 'left' | 'right') => {
    if (isTransitioning) return;
    
    setIsTransitioning(true);
    const newIndex = direction === 'left'
      ? (currentIndex - 1 + heroItems.length) % heroItems.length
      : (currentIndex + 1) % heroItems.length;
    
    setCurrentIndex(newIndex);
    
    // Reset transition state after animation
    setTimeout(() => {
      setIsTransitioning(false);
    }, 500);
  };

  useEffect(() => {
    // Set up message listener for YouTube player events
    const handleMessage = (event: MessageEvent) => {
      if (event.data && typeof event.data === 'string') {
        try {
          const data = JSON.parse(event.data);
          if (data.event === 'onStateChange' && data.info === 0) { // Video ended
            handleVideoEnd();
          }
        } catch (e) {
          // Not a JSON message or not the format we're looking for
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [currentIndex]);

  const toggleMute = () => setMuted(!muted);
  
  const handleInfoClick = () => {
    const currentItem = heroItems[currentIndex];
    if (!currentItem) return;
    
    const path = currentItem.media_type === 'movie' 
      ? `/movie/${currentItem.id}` 
      : `/tv/${currentItem.id}`;
      
    navigate(path);
  };
  
  if (heroItems.length === 0) return null;

  const currentItem = heroItems[currentIndex];
  const title = currentItem.title || currentItem.name || '';
  const backdropUrl = getImageUrl(currentItem.backdrop_path, 'original');
  
  return (
    <section className="relative h-[80vh] md:h-[90vh] flex items-end">
      {/* Background Image/Video */}
      <motion.div 
        key={currentIndex}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="absolute inset-0 z-0"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-netflix-black/40 to-netflix-black/30 z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-netflix-black/80 to-transparent z-10" />
        
        {currentItem.videoKey ? (
          <div className="absolute inset-0 w-full h-full overflow-hidden">
            <div className="relative w-[100vw] h-[56.25vw] min-h-full min-w-[177.77vh] absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <iframe 
                ref={playerRef}
                src={`https://www.youtube.com/embed/${currentItem.videoKey}?autoplay=1&mute=${muted ? 1 : 0}&controls=0&showinfo=0&rel=0&enablejsapi=1`}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                className="absolute top-0 left-0 w-full h-full"
                title="Trailer"
              />
            </div>
            <div className="absolute bottom-10 right-10 z-20">
              <button 
                onClick={toggleMute}
                className="p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
              >
                {muted ? <VolumeXIcon size={20} /> : <Volume2Icon size={20} />}
              </button>
            </div>
          </div>
        ) : (
          <img 
            src={backdropUrl || ''} 
            alt={title}
            className="w-full h-full object-cover"
          />
        )}
      </motion.div>
      
      {/* Navigation Controls */}
      <div className="absolute inset-y-0 left-4 flex items-center z-20">
        <button
          onClick={() => handleSlide('left')}
          className="p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
          disabled={isTransitioning}
        >
          <ChevronLeftIcon size={24} />
        </button>
      </div>
      
      <div className="absolute inset-y-0 right-4 flex items-center z-20">
        <button
          onClick={() => handleSlide('right')}
          className="p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
          disabled={isTransitioning}
        >
          <ChevronRightIcon size={24} />
        </button>
      </div>
      
      {/* Slide Indicators */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {heroItems.map((_, index) => (
          <div
            key={index}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === currentIndex ? 'bg-white w-4' : 'bg-white/50'
            }`}
          />
        ))}
      </div>
      
      {/* Hero Content */}
      <div className="relative z-10 mb-16 px-4 md:px-8 lg:px-12 w-full">
        <motion.div 
          key={`content-${currentIndex}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl"
        >
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white text-shadow mb-4">
            {title}
          </h1>
          <p className="text-lg text-white/90 text-shadow line-clamp-3 mb-8">
            {currentItem.overview}
          </p>
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={handleInfoClick}
              className="btn-primary flex items-center"
            >
              <PlayIcon size={20} className="mr-2" />
              Play Now
            </button>
            <button 
              onClick={handleInfoClick}
              className="btn-secondary flex items-center"
            >
              <InfoIcon size={20} className="mr-2" />
              More Info
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;