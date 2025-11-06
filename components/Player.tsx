import React, { useRef, useEffect, useState, useContext } from 'react';
import { AppContext } from '../App';
import { Station } from '../types';
import { PlayIcon, PauseIcon, SkipBackIcon, SkipForwardIcon, HeartIcon, TimerIcon, VolumeMuteIcon, VolumeDownIcon, VolumeUpIcon, RadioIcon, ChevronUpIcon, ChevronDownIcon } from './icons';

interface PlayerProps {
  onPlayNext: () => void;
  onPlayPrev: () => void;
  isPlaylistActive: boolean;
  sleepTimer: number | null;
  onSetSleepTimer: (minutes: number | null) => void;
  audioRef: React.RefObject<HTMLAudioElement>;
  volume: number;
  onVolumeChange: (newVolume: number) => void;
}

const Player: React.FC<PlayerProps> = ({ onPlayNext, onPlayPrev, isPlaylistActive, sleepTimer, onSetSleepTimer, audioRef, volume, onVolumeChange }) => {
  const appContext = useContext(AppContext);
  
  // All hooks must be called at the top level, before any conditional returns.
  const [faviconError, setFaviconError] = useState(false);
  const [showLogoOverlay, setShowLogoOverlay] = useState(false);
  const [isTimerMenuOpen, setIsTimerMenuOpen] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<string | null>(null);
  const timerMenuRef = useRef<HTMLDivElement>(null);
  const [touchStartY, setTouchStartY] = useState(0);
  const [touchDeltaY, setTouchDeltaY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const {
    playingStation: station,
    isPlaying,
    setIsPlaying,
    isFavorite,
    addFavorite,
    removeFavorite,
    isPlayerExpanded: isExpanded,
    setIsPlayerExpanded: setIsExpanded,
  } = appContext || {}; // Default to empty object to avoid crash if context is null

  useEffect(() => {
    let intervalId: number | undefined;

    if (station && isExpanded && isPlaying) {
      intervalId = window.setInterval(() => {
        setShowLogoOverlay(true);
        setTimeout(() => {
          setShowLogoOverlay(false);
        }, 3000); // Show for 3 seconds
      }, 5000); // Repeat every 5 seconds
    } else {
      setShowLogoOverlay(false); // Ensure it's hidden otherwise
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isExpanded, isPlaying, station]);

  const handleAudioError = (e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
    const audio = audioRef.current;
    if (!audio || !station || !setIsPlaying) return;

    console.error('Audio playback error occurred.', audio.error);

    // Wait a bit before retrying
    setTimeout(() => {
      // Re-check conditions inside timeout as state might have changed
      if (audioRef.current && appContext?.isPlaying && appContext?.playingStation?.stationuuid === station.stationuuid) {
          console.log('Attempting to recover from audio error...');
          audioRef.current.load();
          audioRef.current.play().catch(playError => {
              console.error('Failed to resume playback after error:', playError);
              if (setIsPlaying) setIsPlaying(false);
          });
      }
    }, 1000);
  };

  const handleAudioStalled = () => {
    const audio = audioRef.current;
    if (!audio || !station || !setIsPlaying) return;

    console.warn('Audio stream stalled. Attempting to recover.');
    setTimeout(() => {
        // Re-check conditions inside timeout as state might have changed
        if (audioRef.current && appContext?.isPlaying && appContext?.playingStation?.stationuuid === station.stationuuid) {
            console.log('Attempting to recover from audio stall...');
            audioRef.current.load();
            audioRef.current.play().catch(playError => {
                console.error('Failed to resume playback after stall:', playError);
                if (setIsPlaying) setIsPlaying(false);
            });
        }
    }, 2000); // Longer delay for stalls
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !station || !setIsPlaying) return;

    if (isPlaying) {
      if (audio.src !== station.url_resolved) {
        audio.src = station.url_resolved;
        audio.load();
      }
      
      audio.play().catch(error => {
        console.error("Audio playback failed:", error);
        setIsPlaying(false);
      });

    } else {
      audio.pause();
    }
  }, [isPlaying, station, setIsPlaying, audioRef]);
  
  useEffect(() => {
      if (station) {
        setFaviconError(false);
      }
  }, [station?.favicon]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (timerMenuRef.current && !timerMenuRef.current.contains(event.target as Node)) {
            setIsTimerMenuOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    let interval: number | null = null;
    if (sleepTimer !== null) {
      const endTime = Date.now() + sleepTimer * 60 * 1000;

      const updateRemaining = () => {
        const remainingMs = endTime - Date.now();
        if (remainingMs <= 0) {
          setTimeRemaining(null);
          if (interval) clearInterval(interval);
          return;
        }
        const totalSeconds = Math.floor(remainingMs / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      };

      updateRemaining();
      interval = window.setInterval(updateRemaining, 1000);
    } else {
      setTimeRemaining(null);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [sleepTimer]);

  const safeFavicon = station ? (faviconError || !station.favicon ? `https://picsum.photos/seed/${station.stationuuid}/256` : station.favicon) : '';

  useEffect(() => {
    if ('mediaSession' in navigator) {
      if (station && setIsPlaying) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: station.name,
          artist: station.country || 'Radio',
          album: 'Easy World Radio',
          artwork: [{ src: safeFavicon }],
        });

        navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';

        navigator.mediaSession.setActionHandler('play', () => setIsPlaying(true));
        navigator.mediaSession.setActionHandler('pause', () => setIsPlaying(false));
        
        if (isPlaylistActive) {
          navigator.mediaSession.setActionHandler('nexttrack', onPlayNext);
          navigator.mediaSession.setActionHandler('previoustrack', onPlayPrev);
        } else {
          navigator.mediaSession.setActionHandler('nexttrack', null);
          navigator.mediaSession.setActionHandler('previoustrack', null);
        }
      } else {
          navigator.mediaSession.metadata = null;
          navigator.mediaSession.playbackState = 'none';
          navigator.mediaSession.setActionHandler('play', null);
          navigator.mediaSession.setActionHandler('pause', null);
          navigator.mediaSession.setActionHandler('nexttrack', null);
          navigator.mediaSession.setActionHandler('previoustrack', null);
      }
    }
    
    return () => {
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = null;
        navigator.mediaSession.playbackState = 'none';
        navigator.mediaSession.setActionHandler('play', null);
        navigator.mediaSession.setActionHandler('pause', null);
        navigator.mediaSession.setActionHandler('nexttrack', null);
        navigator.mediaSession.setActionHandler('previoustrack', null);
      }
    };
  }, [station, isPlaying, onPlayNext, onPlayPrev, isPlaylistActive, safeFavicon, setIsPlaying]);

  if (!appContext || !station) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-20" aria-label="Player is empty">
        <div className="container mx-auto p-2">
          <div className="bg-light-surface/80 backdrop-blur-xl rounded-lg p-2 flex items-center justify-center space-x-3 shadow-lg border border-light-divider/50 h-[56px]">
            <RadioIcon className="w-6 h-6 text-light-text-secondary" />
            <p className="text-light-text-secondary text-sm">Select a station to start listening</p>
          </div>
        </div>
      </div>
    );
  }

  const isCurrentStationFavorite = isFavorite(station);
  const locationDisplay = [station.state, station.country]
      .filter(s => typeof s === 'string' && s)
      .join(', ');

  const handleFaviconError = () => {
    setFaviconError(true);
  };

  const togglePlayPause = () => {
    setIsPlaying(prev => !prev);
  };
  
  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrentStationFavorite) {
      removeFavorite(station);
    } else {
      addFavorite(station);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isExpanded) return;
    setIsDragging(true);
    setTouchStartY(e.targetTouches[0].clientY);
    setTouchDeltaY(0);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isExpanded || !isDragging) return;
    const currentY = e.targetTouches[0].clientY;
    const delta = currentY - touchStartY;
    if (delta > 0) {
      setTouchDeltaY(delta);
    }
  };

  const handleTouchEnd = () => {
    if (!isExpanded) return;
    if (touchDeltaY > 100) {
      setIsExpanded(false);
    }
    setTouchDeltaY(0);
    setIsDragging(false);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onVolumeChange(parseFloat(e.target.value));
  };

  const toggleMute = () => {
      onVolumeChange(volume > 0 ? 0 : 1);
  };

  const getVolumeIcon = () => {
      if (volume === 0) {
          return <VolumeMuteIcon className="w-6 h-6" />;
      }
      if (volume < 0.5) {
          return <VolumeDownIcon className="w-6 h-6" />;
      }
      return <VolumeUpIcon className="w-6 h-6" />;
  };

  const timerOptions = [5, 10, 15, 30, 45, 60];

  const renderTimerMenu = () => (
      <div ref={timerMenuRef} className="absolute bottom-full right-0 mb-2 w-48 bg-light-surface rounded-lg shadow-lg border border-light-divider p-2 z-30">
          <div className="flex justify-between items-center px-2 pb-1">
            <p className="text-sm font-medium">Sleep Timer</p>
            {timeRemaining && <p className="text-sm text-primary font-mono">{timeRemaining}</p>}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-1">
            {timerOptions.map((t) => (
                <button key={t} onClick={() => { onSetSleepTimer(t); setIsTimerMenuOpen(false); }} className="w-full text-center text-sm px-2 py-1.5 rounded hover:bg-light-search-bg">{t} min</button>
            ))}
          </div>
          {sleepTimer && <button onClick={() => { onSetSleepTimer(null); setIsTimerMenuOpen(false); }} className="w-full text-center text-sm mt-2 px-2 py-1.5 rounded text-accent hover:bg-accent/10">Cancel Timer</button>}
      </div>
  );
  
  const dragStyle = isDragging ? { transform: `translateY(${touchDeltaY}px)` } : {};

  return (
    <>
      <audio ref={audioRef} onEnded={onPlayNext} onError={handleAudioError} onStalled={handleAudioStalled} crossOrigin="anonymous"></audio>
      
      <div
        className={`fixed inset-0 z-30 bg-light-bg transform transition-transform duration-500 ease-in-out ${isExpanded ? 'translate-y-0' : 'translate-y-full'}`}
        style={dragStyle}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        aria-hidden={!isExpanded}
      >
        <div className="container mx-auto h-full flex flex-col p-4 pt-8">
            <div className="flex-shrink-0 flex justify-between items-center mb-6">
                <button onClick={() => setIsExpanded(false)} className="p-2 -ml-2 text-primary" aria-label="Collapse player">
                    <ChevronDownIcon className="w-8 h-8"/>
                </button>
                <div className="text-center">
                    <p className="text-sm font-medium text-light-text-secondary">NOW PLAYING</p>
                    <p className="font-bold text-lg text-light-text-primary truncate max-w-xs">{station.name}</p>
                </div>
                <div className="relative">
                    <button onClick={() => setIsTimerMenuOpen(prev => !prev)} className={`p-2 rounded-full transition-colors ${sleepTimer ? 'text-primary bg-primary/10' : 'text-light-text-secondary hover:bg-light-search-bg'}`} aria-label="Sleep timer">
                        <TimerIcon className="w-6 h-6"/>
                    </button>
                    {isTimerMenuOpen && isExpanded && renderTimerMenu()}
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-center items-center mb-6">
              <div className="relative w-full max-w-xs aspect-square">
                  <img
                      src={safeFavicon}
                      alt={`${station.name} logo`}
                      className="w-full h-full rounded-2xl object-cover shadow-2xl bg-light-search-bg"
                      onError={handleFaviconError}
                  />
                  <div className={`absolute inset-0 bg-black/30 rounded-2xl flex items-center justify-center transition-opacity duration-300 ${showLogoOverlay ? 'opacity-100' : 'opacity-0'}`}>
                      <RadioIcon className="w-24 h-24 text-white/50"/>
                  </div>
              </div>
            </div>

            <div className="flex-shrink-0">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h2 className="text-2xl font-bold text-light-text-primary truncate">{station.name}</h2>
                        <p className="text-light-text-secondary truncate">{locationDisplay}</p>
                    </div>
                    <button onClick={handleToggleFavorite} className={`p-3 rounded-full transition-colors ${isCurrentStationFavorite ? 'text-accent bg-accent/10' : 'text-light-text-secondary bg-light-search-bg'}`} aria-label="Toggle favorite">
                        <HeartIcon className="w-7 h-7" isFilled={isCurrentStationFavorite} />
                    </button>
                </div>

                <div className="flex items-center justify-center gap-6 my-6">
                    <button onClick={onPlayPrev} disabled={!isPlaylistActive} className="p-2 text-light-text-secondary disabled:opacity-30 disabled:cursor-not-allowed">
                        <SkipBackIcon className="w-9 h-9" />
                    </button>
                    <button onClick={togglePlayPause} className="p-4 bg-primary text-white rounded-full shadow-lg">
                        {isPlaying ? <PauseIcon className="w-12 h-12"/> : <PlayIcon className="w-12 h-12"/>}
                    </button>
                    <button onClick={onPlayNext} disabled={!isPlaylistActive} className="p-2 text-light-text-secondary disabled:opacity-30 disabled:cursor-not-allowed">
                        <SkipForwardIcon className="w-9 h-9" />
                    </button>
                </div>

                <div className="flex items-center gap-3">
                    <button onClick={toggleMute} className="p-2 text-light-text-secondary">
                        {getVolumeIcon()}
                    </button>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volume}
                        onChange={handleVolumeChange}
                        className="w-full h-2 bg-light-search-bg rounded-lg appearance-none cursor-pointer accent-primary"
                        aria-label="Volume slider"
                    />
                </div>
            </div>
        </div>
      </div>

      <div 
        className={`fixed bottom-0 left-0 right-0 z-20 transition-transform duration-500 ease-in-out ${isExpanded ? 'translate-y-full' : 'translate-y-0'}`}
        aria-hidden={isExpanded}
      >
        <div className="container mx-auto p-2">
            <div className="bg-light-surface/80 backdrop-blur-xl rounded-lg p-2 flex items-center space-x-3 shadow-lg border border-light-divider/50">
                <img src={safeFavicon} alt="" className="w-10 h-10 rounded-md flex-shrink-0" onError={handleFaviconError} />
                <div className="flex-1 min-w-0" onClick={() => setIsExpanded(true)}>
                    <p className="font-semibold text-sm truncate">{station.name}</p>
                    <p className="text-xs text-light-text-secondary truncate">{station.country}</p>
                </div>
                <div className="flex items-center space-x-1">
                    <div className="relative">
                      <button onClick={() => setIsTimerMenuOpen(prev => !prev)} className={`p-2 rounded-full transition-colors ${sleepTimer ? 'text-primary' : 'text-light-text-secondary'}`} aria-label="Sleep timer">
                          <TimerIcon className="w-5 h-5"/>
                      </button>
                      {isTimerMenuOpen && !isExpanded && renderTimerMenu()}
                    </div>
                    <button onClick={handleToggleFavorite} className={`p-2 rounded-full transition-colors ${isCurrentStationFavorite ? 'text-accent' : 'text-light-text-secondary'}`} aria-label="Toggle favorite">
                        <HeartIcon className="w-5 h-5" isFilled={isCurrentStationFavorite}/>
                    </button>
                    <button onClick={togglePlayPause} className="p-2 text-primary" aria-label="Play/Pause">
                        {isPlaying ? <PauseIcon className="w-7 h-7"/> : <PlayIcon className="w-7 h-7"/>}
                    </button>
                    <button onClick={() => setIsExpanded(true)} className="p-2 text-light-text-secondary" aria-label="Expand player">
                        <ChevronUpIcon className="w-5 h-5"/>
                    </button>
                </div>
            </div>
        </div>
      </div>
    </>
  );
};

export default Player;