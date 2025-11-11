import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Hero from '../components/home/Hero';
import ContentRow from '../components/home/ContentRow';
import LoadingScreen from '../components/ui/LoadingScreen';
import { 
  getTrending,
  getPopularMovies,
  getPopularTVShows
} from '../services/tmdb';

const Home = () => {
  const [trendingAll, setTrendingAll] = useState<any[]>([]);
  const [popularMovies, setPopularMovies] = useState<any[]>([]);
  const [popularTVShows, setPopularTVShows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchContent = async () => {
      try {
        // Fetch all content in parallel
        const [trendingData, moviesData, tvData] = await Promise.all([
          getTrending(),
          getPopularMovies(),
          getPopularTVShows()
        ]);
        
        setTrendingAll(trendingData.results);
        setPopularMovies(moviesData.results);
        setPopularTVShows(tvData.results);
      } catch (error) {
        console.error('Error fetching home content:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchContent();
  }, []);
  
  if (loading) {
    return <LoadingScreen />;
  }
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Hero />
      
      <div className="relative z-10 mt-6">
        <ContentRow
          title="Trending Now"
          items={trendingAll}
        />
        
        <ContentRow
          title="Popular Movies"
          items={popularMovies}
          mediaType="movie"
        />
        
        <ContentRow
          title="Popular TV Shows"
          items={popularTVShows}
          mediaType="tv"
        />
      </div>
    </motion.div>
  );
};

export default Home;