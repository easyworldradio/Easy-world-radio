
import React, { useContext } from 'react';
import { AppContext } from '../App';
import StationCard from './StationCard';
import { Station } from '../types';
import { ShuffleIcon } from './icons';

interface FavoritesListProps {
  onPlay: (station: Station, playlist: Station[], index: number) => void;
  onShufflePlay: (playlist: Station[]) => void;
  onSelectAndPlay: (station: Station, playlist: Station[], index: number) => void;
}

const FavoritesList: React.FC<FavoritesListProps> = ({ onPlay, onShufflePlay, onSelectAndPlay }) => {
  const appContext = useContext(AppContext);

  if (!appContext) return null;

  const { favorites, isFavorite, addFavorite, removeFavorite, playingStation, isPlaying } = appContext;

  if (favorites.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2 text-light-text-primary">No Favorites Yet</h2>
        <p className="text-light-text-secondary">
          Tap the heart icon on any station to add it to your favorites.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-4">
        {favorites.length > 1 && (
            <div className="mb-4">
                <button 
                    onClick={() => onShufflePlay(favorites)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-primary-light transition-colors"
                >
                    <ShuffleIcon className="w-5 h-5" />
                    Shuffle Play
                </button>
            </div>
        )}
      <div className="bg-light-surface rounded-lg divide-y divide-light-divider">
        {favorites.map((station, index) => (
          <StationCard
            key={station.stationuuid}
            station={station}
            onPlay={() => onPlay(station, favorites, index)}
            onSelect={() => onSelectAndPlay(station, favorites, index)}
            isPlaying={playingStation?.stationuuid === station.stationuuid && isPlaying}
            isFavorite={isFavorite(station)}
            onToggleFavorite={() => isFavorite(station) ? removeFavorite(station) : addFavorite(station)}
            isVisible={true}
            animationDelay={index * 30}
          />
        ))}
      </div>
    </div>
  );
};

export default FavoritesList;
