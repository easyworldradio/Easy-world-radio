import React, { useState, useEffect, useMemo } from 'react';
import { Genre } from '../types';
import { fetchGenres } from '../services/radioBrowserService';
import Loader from './Loader';
import { SearchIcon, ChevronRightIcon, TagIcon } from './icons';

interface GenreListProps {
  onGenreSelect: (genre: string) => void;
}

const GenreList: React.FC<GenreListProps> = ({ onGenreSelect }) => {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleItems, setVisibleItems] = useState(false);

  useEffect(() => {
    const loadGenres = async () => {
      setLoading(true);
      const data = await fetchGenres();
      setGenres(data);
      setLoading(false);
      setTimeout(() => setVisibleItems(true), 50);
    };
    loadGenres();
  }, []);

  const filteredGenres = useMemo(() => {
    return genres.filter(genre =>
      genre.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [genres, searchTerm]);

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="container mx-auto px-4 py-4">
      <div className="relative mb-4">
        <input
          type="text"
          placeholder="Search for a genre..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-light-search-bg rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-light-text-secondary"
        />
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-light-text-secondary">
          <SearchIcon className="w-5 h-5"/>
        </div>
      </div>
      <div className="bg-light-surface rounded-lg divide-y divide-light-divider overflow-hidden">
        {filteredGenres.map((genre, index) => (
          <div
            key={genre.name}
            onClick={() => onGenreSelect(genre.name)}
            className={`flex items-center p-3 cursor-pointer hover:bg-slate-100 transition-all duration-300 ${visibleItems ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
            style={{ transitionDelay: `${index * 25}ms`}}
          >
            <div className="w-8 h-8 mr-4 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
              <TagIcon className="w-5 h-5" />
            </div>
            <span className="flex-grow font-medium capitalize">{genre.name}</span>
            <span className="text-sm text-light-text-secondary mr-2">{genre.stationcount}</span>
            <ChevronRightIcon className="w-5 h-5 text-light-text-secondary/70" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default GenreList;