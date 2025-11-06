
import React, { useState, useContext } from 'react';
import { Station } from '../types';
import { PlayIcon, PauseIcon } from './icons';
import { AppContext } from '../App';

interface StationOfTheDayProps {
  station: Station;
  onPlay: () => void;
  onSelect: () => void;
}

const StationOfTheDay: React.FC<StationOfTheDayProps> = ({ station, onPlay, onSelect }) => {
  const [faviconError, setFaviconError] = useState(false);
  const appContext = useContext(AppContext);

  if (!appContext) return null;
  
  const { playingStation, isPlaying } = appContext;
  const isCurrentlyPlaying = playingStation?.stationuuid === station.stationuuid && isPlaying;

  const handleFaviconError = () => {
    setFaviconError(true);
  };

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlay();
  };

  return (
    <div 
        onClick={onSelect}
        className="border border-primary rounded-lg p-2 mb-6 flex items-center space-x-2 bg-light-surface cursor-pointer"
    >
      <img
        src={faviconError || !station.favicon ? `https://picsum.photos/seed/${station.stationuuid}/96` : station.favicon}
        alt={`${station.name} logo`}
        className="w-12 h-12 rounded-md object-cover bg-light-search-bg flex-shrink-0 shadow"
        onError={handleFaviconError}
      />
      <div className="flex-1 min-w-0 text-left">
        <p className="font-semibold text-sm truncate text-light-text-primary">{station.name}</p>
        <p className="text-xs text-light-text-secondary truncate">{station.country}</p>
      </div>
      <div className="flex-shrink-0">
        <button
          onClick={handlePlayClick}
          className="p-1.5 bg-primary text-white rounded-full hover:bg-primary-light transition-colors shadow-lg"
          aria-label={isCurrentlyPlaying ? 'Pause' : 'Play'}
        >
          {isCurrentlyPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
        </button>
      </div>
    </div>
  );
};

export default StationOfTheDay;
