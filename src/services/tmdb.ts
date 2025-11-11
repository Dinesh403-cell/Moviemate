import axios from 'axios';

// API Key and Base URL
const API_KEY = '22f5d3daf23afaef3f707dc737648579';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

// Create axios instance
const tmdbApi = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY
  }
});

// Image URLs
export const getImageUrl = (path: string | null, size: string = 'original') => {
  if (!path) return null;
  return `${IMAGE_BASE_URL}/${size}${path}`;
};

// Get trending content
export const getTrending = async (mediaType: 'all' | 'movie' | 'tv' = 'all', timeWindow: 'day' | 'week' = 'week') => {
  try {
    const response = await tmdbApi.get(`/trending/${mediaType}/${timeWindow}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching trending content:', error);
    throw error;
  }
};

// Get popular movies
export const getPopularMovies = async (page: number = 1) => {
  try {
    const response = await tmdbApi.get('/movie/popular', {
      params: { page }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching popular movies:', error);
    throw error;
  }
};

// Get popular TV shows
export const getPopularTVShows = async (page: number = 1) => {
  try {
    const response = await tmdbApi.get('/tv/popular', {
      params: { page }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching popular TV shows:', error);
    throw error;
  }
};

// Get movie details
export const getMovieDetails = async (id: number) => {
  try {
    const response = await tmdbApi.get(`/movie/${id}`, {
      params: {
        append_to_response: 'credits,videos,reviews,similar'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching movie details:', error);
    throw error;
  }
};

// Get TV show details
export const getTVDetails = async (id: number) => {
  try {
    const response = await tmdbApi.get(`/tv/${id}`, {
      params: {
        append_to_response: 'credits,videos,reviews,similar'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching TV details:', error);
    throw error;
  }
};

// Get person details
export const getPersonDetails = async (id: number) => {
  try {
    const response = await tmdbApi.get(`/person/${id}`, {
      params: {
        append_to_response: 'combined_credits,images'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching person details:', error);
    throw error;
  }
};

// Search multi (movies, TV, people)
export const searchMulti = async (query: string, page: number = 1) => {
  try {
    if (!query) return { results: [] };
    
    const response = await tmdbApi.get('/search/multi', {
      params: {
        query,
        page
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error searching:', error);
    throw error;
  }
};

// Get movies by genre
export const getMoviesByGenre = async (genreId: number, page: number = 1) => {
  try {
    const response = await tmdbApi.get('/discover/movie', {
      params: {
        with_genres: genreId,
        page
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching movies by genre:', error);
    throw error;
  }
};

// Get TV shows by genre
export const getTVByGenre = async (genreId: number, page: number = 1) => {
  try {
    const response = await tmdbApi.get('/discover/tv', {
      params: {
        with_genres: genreId,
        page
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching TV shows by genre:', error);
    throw error;
  }
};

// Get movie genres
export const getMovieGenres = async () => {
  try {
    const response = await tmdbApi.get('/genre/movie/list');
    return response.data.genres;
  } catch (error) {
    console.error('Error fetching movie genres:', error);
    throw error;
  }
};

// Get TV genres
export const getTVGenres = async () => {
  try {
    const response = await tmdbApi.get('/genre/tv/list');
    return response.data.genres;
  } catch (error) {
    console.error('Error fetching TV genres:', error);
    throw error;
  }
};

// Get movie trailers
export const getMovieTrailers = async (id: number) => {
  try {
    const response = await tmdbApi.get(`/movie/${id}/videos`);
    return response.data.results;
  } catch (error) {
    console.error('Error fetching movie trailers:', error);
    throw error;
  }
};

// Get TV trailers
export const getTVTrailers = async (id: number) => {
  try {
    const response = await tmdbApi.get(`/tv/${id}/videos`);
    return response.data.results;
  } catch (error) {
    console.error('Error fetching TV trailers:', error);
    throw error;
  }
};

export default {
  getTrending,
  getPopularMovies,
  getPopularTVShows,
  getMovieDetails,
  getTVDetails,
  getPersonDetails,
  searchMulti,
  getMoviesByGenre,
  getTVByGenre,
  getMovieGenres,
  getTVGenres,
  getMovieTrailers,
  getTVTrailers,
  getImageUrl
};