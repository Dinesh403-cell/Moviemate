import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlayIcon, StarIcon, ClockIcon, CalendarIcon, HeartIcon, UserIcon, Share2Icon } from 'lucide-react';
import { getMovieDetails, getTVDetails, getImageUrl } from '../services/tmdb';
import { useAuth } from '../contexts/AuthContext';
import { useFavorites } from '../contexts/FavoritesContext';
import ContentRow from '../components/home/ContentRow';
import ReviewForm, { ReviewData } from '../components/details/ReviewForm';
import LoadingScreen from '../components/ui/LoadingScreen';
import toast from 'react-hot-toast';

interface DetailsProps {
  type: 'movie' | 'tv';
}

interface Review extends ReviewData {}

const Details = ({ type }: DetailsProps) => {
  const { id } = useParams<{ id: string }>();
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const { user } = useAuth();
  const { isFavorite, addToFavorites, removeFromFavorites } = useFavorites();
  
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const contentId = Number(id);
        
        if (isNaN(contentId)) {
          throw new Error('Invalid ID');
        }
        
        // Fetch content details
        const data = type === 'movie' 
          ? await getMovieDetails(contentId)
          : await getTVDetails(contentId);
          
        setDetails(data);
        
        // Find trailer
        if (data.videos?.results) {
          const trailer = data.videos.results.find(
            (video: any) => video.type === 'Trailer' && video.site === 'YouTube'
          );
          
          if (trailer) {
            setTrailerKey(trailer.key);
          }
        }
        
        // Load saved reviews from localStorage
        const storedReviews = localStorage.getItem(`reviews-${type}-${contentId}`);
        if (storedReviews) {
          setReviews(JSON.parse(storedReviews));
        }
      } catch (error) {
        console.error('Error fetching details:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDetails();
  }, [id, type]);
  
  const handleReviewSubmit = (reviewData: ReviewData) => {
    const updatedReviews = [reviewData, ...reviews];
    setReviews(updatedReviews);
    
    // Save to localStorage
    localStorage.setItem(`reviews-${type}-${id}`, JSON.stringify(updatedReviews));
  };
  
  const toggleFavorite = () => {
    if (!user) {
      toast.error('Please login to add favorites');
      return;
    }
    
    if (details) {
      const isFav = isFavorite(details.id, type);
      
      if (isFav) {
        removeFromFavorites(details.id, type);
      } else {
        const title = type === 'movie' ? details.title : details.name;
        addToFavorites({
          id: details.id,
          title,
          posterPath: details.poster_path,
          type
        });
      }
    }
  };
  
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: type === 'movie' ? details.title : details.name,
        text: `Check out this ${type} on MovieMate!`,
        url: window.location.href
      }).catch(err => console.error('Error sharing:', err));
    } else {
      // Fallback
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };
  
  if (loading) {
    return <LoadingScreen />;
  }
  
  if (!details) {
    return (
      <div className="container-custom py-20 text-center">
        <h1 className="text-3xl font-bold">Content not found</h1>
        <p className="mt-4 text-gray-400">The requested content could not be loaded.</p>
      </div>
    );
  }
  
  const title = type === 'movie' ? details.title : details.name;
  const releaseDate = type === 'movie' ? details.release_date : details.first_air_date;
  const runtime = type === 'movie' ? details.runtime : details.episode_run_time?.[0];
  const posterUrl = getImageUrl(details.poster_path, 'w342');
  const backdropUrl = getImageUrl(details.backdrop_path, 'original');
  const releaseYear = releaseDate ? new Date(releaseDate).getFullYear() : '';
  const runtimeText = runtime ? `${Math.floor(runtime / 60)}h ${runtime % 60}m` : '';
  const genres = details.genres?.map((g: any) => g.name).join(', ');
  
  const isFav = details ? isFavorite(details.id, type) : false;
  const cast = details.credits?.cast?.slice(0, 10) || [];
  const similarContent = details.similar?.results || [];
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Hero Section with Backdrop */}
      <div className="relative h-[70vh] sm:h-[80vh]">
        {/* Background Image */}
        <div className="absolute inset-0">
          {backdropUrl && (
            <img 
              src={backdropUrl} 
              alt={title}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-netflix-black/40 to-netflix-black/70" />
          <div className="absolute inset-0 bg-gradient-to-r from-netflix-black/90 via-netflix-black/40 to-transparent" />
        </div>
        
        {/* Content */}
        <div className="container-custom relative z-10 h-full flex items-end pb-16">
          <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] lg:grid-cols-[250px_1fr] gap-8 items-end w-full">
            {/* Poster (visible on md screens and up) */}
            <div className="hidden md:block">
              {posterUrl && (
                <img 
                  src={posterUrl} 
                  alt={title} 
                  className="w-full rounded-lg shadow-lg"
                />
              )}
            </div>
            
            {/* Details */}
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-shadow">{title}</h1>
              
              {/* Meta Info */}
              <div className="flex flex-wrap items-center mt-4 text-sm text-gray-300 gap-x-4 gap-y-2">
                {details.vote_average > 0 && (
                  <div className="flex items-center">
                    <StarIcon size={16} className="text-yellow-400 mr-1" />
                    <span>{details.vote_average.toFixed(1)}/10</span>
                  </div>
                )}
                
                {releaseYear && (
                  <div className="flex items-center">
                    <CalendarIcon size={16} className="text-gray-400 mr-1" />
                    <span>{releaseYear}</span>
                  </div>
                )}
                
                {runtimeText && (
                  <div className="flex items-center">
                    <ClockIcon size={16} className="text-gray-400 mr-1" />
                    <span>{runtimeText}</span>
                  </div>
                )}
                
                {genres && (
                  <span className="text-gray-300">{genres}</span>
                )}
              </div>
              
              {/* Overview */}
              <p className="mt-4 text-gray-200 max-w-2xl">{details.overview}</p>
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mt-6">
                {trailerKey && (
                  <a 
                    href={`https://www.youtube.com/watch?v=${trailerKey}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn-primary flex items-center"
                  >
                    <PlayIcon size={20} className="mr-2" />
                    Watch Trailer
                  </a>
                )}
                
                <button 
                  onClick={toggleFavorite}
                  className={`flex items-center px-5 py-2 rounded font-medium transition-all ${
                    isFav 
                      ? 'bg-white text-netflix-red' 
                      : 'bg-[rgba(109,109,110,0.7)] text-white hover:bg-[rgba(109,109,110,0.4)]'
                  }`}
                >
                  <HeartIcon size={20} className={`mr-2 ${isFav ? 'fill-netflix-red' : ''}`} />
                  {isFav ? 'Favorited' : 'Add to Favorites'}
                </button>
                
                <button 
                  onClick={handleShare}
                  className="btn-secondary flex items-center"
                >
                  <Share2Icon size={20} className="mr-2" />
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="container-custom mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-[3fr_1fr] gap-8">
          {/* Left Column: Details, Cast, Reviews */}
          <div>
            {/* Cast Section */}
            {cast.length > 0 && (
              <section className="mb-12">
                <h2 className="text-2xl font-bold mb-4">Cast</h2>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {cast.map((person: any) => {
                    const profileUrl = getImageUrl(person.profile_path, 'w185');
                    
                    return (
                      <a 
                        key={person.id}
                        href={`/actor/${person.id}`}
                        className="block text-center transition-transform hover:scale-105"
                      >
                        <div className="rounded-lg overflow-hidden bg-netflix-black mb-2">
                          {profileUrl ? (
                            <img 
                              src={profileUrl} 
                              alt={person.name}
                              className="w-full h-40 object-cover object-center"
                            />
                          ) : (
                            <div className="w-full h-40 bg-gray-800 flex items-center justify-center">
                              <UserIcon size={40} className="text-gray-600" />
                            </div>
                          )}
                        </div>
                        <h3 className="font-medium text-sm">{person.name}</h3>
                        {person.character && (
                          <p className="text-xs text-gray-400 line-clamp-1">{person.character}</p>
                        )}
                      </a>
                    );
                  })}
                </div>
              </section>
            )}
            
            {/* Review Section */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-4">Reviews</h2>
              
              {/* Review Form */}
              <ReviewForm 
                contentId={Number(id)} 
                contentType={type}
                onSubmit={handleReviewSubmit}
              />
              
              {/* User Reviews */}
              {reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review.id} className="bg-netflix-black/40 border border-gray-800 rounded-lg p-6">
                      <div className="flex items-center mb-4">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-700 mr-3">
                          {review.userAvatar ? (
                            <img src={review.userAvatar} alt={review.userName} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <UserIcon size={20} className="text-gray-500" />
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium">{review.userName}</h4>
                          <div className="flex items-center">
                            <div className="flex">
                              {[...Array(10)].map((_, i) => (
                                <StarIcon 
                                  key={i}
                                  size={14}
                                  className={`${
                                    i < review.rating 
                                      ? 'text-yellow-400 fill-yellow-400' 
                                      : 'text-gray-600'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="ml-2 text-sm text-gray-400">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-300">{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-gray-400">
                  <p>No reviews yet. Be the first to leave a review!</p>
                </div>
              )}
            </section>
          </div>
          
          {/* Right Column: Additional Info */}
          <div>
            <div className="bg-netflix-black/40 border border-gray-800 rounded-lg p-6 sticky top-24">
              <h3 className="text-xl font-bold mb-4">Information</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm text-gray-400 mb-1">Status</h4>
                  <p>{details.status}</p>
                </div>
                
                {type === 'movie' ? (
                  <>
                    {details.release_date && (
                      <div>
                        <h4 className="text-sm text-gray-400 mb-1">Release Date</h4>
                        <p>{new Date(details.release_date).toLocaleDateString()}</p>
                      </div>
                    )}
                    
                    {details.budget > 0 && (
                      <div>
                        <h4 className="text-sm text-gray-400 mb-1">Budget</h4>
                        <p>${(details.budget / 1000000).toFixed(1)} million</p>
                      </div>
                    )}
                    
                    {details.revenue > 0 && (
                      <div>
                        <h4 className="text-sm text-gray-400 mb-1">Revenue</h4>
                        <p>${(details.revenue / 1000000).toFixed(1)} million</p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {details.first_air_date && (
                      <div>
                        <h4 className="text-sm text-gray-400 mb-1">First Air Date</h4>
                        <p>{new Date(details.first_air_date).toLocaleDateString()}</p>
                      </div>
                    )}
                    
                    {details.last_air_date && (
                      <div>
                        <h4 className="text-sm text-gray-400 mb-1">Last Air Date</h4>
                        <p>{new Date(details.last_air_date).toLocaleDateString()}</p>
                      </div>
                    )}
                    
                    <div>
                      <h4 className="text-sm text-gray-400 mb-1">Seasons</h4>
                      <p>{details.number_of_seasons || 'N/A'}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-sm text-gray-400 mb-1">Episodes</h4>
                      <p>{details.number_of_episodes || 'N/A'}</p>
                    </div>
                  </>
                )}
                
                {details.production_companies?.length > 0 && (
                  <div>
                    <h4 className="text-sm text-gray-400 mb-1">Production</h4>
                    <p>{details.production_companies.map((c: any) => c.name).join(', ')}</p>
                  </div>
                )}
                
                <div>
                  <h4 className="text-sm text-gray-400 mb-1">Original Language</h4>
                  <p>{details.original_language?.toUpperCase() || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Similar Content */}
        {similarContent.length > 0 && (
          <ContentRow 
            title={`Similar ${type === 'movie' ? 'Movies' : 'Shows'}`}
            items={similarContent}
            mediaType={type}
          />
        )}
      </div>
    </motion.div>
  );
};

export default Details;