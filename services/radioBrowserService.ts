
// FIX: Import Genre type to be used in the new fetchGenres function.
import { Country, Station, Genre } from '../types';
import { RADIO_BROWSER_API_BASE } from '../constants';
import { europeanCountryCodes } from '../data/continents';

export const fetchCountries = async (): Promise<Country[]> => {
  try {
    const response = await fetch(`${RADIO_BROWSER_API_BASE}/countries?order=name`);
    if (!response.ok) {
      throw new Error('Failed to fetch countries');
    }
    const data: Country[] = await response.json();
    return data.filter(c => c.stationcount > 0);
  } catch (error) {
    console.error("Error fetching countries:", error);
    return [];
  }
};

export const fetchStationsByCountry = async (countryCode: string): Promise<Station[]> => {
  try {
    const response = await fetch(`${RADIO_BROWSER_API_BASE}/stations/bycountrycodeexact/${countryCode}?limit=200&order=votes&reverse=true&hidebroken=true&https=true`);
    if (!response.ok) {
      throw new Error(`Failed to fetch stations for ${countryCode}`);
    }
    return response.json();
  } catch (error) {
    console.error(`Error fetching stations for ${countryCode}:`, error);
    return [];
  }
};

export const fetchStationsByTag = async (tag: string): Promise<Station[]> => {
  try {
    const response = await fetch(`${RADIO_BROWSER_API_BASE}/stations/bytag/${encodeURIComponent(tag)}?limit=200&order=votes&reverse=true&hidebroken=true&https=true`);
    if (!response.ok) {
      throw new Error(`Failed to fetch stations for tag ${tag}`);
    }
    return response.json();
  } catch (error) {
    console.error(`Error fetching stations for tag ${tag}:`, error);
    return [];
  }
};

// FIX: Add and export fetchGenres function to fix missing export error in GenreList.tsx.
export const fetchGenres = async (): Promise<Genre[]> => {
  try {
    // Fetches top 100 tags (genres) by station count
    const response = await fetch(`${RADIO_BROWSER_API_BASE}/tags?order=stationcount&reverse=true&hidebroken=true&limit=100`);
    if (!response.ok) {
      throw new Error('Failed to fetch genres');
    }
    const data: Genre[] = await response.json();
    return data.filter(g => g.stationcount > 0);
  } catch (error) {
    console.error("Error fetching genres:", error);
    return [];
  }
};

const publicBroadcasterKeywords = [
    'bbc', 'rai', 'ard', 'deutschlandfunk', 'wdr', 'ndr', 'br', 'swr', 'rbb', 'mdr',
    'radio france', 'france inter', 'france culture', 'france musique', 'fip',
    'rne', 'rtve', 'sveriges radio', 'nrk', 'yle', 'dr', 'rté',
    'npo', 'rtp', 'vrt', 'rtbf', 'srf', 'rts', 'rsi', 'orf'
];

