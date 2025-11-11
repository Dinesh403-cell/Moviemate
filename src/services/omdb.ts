import axios from 'axios';

// Read the OMDb API key from Vite env. Vite exposes env vars via import.meta.env
// Use the provided fallback key if no VITE_OMDB_API_KEY is set.
const API_KEY = (import.meta as any).env?.VITE_OMDB_API_KEY ?? 'dff5b9b7';
const BASE_URL = 'https://www.omdbapi.com/';

const omdb = axios.create({
  baseURL: BASE_URL,
  // Note: api key is sent per-request via params rather than as a default param
});

// Basic types for returned data (partial, enough for typical usage)
export interface OmdbMovie {
  Title: string;
  Year: string;
  Rated?: string;
  Released?: string;
  Runtime?: string;
  Genre?: string;
  Director?: string;
  Writer?: string;
  Actors?: string;
  Plot?: string;
  Language?: string;
  Country?: string;
  Awards?: string;
  Poster?: string;
  Ratings?: Array<{ Source: string; Value: string }>;
  Metascore?: string;
  imdbRating?: string;
  imdbVotes?: string;
  imdbID: string;
  Type?: string;
  DVD?: string;
  BoxOffice?: string;
  Production?: string;
  Website?: string;
  Response: 'True' | 'False';
  Error?: string;
}

export interface OmdbSearchResult {
  Search?: OmdbMovie[];
  totalResults?: string;
  Response: 'True' | 'False';
  Error?: string;
}

// Get a single movie/series by IMDb ID (i parameter)
export const getById = async (imdbId: string): Promise<OmdbMovie> => {
  try {
    const resp = await omdb.get('/', {
      params: {
        i: imdbId,
        apikey: API_KEY,
        plot: 'full'
      }
    });
    return resp.data as OmdbMovie;
  } catch (err) {
    console.error('Error fetching OMDb by ID:', err);
    throw err;
  }
};

// Get a single movie/series by exact title
export const getByTitle = async (title: string, year?: string): Promise<OmdbMovie> => {
  try {
    const params: any = { t: title, apikey: API_KEY, plot: 'full' };
    if (year) params.y = year;
    const resp = await omdb.get('/', { params });
    return resp.data as OmdbMovie;
  } catch (err) {
    console.error('Error fetching OMDb by title:', err);
    throw err;
  }
};

// Search by title (s parameter) - returns the search result object
export const search = async (query: string, page: number = 1): Promise<OmdbSearchResult> => {
  try {
    if (!query) return { Response: 'False', Error: 'Empty query' } as OmdbSearchResult;
    const resp = await omdb.get('/', {
      params: {
        s: query,
        page,
        apikey: API_KEY
      }
    });
    return resp.data as OmdbSearchResult;
  } catch (err) {
    console.error('Error searching OMDb:', err);
    throw err;
  }
};

export default {
  getById,
  getByTitle,
  search
};
