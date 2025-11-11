import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { searchMulti } from '../services/tmdb';
import MovieCard from '../components/movies/MovieCard';
import LoadingScreen from '../components/ui/LoadingScreen';
import { SearchIcon, FilmIcon, TvIcon, UserIcon } from 'lucide-react';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'movie' | 'tv' | 'person'>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  
  useEffect(() => {
    const fetchResults = async () => {
      if (!query) return;
      
      try {
        setLoading(true);
        const data = await searchMulti(query, page);
        
        setSearchResults(data.results || []);
        setTotalPages(Math.min(data.total_pages || 0, 20)); // Limit to 20 pages
        setTotalResults(data.total_results || 0);
      } catch (error) {
        console.error('Error searching:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchResults();
  }, [query, page]);
  
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchQuery = formData.get('search') as string;
    
    if (searchQuery.trim()) {
      setSearchParams({ q: searchQuery.trim() });
      setPage(1); // Reset to first page
    }
  };
  
  const handleFilterChange = (filter: 'all' | 'movie' | 'tv' | 'person') => {
    setActiveFilter(filter);
  };
  
  const filteredResults = activeFilter === 'all' 
    ? searchResults 
    : searchResults.filter(item => item.media_type === activeFilter);
    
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
      className="container-custom py-8"
    >
      {/* Search Form */}
      <div className="mb-8">
        <form onSubmit={handleSearch}>
          <div className="relative max-w-2xl mx-auto">
            <input
              type="text"
              name="search"
              placeholder="Search for movies, TV shows, people..."
              defaultValue={query}
              className="w-full bg-netflix-black/60 border border-gray-700 rounded-full py-3 px-5 pl-12 text-white focus:outline-none focus:border-netflix-red"
            />
            <button
              type="submit"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            >
              <SearchIcon size={20} />
            </button>
          </div>
        </form>
      </div>
      
      {query ? (
        <>
          {/* Search Results */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">
              Search Results for "{query}"
            </h1>
            <p className="text-gray-400">
              Found {totalResults} results
            </p>
          </div>
          
          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-8">
            <button
              onClick={() => handleFilterChange('all')}
              className={`px-4 py-2 rounded-full transition-colors ${
                activeFilter === 'all'
                  ? 'bg-netflix-red text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              All
            </button>
            <button
              onClick={() => handleFilterChange('movie')}
              className={`flex items-center px-4 py-2 rounded-full transition-colors ${
                activeFilter === 'movie'
                  ? 'bg-netflix-red text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <FilmIcon size={16} className="mr-2" />
              Movies
            </button>
            <button
              onClick={() => handleFilterChange('tv')}
              className={`flex items-center px-4 py-2 rounded-full transition-colors ${
                activeFilter === 'tv'
                  ? 'bg-netflix-red text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <TvIcon size={16} className="mr-2" />
              TV Shows
            </button>
            <button
              onClick={() => handleFilterChange('person')}
              className={`flex items-center px-4 py-2 rounded-full transition-colors ${
                activeFilter === 'person'
                  ? 'bg-netflix-red text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <UserIcon size={16} className="mr-2" />
              People
            </button>
          </div>
          
          {filteredResults.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {filteredResults.map((item) => {
                if (item.media_type === 'person') {
                  // Handle person results
                  return (
                    <a 
                      key={`person-${item.id}`}
                      href={`/actor/${item.id}`}
                      className="block text-center transition-transform hover:scale-105"
                    >
                      <div className="rounded-lg overflow-hidden bg-netflix-black mb-2">
                        {item.profile_path ? (
                          <img 
                            src={`https://image.tmdb.org/t/p/w185${item.profile_path}`} 
                            alt={item.name}
                            className="w-full h-60 object-cover object-top"
                          />
                        ) : (
                          <div className="w-full h-60 bg-gray-800 flex items-center justify-center">
                            <UserIcon size={40} className="text-gray-600" />
                          </div>
                        )}
                      </div>
                      <h3 className="font-medium">{item.name}</h3>
                      <p className="text-xs text-gray-400">
                        {item.known_for_department}
                      </p>
                    </a>
                  );
                } else {
                  // Handle movie/TV results
                  return (
                    <MovieCard
                      key={`${item.media_type}-${item.id}`}
                      id={item.id}
                      title={item.title || item.name}
                      posterPath={item.poster_path}
                      backdropPath={item.backdrop_path}
                      voteAverage={item.vote_average}
                      releaseDate={item.release_date || item.first_air_date}
                      type={item.media_type as 'movie' | 'tv'}
                    />
                  );
                }
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <h3 className="text-2xl font-semibold mb-2">No results found</h3>
              <p className="text-gray-400">
                Try different keywords or check your spelling
              </p>
            </div>
          )}
          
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
        </>
      ) : (
        <div className="text-center py-16">
          <h2 className="text-3xl font-bold mb-4">Discover Something New</h2>
          <p className="text-gray-300 max-w-lg mx-auto mb-8">
            Search for your favorite movies, TV shows, or actors and discover new content
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="bg-netflix-black/50 border border-gray-800 p-6 rounded-xl text-center">
              <FilmIcon size={32} className="text-netflix-red mx-auto mb-3" />
              <h3 className="text-lg font-medium mb-2">Movies</h3>
              <p className="text-gray-400 text-sm">From classics to the latest releases</p>
            </div>
            <div className="bg-netflix-black/50 border border-gray-800 p-6 rounded-xl text-center">
              <TvIcon size={32} className="text-netflix-red mx-auto mb-3" />
              <h3 className="text-lg font-medium mb-2">TV Shows</h3>
              <p className="text-gray-400 text-sm">Binge-worthy series for everyone</p>
            </div>
            <div className="bg-netflix-black/50 border border-gray-800 p-6 rounded-xl text-center">
              <UserIcon size={32} className="text-netflix-red mx-auto mb-3" />
              <h3 className="text-lg font-medium mb-2">People</h3>
              <p className="text-gray-400 text-sm">Find your favorite actors and directors</p>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Search;