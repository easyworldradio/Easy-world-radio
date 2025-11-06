
import React, { useState, useContext } from 'react';
import { Station } from '../types';
import { PlayIcon, PauseIcon, HeartIcon } from './icons';
import { AppContext } from '../App';

interface StationCardProps {
  station: Station;
  onPlay: () => void;
  onSelect: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  isPlaying: boolean;
  isVisible: boolean;
  animationDelay: number;
}

const StationCard: React.FC<StationCardProps> = ({ station, onPlay, onSelect, isFavorite, onToggleFavorite, isPlaying, isVisible, animationDelay }) => {
  const [faviconError, setFaviconError] = useState(false);
  const appContext = useContext(AppContext);

  const handleFaviconError = () => {
    setFaviconError(true);
  };
  
  const tags = station.tags.split(',').filter(Boolean).slice(0, 2).join(' • ');
  const locationParts = [station.state, station.country]
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i);
    
  const locationAndBitrate = [...locationParts, `${station.bitrate} kbps`].join(' • ');

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite();
  };

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlay();
  };

  return (
    <div 
        onClick={onSelect}
        className={`p-4 flex items-center space-x-4 transition-all duration-500 hover:bg-light-search-bg/40 cursor-pointer ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
        style={{ transitionDelay: `${animationDelay}ms`}}
    >
      <img
        src={faviconError || !station.favicon ? `https://picsum.photos/seed/${station.stationuuid}/96` : station.favicon}
        alt={`${station.name} logo`}
        className="w-14 h-14 rounded-lg object-cover bg-light-search-bg flex-shrink-0"
        onError={handleFaviconError}
      />
      <div className="flex-1 min-w-0">
        <p className="font-semibold truncate text-light-text-primary">{station.name}</p>
        <p className="text-sm text-light-text-secondary truncate">{locationAndBitrate}</p>
        <p className="text-xs text-light-text-secondary truncate">{tags || 'Radio'}</p>
      </div>
      <div className="flex items-center space-x-1">
        <button
          onClick={handleToggleFavorite}
          className={`p-2 rounded-full transition-colors ${isFavorite ? 'text-accent' : 'text-light-text-secondary hover:text-accent'}`}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <HeartIcon className="w-6 h-6" isFilled={isFavorite} />
        </button>
        <button
          onClick={handlePlay}
          className="p-2 text-primary rounded-full hover:bg-primary/10 transition-colors"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8" />}
        </button>
      </div>
    </div>
  );
};

export default StationCard;
