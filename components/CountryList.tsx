
import React, { useState, useEffect, useMemo, useContext } from 'react';
import { Country, Station } from '../types';
import { fetchCountries, fetchFeaturedEuropeanStations, searchStations, fetchStationOfTheDay } from '../services/radioBrowserService';
import Loader from './Loader';
import { SearchIcon, ChevronRightIcon } from './icons';
import { continents } from '../data/continents';
import StationCard from './StationCard';
import { AppContext } from '../App';
import StationOfTheDay from './StationOfTheDay';
import GenreList from './GenreList';

interface CountryListProps {
  onCountrySelect: (country: Country) => void;
  onPlay: (station: Station, playlist: Station[], index: number) => void;
  onSelectAndPlay: (station: Station, playlist: Station[], index: number) => void;
}

const CountryList: React.FC<CountryListProps> = ({ onCountrySelect, onPlay, onSelectAndPlay }) => {
  const [countries, setCountries] = useState<Country[]>([]);
  const [featuredStations, setFeaturedStations] = useState<Station[]>([]);
  const [stationOfTheDay, setStationOfTheDay] = useState<Station | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleItems, setVisibleItems] = useState(false);
  const [selectedContinent, setSelectedContinent] = useState<string>('all');
  const [stationSearchResults, setStationSearchResults] = useState<Station[]>([]);
  const [isSearchingStations, setIsSearchingStations] = useState(false);
  const [filterMode, setFilterMode] = useState<'continents' | 'genres'>('continents');
  const appContext = useContext(AppContext);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [countriesData, featuredData, stationOfTheDayData] = await Promise.all([
        fetchCountries(),
        fetchFeaturedEuropeanStations(),
        fetchStationOfTheDay()
      ]);
      setCountries(countriesData);
      setFeaturedStations(featuredData);
      setStationOfTheDay(stationOfTheDayData);
      setLoading(false);
      setTimeout(() => setVisibleItems(true), 50);
    };
    loadData();
  }, []);

  useEffect(() => {
    const searchForStations = async () => {
      if (searchTerm.trim().length < 3) {
        setStationSearchResults([]);
        setIsSearchingStations(false);
        return;
      }
      setIsSearchingStations(true);
      // Limit to top 3 results
      const results = await searchStations(searchTerm, 3);
      setStationSearchResults(results);
      setIsSearchingStations(false);
    };

    const debounceTimer = setTimeout(() => {
      searchForStations();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const filteredCountries = useMemo(() => {
    const continentCountryCodes = selectedContinent === 'all'
      ? null
      : continents.find(c => c.code === selectedContinent)?.countries;

    const continentCountries = continentCountryCodes
      ? countries.filter(country => continentCountryCodes.includes(country.iso_3166_1.toUpperCase()))
      : countries;

    if (!searchTerm) return continentCountries;
    
    return continentCountries.filter(country =>
      country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      country.iso_3166_1.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [countries, searchTerm, selectedContinent]);
  
  const groupedCountries = useMemo(() => {
    return filteredCountries.reduce<Record<string, Country[]>>((acc, country) => {
        const firstLetter = country.name.charAt(0).toUpperCase();
        if (!acc[firstLetter]) {
            acc[firstLetter] = [];
        }
        acc[firstLetter].push(country);
        return acc;
    }, {});
  }, [filteredCountries]);

  const handleGenreSelect = (genre: string) => {
    window.location.hash = `/genre/${encodeURIComponent(genre)}`;
  };

  if (!appContext) return null;
  
  if (loading) {
      return <Loader />;
  }

  return (
    <div className="container mx-auto px-4 py-4">
        <p className="text-center text-sm text-light-text-secondary mb-4 animate-fade-in-up">
            Designed in Hamburg by Studio Mitsun to listen to different sounds from all over the world.
        </p>
        <div className="relative mb-4">
            <input
            type="text"
            placeholder="Search for a country or station"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-light-search-bg rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-light-text-secondary"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-light-text-secondary">
                <SearchIcon className="w-5 h-5"/>
            </div>
        </div>
        
        {(isSearchingStations || stationSearchResults.length > 0) && (
            <div className="mb-6">
                <h2 className="text-2xl font-bold mb-3 text-light-text-primary">Best Matches</h2>
                <div className="bg-light-surface rounded-lg divide-y divide-light-divider overflow-hidden">
                {isSearchingStations ? (
                    <div className="p-4 flex justify-center items-center">
                        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    stationSearchResults.map((station, index) => (
                        <StationCard
                            key={station.stationuuid}
                            station={station}
                            onPlay={() => onPlay(station, stationSearchResults, index)}
                            onSelect={() => onSelectAndPlay(station, stationSearchResults, index)}
                            isPlaying={appContext.playingStation?.stationuuid === station.stationuuid && appContext.isPlaying}
                            isFavorite={appContext.isFavorite(station)}
                            onToggleFavorite={() => appContext.isFavorite(station) ? appContext.removeFavorite(station) : appContext.addFavorite(station)}
                            isVisible={true}
                            animationDelay={index * 50}
                        />
                    ))
                )}
                </div>
            </div>
        )}

        {/* Banner */}
        <div className="w-full max-w-[320px] h-[100px] mx-auto my-6 bg-light-surface rounded-lg border border-light-divider flex flex-col items-center justify-center text-center p-4 shadow-sm animate-fade-in-up">
            <p className="font-semibold text-light-text-primary text-[6pt]">Your radio will be here</p>
            <a href="mailto:studiomitsun@gmail.com" className="text-light-text-secondary mt-1 hover:text-primary text-[6pt]">
                studiomitsun@gmail.com
            </a>
        </div>

        {stationOfTheDay && (
            <div className="animate-fade-in-up">
                <h2 className="text-2xl font-bold mb-3 mt-6 text-light-text-primary">Station of the Day</h2>
                <StationOfTheDay 
                    station={stationOfTheDay}
                    onPlay={() => onPlay(stationOfTheDay, [stationOfTheDay], 0)}
                    onSelect={() => onSelectAndPlay(stationOfTheDay, [stationOfTheDay], 0)}
                />
            </div>
        )}

        <h2 className="text-2xl font-bold mb-3 mt-6 text-light-text-primary">Featured from Europe</h2>
        <div className="bg-light-surface rounded-lg divide-y divide-light-divider mb-6 overflow-hidden">
            {featuredStations.length > 0 ? (
            featuredStations.map((station, index) => (
                <StationCard
                key={station.stationuuid}
                station={station}
                onPlay={() => onPlay(station, featuredStations, index)}
                onSelect={() => onSelectAndPlay(station, featuredStations, index)}
                isPlaying={appContext.playingStation?.stationuuid === station.stationuuid && appContext.isPlaying}
                isFavorite={appContext.isFavorite(station)}
                onToggleFavorite={() => appContext.isFavorite(station) ? appContext.removeFavorite(station) : appContext.addFavorite(station)}
                isVisible={visibleItems}
                animationDelay={index * 50}
                />
            ))
            ) : (
            <p className="p-4 text-light-text-secondary">No featured stations found.</p>
            )}
        </div>

        <h2 className="text-2xl font-bold mb-3 text-light-text-primary">Continents & Genres</h2>
        <div className="flex bg-light-search-bg rounded-lg p-1 mb-4">
            <button onClick={() => setFilterMode('continents')} className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition-colors ${filterMode === 'continents' ? 'bg-light-surface text-primary shadow-sm' : 'text-light-text-secondary'}`}>
                Continents
            </button>
            <button onClick={() => setFilterMode('genres')} className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition-colors ${filterMode === 'genres' ? 'bg-light-surface text-primary shadow-sm' : 'text-light-text-secondary'}`}>
                Genres
            </button>
        </div>
        
        {filterMode === 'continents' ? (
          <>
            <div className="flex flex-wrap gap-2 mb-4">
              <button 
                onClick={() => setSelectedContinent('all')}
                className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors ${selectedContinent === 'all' ? 'bg-primary text-white' : 'bg-light-surface text-light-text-primary hover:bg-slate-100'}`}
              >
                All
              </button>
              {continents.map(continent => (
                <button 
                    key={continent.code}
                    onClick={() => setSelectedContinent(continent.code)}
                    className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors ${selectedContinent === continent.code ? 'bg-primary text-white' : 'bg-light-surface text-light-text-primary hover:bg-slate-100'}`}
                >
                    {continent.name}
                </button>
              ))}
            </div>
            
            {filteredCountries.length > 0 ? (
                Object.keys(groupedCountries).sort().map(letter => (
                <div key={letter}>
                    <h3 className="sticky top-16 z-[5] bg-light-bg py-2 px-1 font-bold text-primary text-lg">{letter}</h3>
                    <div className="bg-light-surface rounded-lg divide-y divide-light-divider overflow-hidden mb-4">
                    {groupedCountries[letter].map((country, index) => (
                        <div
                        key={country.iso_3166_1}
                        onClick={() => onCountrySelect(country)}
                        className={`flex items-center p-3 cursor-pointer hover:bg-slate-100 transition-all duration-300 ${visibleItems ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
                        style={{ transitionDelay: `${index * 25}ms` }}
                        >
                        <span className="text-2xl mr-4 flex-shrink-0">{country.iso_3166_1 ? 
                            <img src={`https://flagcdn.com/w40/${country.iso_3166_1.toLowerCase()}.png`} alt={`${country.name} flag`} width="30" className="rounded-sm" /> 
                            : <span className="w-[30px] text-center">🌍</span>
                        }</span>
                        <span className="flex-grow font-medium truncate">{country.name}</span>
                        <span className="text-sm text-light-text-secondary mr-2">{country.stationcount}</span>
                        <ChevronRightIcon className="w-5 h-5 text-light-text-secondary/70" />
                        </div>
                    ))}
                    </div>
                </div>
                ))
            ) : (
                <div className="text-center py-8 text-light-text-secondary">
                  <p>No countries found matching your criteria.</p>
                </div>
            )}
          </>
        ) : (
          <GenreList onGenreSelect={handleGenreSelect} />
        )}
    </div>
  );
};

export default CountryList;
