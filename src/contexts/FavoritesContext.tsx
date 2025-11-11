import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

// Types
interface FavoriteItem {
  id: number;
  title: string;
  posterPath: string;
  type: 'movie' | 'tv';
  addedAt: number;
}

interface FavoritesContextType {
  favorites: FavoriteItem[];
  addToFavorites: (item: Omit<FavoriteItem, 'addedAt'>) => void;
  removeFromFavorites: (id: number, type: 'movie' | 'tv') => void;
  isFavorite: (id: number, type: 'movie' | 'tv') => boolean;
}

// Create context
const FavoritesContext = createContext<FavoritesContextType>({
  favorites: [],
  addToFavorites: () => {},
  removeFromFavorites: () => {},
  isFavorite: () => false
});

// Hook to use favorites context
export const useFavorites = () => useContext(FavoritesContext);

// Provider component
export const FavoritesProvider = ({ children }: { children: ReactNode }) => {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const { user } = useAuth();
  
  // Load favorites from localStorage on mount and when user changes
  useEffect(() => {
    if (user) {
      const storedFavorites = localStorage.getItem(`favorites-${user.id}`);
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } else {
      setFavorites([]);
    }
  }, [user]);
  
  // Save favorites to localStorage when they change
  useEffect(() => {
    if (user) {
      localStorage.setItem(`favorites-${user.id}`, JSON.stringify(favorites));
    }
  }, [favorites, user]);
  
  const addToFavorites = (item: Omit<FavoriteItem, 'addedAt'>) => {
    if (!user) {
      toast.error('Please login to add favorites');
      return;
    }
    
    setFavorites(prev => {
      // Check if item already exists
      if (prev.some(fav => fav.id === item.id && fav.type === item.type)) {
        return prev;
      }
      
      toast.success(`Added to your favorites!`);
      return [...prev, { ...item, addedAt: Date.now() }];
    });
  };
  
  const removeFromFavorites = (id: number, type: 'movie' | 'tv') => {
    setFavorites(prev => {
      const newFavorites = prev.filter(
        item => !(item.id === id && item.type === type)
      );
      
      if (newFavorites.length < prev.length) {
        toast.success('Removed from favorites');
      }
      
      return newFavorites;
    });
  };
  
  const isFavorite = (id: number, type: 'movie' | 'tv'): boolean => {
    return favorites.some(item => item.id === id && item.type === type);
  };
  
  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        addToFavorites,
        removeFromFavorites,
        isFavorite
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};