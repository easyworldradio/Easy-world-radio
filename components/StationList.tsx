
import React, { useState, useEffect, useMemo, useContext, useRef } from 'react';
import { Country, Station } from '../types';
import { fetchStationsByCountry, fetchStationsByTag } from '../services/radioBrowserService';
import StationCard from './StationCard';
import Loader from './Loader';
import { AppContext } from '../App';
import { SearchIcon, ChevronDownIcon, XIcon, TagIcon } from './icons';

interface StationListProps {
  country?: Country;
  genre?: string;
  onPlay: (station: Station, playlist: Station[], index: number) => void;
  onSelectAndPlay: (station: Station, playlist: Station[], index: number) => void;
}

type SortOption = 'popularity' | 'name' | 'bitrate';

const StationList: React.FC<StationListProps> = ({ country, genre, onPlay, onSelectAndPlay }) => {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [isGenreDropdownOpen, setIsGenreDropdownOpen] = useState(false);
  const [genreSearchTerm, setGenreSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('popularity');
  const [visibleItems, setVisibleItems] = useState(false);
  const appContext = useContext(AppContext);
  const genreFilterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (genreFilterRef.current && !genreFilterRef.current.contains(event.target as Node)) {
            setIsGenreDropdownOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setVisibleItems(false);
    const loadStations = async () => {
      setLoading(true);
      let data: Station[] = [];
      if (country) {
        data = await fetchStationsByCountry(country.iso_3166_1);
      } else if (genre) {
        data = await fetchStationsByTag(genre);
      }
      setStations(data);
      setLoading(false);
      setTimeout(() => setVisibleItems(true), 50);
    };
    loadStations();
  }, [country, genre]);
  
  const genres = useMemo(() => {
    const allTags = stations
      .flatMap(s => s.tags.split(','))
      .map(tag => tag.trim().toLowerCase())
      .filter(tag => tag.length > 0 && isNaN(parseInt(tag)));
    
    const uniqueTags = [...new Set(allTags)];
    return uniqueTags.sort();
  }, [stations]);

  const handleGenreToggle = (genreToToggle: string) => {
    setSelectedGenres(prev => 
        prev.includes(genreToToggle) 
            ? prev.filter(g => g !== genreToToggle)
            : [...prev, genreToToggle]
    );
  };

  const filteredDropdownGenres = useMemo(() => {
    if (!genreSearchTerm) return genres;
    return genres.filter(g => g.toLowerCase().includes(genreSearchTerm.toLowerCase()));
  }, [genres, genreSearchTerm]);

  const filteredStations = useMemo(() => {
    return stations
      .filter(station => {
        const searchTermMatch = station.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          station.tags.toLowerCase().includes(searchTerm.toLowerCase());
        
        const stationTags = station.tags.toLowerCase().split(',').map(t => t.trim()).filter(Boolean);
        const genreMatch = selectedGenres.length === 0 
            ? true 
            : selectedGenres.every(selectedGenre => stationTags.includes(selectedGenre));

        return searchTermMatch && genreMatch;
      })
      .sort((a, b) => {
        switch (sortOption) {
          case 'name':
            return a.name.localeCompare(b.name);
          case 'bitrate':
            return b.bitrate - a.bitrate;
          case 'popularity':
          default:
            return b.votes - a.votes;
        }
      });
  }, [stations, searchTerm, selectedGenres, sortOption]);

  const renderHeader = () => {
    if (country) {
        return (
            <div className="flex items-center mb-4">
                <img src={`https://flagcdn.com/w40/${country.iso_3166_1.toLowerCase()}.png`} alt={`${country.name} flag`} width="30" className="mr-3 shadow-sm rounded-sm" />
                <h2 className="text-4xl font-bold">{country.name}</h2>
            </div>
        );
    }
    if (genre) {
        return (
            <div className="flex items-center mb-4">
                <div className="w-[30px] h-[30px] mr-3 rounded-sm bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                    <TagIcon className="w-5 h-5" />
                </div>
                <h2 className="text-4xl font-bold capitalize">{genre}</h2>
            </div>
        );
    }
    return null;
  }

  if (loading) {
    return <Loader />;
  }
  
  if (!appContext) return null;

  return (
    <div className="container mx-auto px-4 py-4">
      {renderHeader()}
      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 mb-4">
        <div className="relative flex-grow sm:flex-grow-[2]">
            <input
              type="text"
              placeholder="Search by station name or tag..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-light-search-bg rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-light-text-secondary"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-light-text-secondary">
                <SearchIcon className="w-5 h-5"/>
            </div>
        </div>
        <div ref={genreFilterRef} className="relative sm:w-auto sm:min-w-[180px] flex-grow">
          <button
              onClick={() => setIsGenreDropdownOpen(prev => !prev)}
              className="w-full flex items-center justify-between text-left appearance-none pl-4 pr-10 py-2.5 bg-light-search-bg rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-primary text-light-text-primary"
              aria-haspopup="listbox"
              aria-expanded={isGenreDropdownOpen}
          >
              <span className="truncate">
                  {selectedGenres.length > 0 ? `Genre (${selectedGenres.length})` : 'All Genres'}
              </span>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-light-text-secondary pointer-events-none">
                  <ChevronDownIcon className={`w-5 h-5 transition-transform ${isGenreDropdownOpen ? 'rotate-180' : ''}`} />
              </div>
          </button>
          {isGenreDropdownOpen && (
              <div className="absolute z-20 top-full mt-2 w-full sm:w-72 bg-light-surface rounded-lg shadow-lg border border-light-divider max-h-80 flex flex-col">
                  <div className="p-2 border-b border-light-divider sticky top-0 bg-light-surface">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search genres..."
                        value={genreSearchTerm}
                        onChange={e => setGenreSearchTerm(e.target.value)}
                        className="w-full pl-8 pr-4 py-1.5 bg-light-search-bg rounded-md border-none text-sm focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-light-text-secondary"
                        autoFocus
                      />
                      <div className="absolute left-2 top-1/2 -translate-y-1/2 text-light-text-secondary">
                        <SearchIcon className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                  <div className="overflow-y-auto">
                      {filteredDropdownGenres.length > 0 ? (
                        filteredDropdownGenres.map(g => (
                          <label key={g} className="flex items-center p-3 cursor-pointer hover:bg-light-search-bg/50 transition-colors">
                              <input
                                  type="checkbox"
                                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                  checked={selectedGenres.includes(g)}
                                  onChange={() => handleGenreToggle(g)}
                              />
                              <span className="ml-3 text-sm font-medium text-light-text-primary capitalize">{g}</span>
                          </label>
                        ))
                      ) : (
                        <p className="text-center text-sm text-light-text-secondary p-4">No genres found.</p>
                      )}
                  </div>
              </div>
          )}
        </div>
        <div className="relative sm:w-auto sm:min-w-[180px] flex-grow">
            <select
                value={sortOption}
                onChange={e => setSortOption(e.target.value as SortOption)}
                className="w-full appearance-none pl-4 pr-10 py-2.5 bg-light-search-bg rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-primary text-light-text-primary"
                aria-label="Sort by"
            >
                <option value="popularity">By Popularity</option>
                <option value="name">By Name (A-Z)</option>
                <option value="bitrate">By Bitrate (High)</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-light-text-secondary pointer-events-none">
                <ChevronDownIcon className="w-5 h-5" />
            </div>
        </div>
      </div>
      
      {selectedGenres.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2 items-center">
            {selectedGenres.map(genre => (
                <div key={genre} className="flex items-center gap-1 bg-primary/10 text-primary text-sm font-semibold pl-3 pr-2 py-1 rounded-full animate-fade-in-up">
                    <span className="capitalize">{genre}</span>
                    <button onClick={() => handleGenreToggle(genre)} className="hover:bg-primary/20 rounded-full p-0.5" aria-label={`Remove ${genre} filter`}>
                        <XIcon className="w-3.5 h-3.5" />
                    </button>
                </div>
            ))}
            <button 
                onClick={() => setSelectedGenres([])} 
                className="text-sm text-accent hover:underline animate-fade-in-up"
            >
                Clear all
            </button>
        </div>
      )}

      <div className="mb-4 text-sm text-light-text-secondary">
        {searchTerm || selectedGenres.length > 0
            ? `${filteredStations.length} stations found` 
            : `Listing ${stations.length} stations`}
      </div>
      <div className="bg-light-surface rounded-lg divide-y divide-light-divider overflow-hidden">
        {filteredStations.map((station, index) => (
          <StationCard
            key={station.stationuuid}
            station={station}
            onPlay={() => onPlay(station, filteredStations, index)}
            onSelect={() => onSelectAndPlay(station, filteredStations, index)}
            isPlaying={appContext.playingStation?.stationuuid === station.stationuuid && appContext.isPlaying}
            isFavorite={appContext.isFavorite(station)}
            onToggleFavorite={() => appContext.isFavorite(station) ? appContext.removeFavorite(station) : appContext.addFavorite(station)}
            isVisible={visibleItems}
            animationDelay={index * 30}
          />
        ))}
        {filteredStations.length === 0 && (searchTerm || selectedGenres.length > 0) && (
            <div className="text-center py-8 text-light-text-secondary">
                <p>No stations found matching your criteria.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default StationList;
