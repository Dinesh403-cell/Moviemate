import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserIcon, CalendarIcon, MapPinIcon } from 'lucide-react';
import { getPersonDetails, getImageUrl } from '../services/tmdb';
import LoadingScreen from '../components/ui/LoadingScreen';
import MovieCard from '../components/movies/MovieCard';

const ActorDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [actor, setActor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'movies' | 'tv' | 'about'>('about');
  
  useEffect(() => {
    const fetchActorDetails = async () => {
      try {
        setLoading(true);
        const personId = Number(id);
        
        if (isNaN(personId)) {
          throw new Error('Invalid ID');
        }
        
        const data = await getPersonDetails(personId);
        setActor(data);
      } catch (error) {
        console.error('Error fetching actor details:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchActorDetails();
  }, [id]);
  
  if (loading) {
    return <LoadingScreen />;
  }
  
  if (!actor) {
    return (
      <div className="container-custom py-20 text-center">
        <h1 className="text-3xl font-bold">Actor not found</h1>
        <p className="mt-4 text-gray-400">The requested actor could not be loaded.</p>
      </div>
    );
  }
  
  const profileUrl = getImageUrl(actor.profile_path, 'h632');
  const movieCredits = actor.combined_credits?.cast
    ?.filter((credit: any) => credit.media_type === 'movie')
    ?.sort((a: any, b: any) => {
      // Sort by popularity, then by release date
      if (a.popularity !== b.popularity) {
        return b.popularity - a.popularity;
      }
      const dateA = a.release_date ? new Date(a.release_date).getTime() : 0;
      const dateB = b.release_date ? new Date(b.release_date).getTime() : 0;
      return dateB - dateA;
    }) || [];
    
  const tvCredits = actor.combined_credits?.cast
    ?.filter((credit: any) => credit.media_type === 'tv')
    ?.sort((a: any, b: any) => {
      // Sort by popularity, then by release date
      if (a.popularity !== b.popularity) {
        return b.popularity - a.popularity;
      }
      const dateA = a.first_air_date ? new Date(a.first_air_date).getTime() : 0;
      const dateB = b.first_air_date ? new Date(b.first_air_date).getTime() : 0;
      return dateB - dateA;
    }) || [];
  
  // Calculate age if birthday exists
  let age = null;
  if (actor.birthday) {
    const birthDate = new Date(actor.birthday);
    const deathDate = actor.deathday ? new Date(actor.deathday) : new Date();
    const yearDiff = deathDate.getFullYear() - birthDate.getFullYear();
    const monthDiff = deathDate.getMonth() - birthDate.getMonth();
    age = monthDiff < 0 || (monthDiff === 0 && deathDate.getDate() < birthDate.getDate())
      ? yearDiff - 1
      : yearDiff;
  }
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="container-custom pt-10 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8">
          {/* Profile Image */}
          <div>
            <div className="rounded-xl overflow-hidden bg-netflix-black shadow-lg mb-6">
              {profileUrl ? (
                <img 
                  src={profileUrl} 
                  alt={actor.name}
                  className="w-full h-auto object-cover"
                />
              ) : (
                <div className="w-full aspect-[2/3] bg-gray-800 flex items-center justify-center">
                  <UserIcon size={80} className="text-gray-600" />
                </div>
              )}
            </div>
            
            {/* Personal Info */}
            <div className="bg-netflix-black/40 border border-gray-800 rounded-lg p-6">
              <h3 className="text-xl font-bold mb-4">Personal Info</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm text-gray-400 mb-1">Known For</h4>
                  <p>{actor.known_for_department || 'Acting'}</p>
                </div>
                
                {actor.gender && (
                  <div>
                    <h4 className="text-sm text-gray-400 mb-1">Gender</h4>
                    <p>{actor.gender === 1 ? 'Female' : actor.gender === 2 ? 'Male' : 'Other'}</p>
                  </div>
                )}
                
                {actor.birthday && (
                  <div>
                    <h4 className="text-sm text-gray-400 mb-1">
                      {actor.deathday ? 'Lived' : 'Birthday'}
                    </h4>
                    <p className="flex items-center">
                      <CalendarIcon size={14} className="mr-1 text-netflix-red" />
                      {new Date(actor.birthday).toLocaleDateString()}
                      {age && ` (${age} years${actor.deathday ? ' old' : ''})`}
                    </p>
                    {actor.deathday && (
                      <p className="text-sm text-gray-400 mt-1">
                        Died: {new Date(actor.deathday).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                )}
                
                {actor.place_of_birth && (
                  <div>
                    <h4 className="text-sm text-gray-400 mb-1">Place of Birth</h4>
                    <p className="flex items-center">
                      <MapPinIcon size={14} className="mr-1 text-netflix-red" />
                      {actor.place_of_birth}
                    </p>
                  </div>
                )}
                
                {actor.also_known_as?.length > 0 && (
                  <div>
                    <h4 className="text-sm text-gray-400 mb-1">Also Known As</h4>
                    <ul className="text-sm">
                      {actor.also_known_as.slice(0, 3).map((name: string, index: number) => (
                        <li key={index}>{name}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Actor Details */}
          <div>
            <h1 className="text-4xl font-bold mb-4">{actor.name}</h1>
            
            {/* Tabs */}
            <div className="mb-8 border-b border-gray-800">
              <div className="flex space-x-6">
                <button
                  onClick={() => setActiveTab('about')}
                  className={`pb-4 px-2 border-b-2 transition-colors ${
                    activeTab === 'about'
                      ? 'border-netflix-red text-white'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  About
                </button>
                <button
                  onClick={() => setActiveTab('movies')}
                  className={`pb-4 px-2 border-b-2 transition-colors ${
                    activeTab === 'movies'
                      ? 'border-netflix-red text-white'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  Movies {movieCredits.length > 0 && `(${movieCredits.length})`}
                </button>
                <button
                  onClick={() => setActiveTab('tv')}
                  className={`pb-4 px-2 border-b-2 transition-colors ${
                    activeTab === 'tv'
                      ? 'border-netflix-red text-white'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  TV Shows {tvCredits.length > 0 && `(${tvCredits.length})`}
                </button>
              </div>
            </div>
            
            {/* Tab Content */}
            {activeTab === 'about' && (
              <div>
                {actor.biography ? (
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Biography</h2>
                    <div className="space-y-4">
                      {actor.biography.split('\n\n').map((paragraph: string, index: number) => (
                        <p key={index} className="text-gray-300">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-10 text-gray-400">
                    <p>No biography available.</p>
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'movies' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Movie Appearances</h2>
                
                {movieCredits.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
                    {movieCredits.map((movie: any) => (
                      <MovieCard
                        key={`movie-${movie.id}`}
                        id={movie.id}
                        title={movie.title}
                        posterPath={movie.poster_path}
                        voteAverage={movie.vote_average}
                        releaseDate={movie.release_date}
                        type="movie"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 text-gray-400">
                    <p>No movie credits available.</p>
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'tv' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">TV Show Appearances</h2>
                
                {tvCredits.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
                    {tvCredits.map((show: any) => (
                      <MovieCard
                        key={`tv-${show.id}`}
                        id={show.id}
                        title={show.name}
                        posterPath={show.poster_path}
                        voteAverage={show.vote_average}
                        releaseDate={show.first_air_date}
                        type="tv"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 text-gray-400">
                    <p>No TV show credits available.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ActorDetails;