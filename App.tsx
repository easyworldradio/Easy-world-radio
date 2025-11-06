
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Country, Station } from './types';
import { useFavorites } from './hooks/useFavorites';
import CountryList from './components/CountryList';
import StationList from './components/StationList';
import Header from './components/Header';
import Player from './components/Player';
import FavoritesList from './components/FavoritesList';
import About from './components/About';
import RecentlyPlayedList from './components/RecentlyPlayedList';

type View = 'countries' | 'stations' | 'favorites' | 'about' | 'recentlyPlayed' | 'genreStations';
type Theme = 'light' | 'dark';

export const AppContext = React.createContext<{
  favorites: Station[];
  addFavorite: (station: Station) => void;
  removeFavorite: (station: Station) => void;
  isFavorite: (station: Station) => boolean;
  playingStation: Station | null;
  setPlayingStation: React.Dispatch<React.SetStateAction<Station | null>>;
  isPlaying: boolean;
  setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  theme: Theme;
  toggleTheme: () => void;
  recentlyPlayed: Station[];
  isPlayerExpanded: boolean;
  setIsPlayerExpanded: React.Dispatch<React.SetStateAction<boolean>>;
} | null>(null);

const App: React.FC = () => {
  const [locationPath, setLocationPath] = useState(window.location.hash.substring(1) || '/');
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [playingStation, setPlayingStation] = useState<Station | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentPlaylist, setCurrentPlaylist] = useState<Station[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Station[]>([]);
  const RECENTLY_PLAYED_KEY = 'radio-recently-played';
  const [sleepTimer, setSleepTimer] = useState<number | null>(null);
  const sleepTimerId = useRef<number | null>(null);
  const [isPlayerExpanded, setIsPlayerExpanded] = useState(false);
  const [volume, setVolume] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);

  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites();

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedTheme = window.localStorage.getItem('theme');
      if (storedTheme === 'dark' || storedTheme === 'light') {
        return storedTheme;
      }
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    }
    return 'light';
  });

  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [theme]);

  useEffect(() => {
    try {
        const stored = localStorage.getItem(RECENTLY_PLAYED_KEY);
        if (stored) {
            setRecentlyPlayed(JSON.parse(stored));
        }
    } catch (error) {
        console.error("Could not load recently played from localStorage", error);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  }, []);


  useEffect(() => {
    const handleHashChange = () => {
      setLocationPath(window.location.hash.substring(1) || '/');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);
  
  const addRecentlyPlayed = useCallback((station: Station) => {
    setRecentlyPlayed(prev => {
        const filtered = prev.filter(s => s.stationuuid !== station.stationuuid);
        const newRecentlyPlayed = [station, ...filtered].slice(0, 50);
        
        try {
            localStorage.setItem(RECENTLY_PLAYED_KEY, JSON.stringify(newRecentlyPlayed));
        } catch (error) {
            console.error("Could not save recently played to localStorage", error);
        }
        return newRecentlyPlayed;
    });
  }, []);

  const handlePlayStation = useCallback((station: Station, playlist: Station[] = [], index: number = 0) => {
    if (playingStation?.stationuuid === station.stationuuid) {
      setIsPlaying(prev => !prev);
    } else {
      setPlayingStation(station);
      setCurrentPlaylist(playlist);
      const newIndex = playlist.findIndex(s => s.stationuuid === station.stationuuid);
      setCurrentTrackIndex(newIndex > -1 ? newIndex : 0);
      setIsPlaying(true);
      addRecentlyPlayed(station);
    }
  }, [playingStation, addRecentlyPlayed]);

  const handleSelectAndPlayStation = useCallback((station: Station, playlist: Station[] = [], index: number = 0) => {
    const isSameStation = playingStation?.stationuuid === station.stationuuid;

    if (!isSameStation) {
      setPlayingStation(station);
      setCurrentPlaylist(playlist);
      const newIndex = playlist.findIndex(s => s.stationuuid === station.stationuuid);
      setCurrentTrackIndex(newIndex > -1 ? newIndex : 0);
      addRecentlyPlayed(station);
    }
    
    setIsPlaying(true);
    setIsPlayerExpanded(true);
  }, [playingStation, addRecentlyPlayed]);

  const handleSetSleepTimer = useCallback((minutes: number | null) => {
    if (sleepTimerId.current) {
        clearTimeout(sleepTimerId.current);
    }
    setSleepTimer(minutes);
    if (minutes !== null) {
        sleepTimerId.current = window.setTimeout(() => {
            const audio = audioRef.current;
            if (audio && isPlaying) {
                let currentVolume = audio.volume;
                const fadeOutInterval = setInterval(() => {
                    if (currentVolume > 0.05) {
                        currentVolume -= 0.05;
                        audio.volume = Math.max(currentVolume, 0);
                    } else {
                        clearInterval(fadeOutInterval);
                        setIsPlaying(false);
                        audio.volume = volume; // Restore volume for next playback
                    }
                }, 100); // Fades out over 2 seconds
            } else {
                setIsPlaying(false);
            }
        }, minutes * 60 * 1000);
    } else {
        sleepTimerId.current = null;
    }
  }, [isPlaying, setIsPlaying, volume]);

  useEffect(() => {
      if (!isPlaying && sleepTimer !== null) {
          if (sleepTimerId.current) {
              clearTimeout(sleepTimerId.current);
              sleepTimerId.current = null;
          }
          setSleepTimer(null);
      }
  }, [isPlaying, sleepTimer]);
  
  useEffect(() => {
    if (!playingStation) {
      setIsPlayerExpanded(false);
    }
  }, [playingStation]);

  const currentView: View = useMemo(() => {
    if (locationPath.startsWith('/stations')) return 'stations';
    if (locationPath.startsWith('/genre/')) return 'genreStations';
    if (locationPath.startsWith('/favorites')) return 'favorites';
    if (locationPath.startsWith('/recently-played')) return 'recentlyPlayed';
    if (locationPath.startsWith('/about')) return 'about';
    return 'countries';
  }, [locationPath]);

  const handleCountrySelect = useCallback((country: Country) => {
    setSelectedCountry(country);
    window.location.hash = '/stations';
  }, []);

  const handleBack = useCallback(() => {
    window.location.hash = '/';
  }, []);
  
  const handleShowFavorites = useCallback(() => {
    window.location.hash = '/favorites';
  }, []);

  const handleShowRecentlyPlayed = useCallback(() => {
    window.location.hash = '/recently-played';
  }, []);

  const handleShowAbout = useCallback(() => {
    window.location.hash = '/about';
  }, []);

  const handleShufflePlay = useCallback((playlist: Station[]) => {
    const shuffled = [...playlist].sort(() => Math.random() - 0.5);
    if (shuffled.length > 0) {
      handlePlayStation(shuffled[0], shuffled, 0);
    }
  }, [handlePlayStation]);

  const handlePlayNext = useCallback(() => {
    if (currentPlaylist.length === 0) return;
    const nextIndex = (currentTrackIndex + 1) % currentPlaylist.length;
    setPlayingStation(currentPlaylist[nextIndex]);
    setCurrentTrackIndex(nextIndex);
    setIsPlaying(true);
  }, [currentPlaylist, currentTrackIndex]);
  
  const handlePlayPrev = useCallback(() => {
    if (currentPlaylist.length === 0) return;
    const prevIndex = (currentTrackIndex - 1 + currentPlaylist.length) % currentPlaylist.length;
    setPlayingStation(currentPlaylist[prevIndex]);
    setCurrentTrackIndex(prevIndex);
    setIsPlaying(true);
  }, [currentPlaylist, currentTrackIndex]);

  const contextValue = useMemo(() => ({
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    playingStation,
    setPlayingStation,
    isPlaying,
    setIsPlaying,
    theme, 
    toggleTheme,
    recentlyPlayed,
    isPlayerExpanded,
    setIsPlayerExpanded,
  }), [favorites, addFavorite, removeFavorite, isFavorite, playingStation, isPlaying, theme, toggleTheme, recentlyPlayed, isPlayerExpanded]);

  const renderContent = () => {
    switch (currentView) {
      case 'stations':
        if (selectedCountry) {
          return <StationList country={selectedCountry} onPlay={handlePlayStation} onSelectAndPlay={handleSelectAndPlayStation} />;
        }
        window.location.hash = '/';
        return null;
      case 'genreStations':
        const genre = locationPath.split('/')[2];
        if (genre) {
            return <StationList genre={decodeURIComponent(genre)} onPlay={handlePlayStation} onSelectAndPlay={handleSelectAndPlayStation} />;
        }
        window.location.hash = '/';
        return null;
      case 'favorites':
        return <FavoritesList onPlay={handlePlayStation} onShufflePlay={handleShufflePlay} onSelectAndPlay={handleSelectAndPlayStation} />;
      case 'recentlyPlayed':
        return <RecentlyPlayedList onPlay={handlePlayStation} onSelectAndPlay={handleSelectAndPlayStation} />;
      case 'about':
        return <About />;
      case 'countries':
      default:
        return <CountryList 
                  onCountrySelect={handleCountrySelect} 
                  onPlay={handlePlayStation}
                  onSelectAndPlay={handleSelectAndPlayStation}
                />;
    }
  };

  return (
    <AppContext.Provider value={contextValue}>
      <div className="min-h-screen font-sans text-light-text-primary bg-light-bg">
        <Header 
          currentView={currentView} 
          onBack={handleBack} 
          onShowFavorites={handleShowFavorites}
          onShowRecentlyPlayed={handleShowRecentlyPlayed}
          onShowAbout={handleShowAbout}
        />
        <main className="transition-all duration-300 pt-20 pb-24">
          {renderContent()}
        </main>
        <Player 
          onPlayNext={handlePlayNext} 
          onPlayPrev={handlePlayPrev}
          isPlaylistActive={currentPlaylist.length > 1}
          sleepTimer={sleepTimer}
          onSetSleepTimer={handleSetSleepTimer}
          audioRef={audioRef}
          volume={volume}
          onVolumeChange={setVolume}
        />
      </div>
    </AppContext.Provider>
  );
};

export default App;
