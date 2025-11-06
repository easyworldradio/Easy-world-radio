
import React, { useContext } from 'react';
import { AppContext } from '../App';
import StationCard from './StationCard';
import { Station } from '../types';

interface RecentlyPlayedListProps {
  onPlay: (station: Station, playlist: Station[], index: number) => void;
  onSelectAndPlay: (station: Station, playlist: Station[], index: number) => void;
}

const RecentlyPlayedList: React.FC<RecentlyPlayedListProps> = ({ onPlay, onSelectAndPlay }) => {
  const appContext = useContext(AppContext);

  if (!appContext) return null;

  const { recentlyPlayed, isFavorite, addFavorite, removeFavorite, playingStation, isPlaying } = appContext;

  if (recentlyPlayed.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-2 text-light-text-primary">No Recently Played Stations</h2>
        <p className="text-light-text-secondary">
          Stations you listen to will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-4">
      <div className="bg-light-surface rounded-lg divide-y divide-light-divider">
        {recentlyPlayed.map((station, index) => (
          <StationCard
            key={station.stationuuid}
            station={station}
            onPlay={() => onPlay(station, recentlyPlayed, index)}
            onSelect={() => onSelectAndPlay(station, recentlyPlayed, index)}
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

export default RecentlyPlayedList;