export const fetchFeaturedEuropeanStations = async (): Promise<Station[]> => {
    const genres = ['news', 'talk', 'classical', 'jazz', 'pop', 'top40'];
    const featuredStations: Station[] = [];
    const seenUuids = new Set<string>();

    const addStation = (station: Station) => {
        if (!seenUuids.has(station.stationuuid)) {
            featuredStations.push(station);
            seenUuids.add(station.stationuuid);
        }
    };

    // Pass 1: Prioritize public broadcasters
    for (const genre of genres) {
        if (featuredStations.length >= 4) break;
        try {
            const response = await fetch(`${RADIO_BROWSER_API_BASE}/stations/bytag/${genre}?limit=50&order=votes&reverse=true&hidebroken=true&https=true`);
            if (!response.ok) continue;

            const stations: Station[] = await response.json();
            const europeanPublicStations = stations
                .filter(s => s.countrycode && europeanCountryCodes.includes(s.countrycode.toUpperCase()))
                .filter(s => publicBroadcasterKeywords.some(keyword => s.name.toLowerCase().includes(keyword)));

            for (const station of europeanPublicStations) {
                if (featuredStations.length >= 4) break;
                addStation(station);
            }
        } catch (error) {
            console.error(`Error fetching public stations for genre ${genre}:`, error);
        }
    }
    
    // Pass 2 (Fallback): Fill with popular European stations if needed
    if (featuredStations.length < 4) {
        for (const genre of genres) {
            if (featuredStations.length >= 4) break;
            try {
                const response = await fetch(`${RADIO_BROWSER_API_BASE}/stations/bytag/${genre}?limit=25&order=votes&reverse=true&hidebroken=true&https=true`);
                if (!response.ok) continue;
                
                const stations: Station[] = await response.json();
                const europeanStations = stations.filter(s => s.countrycode && europeanCountryCodes.includes(s.countrycode.toUpperCase()));

                for (const station of europeanStations) {
                    if (featuredStations.length >= 4) break;
                    addStation(station);
                }
            } catch (error) {
                console.error(`Error fetching fallback stations for genre ${genre}:`, error);
            }
        }
    }

    return featuredStations.slice(0, 4);
};

export const fetchStationOfTheDay = async (): Promise<Station | null> => {
    const STATION_OF_THE_DAY_KEY = 'station-of-the-day';
    try {
        const storedData = localStorage.getItem(STATION_OF_THE_DAY_KEY);
        if (storedData) {
            const { station, timestamp } = JSON.parse(storedData);
            const isStillValid = Date.now() - timestamp < 24 * 60 * 60 * 1000;
            if (isStillValid) {
                return station;
            }
        }
    } catch (error) {
        console.error("Error reading station of the day from localStorage", error);
    }

    const genres = ['pop', 'top40', 'hits', 'rock', 'dance'];
    const randomGenre = genres[Math.floor(Math.random() * genres.length)];

    try {
        const response = await fetch(`${RADIO_BROWSER_API_BASE}/stations/bytag/${randomGenre}?limit=100&order=votes&reverse=true&hidebroken=true&https=true`);
        if (response.ok) {
            const stations: Station[] = await response.json();
            const europeanStations = stations.filter(station =>
                station.countrycode && 
                europeanCountryCodes.includes(station.countrycode.toUpperCase()) && 
                station.favicon
            );

            if (europeanStations.length > 0) {
                const stationOfTheDay = europeanStations[Math.floor(Math.random() * europeanStations.length)];
                
                try {
                    localStorage.setItem(STATION_OF_THE_DAY_KEY, JSON.stringify({
                        station: stationOfTheDay,
                        timestamp: Date.now()
                    }));
                } catch (error) {
                    console.error("Error saving station of the day to localStorage", error);
                }

                return stationOfTheDay;
            }
        }
    } catch (error) {
        console.error("Error fetching station of the day:", error);
    }

    return null;
};

// FIX: Add and export fetchAllStationsWithGeo function to fix missing export error in MapView.tsx.
export const fetchAllStationsWithGeo = async (): Promise<Station[]> => {
  try {
    const response = await fetch(`${RADIO_BROWSER_API_BASE}/stations?has_geo_info=true&limit=5000&hidebroken=true&order=votes&reverse=true&https=true`);
    if (!response.ok) {
      throw new Error('Failed to fetch stations with geo information');
    }
    const data: Station[] = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching stations with geo info:", error);
    return [];
  }
};

export const searchStations = async (searchTerm: string, limit: number = 10): Promise<Station[]> => {
  if (!searchTerm.trim()) {
    return [];
  }
  try {
    const response = await fetch(`${RADIO_BROWSER_API_BASE}/stations/byname/${encodeURIComponent(searchTerm)}?limit=${limit}&order=votes&reverse=true&hidebroken=true&https=true`);
    if (!response.ok) {
      throw new Error('Failed to search stations');
    }
    const data: Station[] = await response.json();
    return data;
  } catch (error) {
    console.error("Error searching stations:", error);
    return [];
  }
};
