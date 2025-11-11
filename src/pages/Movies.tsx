import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getPopularMovies, getMovieGenres, getMoviesByGenre } from '../services/tmdb';
import MovieCard from '../components/movies/MovieCard';
import LoadingScreen from '../components/ui/LoadingScreen';
import { FilterIcon } from 'lucide-react';

interface Genre {
  id: number;
  name: string;
}

const Movies = () => {
  const [movies, setMovies] = useState<any[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const genreData = await getMovieGenres();
        setGenres(genreData);
      } catch (error) {
        console.error('Error fetching genres:', error);
      }
    };
    
    fetchGenres();
  }, []);
  
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        
        let data;
        if (selectedGenre) {
          data = await getMoviesByGenre(selectedGenre, page);
        } else {
          data = await getPopularMovies(page);
        }
        
        setMovies(data.results);
        setTotalPages(Math.min(data.total_pages, 20)); // Limit to 20 pages max
      } catch (error) {
        console.error('Error fetching movies:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMovies();
  }, [selectedGenre, page]);
  
  const handleGenreChange = (genreId: number | null) => {
    setSelectedGenre(genreId);
    setPage(1); // Reset to first page when changing genre
  };
  
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  if (loading && page === 1) {
    return <LoadingScreen />;
  }
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Hero Banner */}
      <div className="relative h-[30vh] md:h-[40vh]">
        <div className="absolute inset-0">
          <img 
            src="https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
            alt="Movies"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-netflix-black via-netflix-black/60 to-transparent" />
        </div>
        <div className="container-custom relative z-10 h-full flex flex-col justify-center">
          <h1 className="text-4xl md:text-5xl font-bold">Movies</h1>
          <p className="text-xl text-gray-300 mt-2">Discover the latest and greatest in cinema</p>
        </div>
      </div>
      
      {/* Content */}
      <div className="container-custom mt-8">
        {/* Filters */}
        <div className="mb-6">
          <div className="flex items-center mb-4">
            <FilterIcon size={20} className="mr-2 text-netflix-red" />
            <h2 className="text-lg font-medium">Filters</h2>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleGenreChange(null)}
              className={`px-4 py-2 text-sm rounded-full transition-colors ${
                selectedGenre === null
                  ? 'bg-netflix-red text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              All Movies
            </button>
            
            {genres.map((genre) => (
              <button
                key={genre.id}
                onClick={() => handleGenreChange(genre.id)}
                className={`px-4 py-2 text-sm rounded-full transition-colors ${
                  selectedGenre === genre.id
                    ? 'bg-netflix-red text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>
        
        {/* Movies Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              id={movie.id}
              title={movie.title}
              posterPath={movie.poster_path}
              backdropPath={movie.backdrop_path}
              voteAverage={movie.vote_average}
              releaseDate={movie.release_date}
              type="movie"
            />
          ))}
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex justify-center">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="px-3 py-1 rounded-md bg-gray-800 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  // Create a simple pagination system
                  let pageNumber = page;
                  if (page < 3) {
                    pageNumber = i + 1;
                  } else if (page > totalPages - 2) {
                    pageNumber = totalPages - 4 + i;
                  } else {
                    pageNumber = page - 2 + i;
                  }
                  
                  // Ensure page number is within range
                  if (pageNumber <= 0 || pageNumber > totalPages) return null;
                  
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => handlePageChange(pageNumber)}
                      className={`w-8 h-8 flex items-center justify-center rounded-md ${
                        page === pageNumber 
                          ? 'bg-netflix-red text-white' 
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
                
                {totalPages > 5 && page < totalPages - 2 && (
                  <>
                    <span className="text-gray-500">...</span>
                    <button
                      onClick={() => handlePageChange(totalPages)}
                      className="w-8 h-8 flex items-center justify-center rounded-md bg-gray-800 text-gray-300 hover:bg-gray-700"
                    >
                      {totalPages}
                    </button>
                  </>
                )}
              </div>
              
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                className="px-3 py-1 rounded-md bg-gray-800 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Movies;