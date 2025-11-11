import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HeartIcon, StarIcon, UserIcon, LogOutIcon, SettingsIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFavorites } from '../contexts/FavoritesContext';
import MovieCard from '../components/movies/MovieCard';
import { ReviewData } from '../components/details/ReviewForm';

const Dashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'profile';
  const [activeTab, setActiveTab] = useState<'profile' | 'favorites' | 'reviews' | 'settings'>(
    initialTab === 'favorites' ? 'favorites' 
    : initialTab === 'reviews' ? 'reviews'
    : initialTab === 'settings' ? 'settings'
    : 'profile'
  );
  
  const { user, logout } = useAuth();
  const { favorites, removeFromFavorites } = useFavorites();
  
  // Get saved reviews from localStorage
  const getUserReviews = (): ReviewData[] => {
    const allReviews: ReviewData[] = [];
    
    if (user) {
      // Search for all review entries in localStorage
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('reviews-')) {
          try {
            const reviews: ReviewData[] = JSON.parse(localStorage.getItem(key) || '[]');
            const userReviews = reviews.filter(review => review.userId === user.id);
            
            // Add content info to reviews
            allReviews.push(...userReviews);
          } catch (error) {
            console.error('Error parsing reviews:', error);
          }
        }
      }
    }
    
    // Sort reviews by date (newest first)
    return allReviews.sort((a, b) => b.createdAt - a.createdAt);
  };
  
  const userReviews = getUserReviews();
  
  const handleTabChange = (tab: 'profile' | 'favorites' | 'reviews' | 'settings') => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };
  
  const handleRemoveFavorite = (id: number, type: 'movie' | 'tv') => {
    removeFromFavorites(id, type);
  };
  
  if (!user) {
    return null; // Should be handled by ProtectedRoute
  }
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="container-custom py-8"
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Dashboard</h1>
        <p className="text-gray-400">
          Manage your profile, favorites, and reviews
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
        {/* Sidebar */}
        <div className="lg:sticky lg:top-24 h-fit">
          <div className="bg-netflix-black/40 border border-gray-800 rounded-lg p-4">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-14 h-14 rounded-full bg-netflix-black flex items-center justify-center overflow-hidden">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon size={24} className="text-gray-500" />
                )}
              </div>
              <div>
                <h3 className="font-bold">{user.name}</h3>
                <p className="text-sm text-gray-400">{user.email}</p>
              </div>
            </div>
            
            <nav>
              <ul className="space-y-2">
                <li>
                  <button 
                    onClick={() => handleTabChange('profile')}
                    className={`flex items-center w-full px-3 py-2 rounded-md transition-colors ${
                      activeTab === 'profile' 
                        ? 'bg-gray-800 text-white' 
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    }`}
                  >
                    <UserIcon size={18} className="mr-3" />
                    Profile
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => handleTabChange('favorites')}
                    className={`flex items-center w-full px-3 py-2 rounded-md transition-colors ${
                      activeTab === 'favorites' 
                        ? 'bg-gray-800 text-white' 
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    }`}
                  >
                    <HeartIcon size={18} className="mr-3" />
                    My Favorites
                    {favorites.length > 0 && (
                      <span className="ml-2 text-xs bg-netflix-red rounded-full px-2 py-1">
                        {favorites.length}
                      </span>
                    )}
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => handleTabChange('reviews')}
                    className={`flex items-center w-full px-3 py-2 rounded-md transition-colors ${
                      activeTab === 'reviews' 
                        ? 'bg-gray-800 text-white' 
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    }`}
                  >
                    <StarIcon size={18} className="mr-3" />
                    My Reviews
                    {userReviews.length > 0 && (
                      <span className="ml-2 text-xs bg-netflix-red rounded-full px-2 py-1">
                        {userReviews.length}
                      </span>
                    )}
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => handleTabChange('settings')}
                    className={`flex items-center w-full px-3 py-2 rounded-md transition-colors ${
                      activeTab === 'settings' 
                        ? 'bg-gray-800 text-white' 
                        : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
                    }`}
                  >
                    <SettingsIcon size={18} className="mr-3" />
                    Settings
                  </button>
                </li>
                <li>
                  <button 
                    onClick={logout}
                    className="flex items-center w-full px-3 py-2 rounded-md text-gray-400 hover:bg-gray-800/50 hover:text-white transition-colors"
                  >
                    <LogOutIcon size={18} className="mr-3" />
                    Sign Out
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
        
        {/* Main Content */}
        <div>
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="bg-netflix-black/40 border border-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-6">Your Profile</h2>
              
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-netflix-black flex items-center justify-center overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon size={32} className="text-gray-500" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">{user.name}</h3>
                    <p className="text-gray-400">{user.email}</p>
                    <p className="text-sm text-gray-500 mt-1">Joined {new Date().toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-netflix-black/60 rounded-lg p-5 text-center">
                    <HeartIcon size={24} className="mx-auto mb-2 text-netflix-red" />
                    <h4 className="font-medium">Favorites</h4>
                    <p className="text-2xl font-bold mt-1">{favorites.length}</p>
                  </div>
                  
                  <div className="bg-netflix-black/60 rounded-lg p-5 text-center">
                    <StarIcon size={24} className="mx-auto mb-2 text-yellow-400" />
                    <h4 className="font-medium">Reviews</h4>
                    <p className="text-2xl font-bold mt-1">{userReviews.length}</p>
                  </div>
                  
                  <div className="bg-netflix-black/60 rounded-lg p-5 text-center">
                    <UserIcon size={24} className="mx-auto mb-2 text-blue-400" />
                    <h4 className="font-medium">Account Type</h4>
                    <p className="text-lg font-medium mt-1">Standard</p>
                  </div>
                </div>
                
                <div className="border-t border-gray-800 pt-6">
                  <h4 className="font-semibold mb-4">Account Activity</h4>
                  <p className="text-gray-400">
                    View your recent activity and manage your account settings.
                  </p>
                  
                  <button className="btn-primary mt-4">
                    View Activity
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Favorites Tab */}
          {activeTab === 'favorites' && (
            <div className="bg-netflix-black/40 border border-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-6">My Favorites</h2>
              
              {favorites.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
                  {favorites.map((item) => (
                    <div key={`${item.type}-${item.id}`} className="relative group">
                      <MovieCard
                        id={item.id}
                        title={item.title}
                        posterPath={item.posterPath}
                        type={item.type}
                      />
                      <button
                        onClick={() => handleRemoveFavorite(item.id, item.type)}
                        className="absolute top-2 right-2 p-2 bg-netflix-black/70 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove from favorites"
                      >
                        <HeartIcon size={16} className="text-netflix-red fill-netflix-red" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <HeartIcon size={40} className="text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
                  <p className="text-gray-400 mb-6">
                    Browse movies and TV shows and add them to your favorites list
                  </p>
                  <div className="flex justify-center gap-4">
                    <a href="/movies" className="btn-primary">
                      Browse Movies
                    </a>
                    <a href="/series" className="btn-secondary">
                      Browse TV Shows
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div className="bg-netflix-black/40 border border-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-6">My Reviews</h2>
              
              {userReviews.length > 0 ? (
                <div className="space-y-6">
                  {userReviews.map((review) => (
                    <div key={review.id} className="bg-netflix-black/60 rounded-lg p-4 border border-gray-800">
                      <div className="flex justify-between mb-3">
                        <a 
                          href={`/${review.contentType}/${review.contentId}`}
                          className="font-medium text-lg hover:text-netflix-red transition-colors"
                        >
                          {review.contentType === 'movie' ? 'Movie' : 'TV Show'} #{review.contentId}
                        </a>
                        <span className="text-gray-400 text-sm">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <div className="flex mb-3">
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
                        <span className="ml-2 text-sm text-gray-300">
                          {review.rating}/10
                        </span>
                      </div>
                      
                      <p className="text-gray-300">{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <StarIcon size={40} className="text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No reviews yet</h3>
                  <p className="text-gray-400 mb-6">
                    Watch movies and TV shows and share your thoughts
                  </p>
                  <div className="flex justify-center gap-4">
                    <a href="/movies" className="btn-primary">
                      Browse Movies
                    </a>
                    <a href="/series" className="btn-secondary">
                      Browse TV Shows
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="bg-netflix-black/40 border border-gray-800 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-6">Account Settings</h2>
              
              {/* Profile Settings */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4 pb-2 border-b border-gray-800">
                  Profile Settings
                </h3>
                
                <form className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm text-gray-400 mb-2">
                      Display Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      defaultValue={user.name}
                      className="w-full p-3 bg-netflix-black border border-gray-700 rounded-md text-white focus:outline-none focus:border-netflix-red"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm text-gray-400 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      defaultValue={user.email}
                      className="w-full p-3 bg-netflix-black border border-gray-700 rounded-md text-white focus:outline-none focus:border-netflix-red"
                      disabled
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Email cannot be changed in this demo
                    </p>
                  </div>
                  
                  <button type="button" className="btn-primary mt-2">
                    Save Changes
                  </button>
                </form>
              </div>
              
              {/* Notification Settings */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4 pb-2 border-b border-gray-800">
                  Notification Settings
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Email Notifications</h4>
                      <p className="text-sm text-gray-400">
                        Receive emails about new releases and recommendations
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:bg-netflix-red peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Push Notifications</h4>
                      <p className="text-sm text-gray-400">
                        Get notified when new content is available
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:bg-netflix-red peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                    </label>
                  </div>
                </div>
              </div>
              
              {/* Account Management */}
              <div>
                <h3 className="text-lg font-semibold mb-4 pb-2 border-b border-gray-800">
                  Account Management
                </h3>
                
                <div className="space-y-4">
                  <p className="text-gray-400">
                    These actions cannot be undone. Please proceed with caution.
                  </p>
                  
                  <button 
                    onClick={logout}
                    className="text-white bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded transition-colors"
                  >
                    Sign Out of All Devices
                  </button>
                  
                  <button className="text-white bg-red-700 hover:bg-red-600 px-4 py-2 rounded transition-colors">
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;