import React, { useContext } from 'react';
import { Country, Station } from '../types';
import { ChevronRightIcon, HeartIcon, XIcon } from './icons';
import { AppContext } from '../App';

interface CountryTooltipProps {
    country: Country;
    onClose: () => void;
    onSelect: () => void;
}

const CountryTooltip: React.FC<CountryTooltipProps> = ({ country, onClose, onSelect }) => {
    const appContext = useContext(AppContext);
    
    // In a real app, you'd fetch this or have it pre-loaded.
    // For this example, we'll just use a placeholder favorite logic.
    const isFavorite = false; // Placeholder
    const toggleFavorite = () => { console.log("Toggling favorite for", country.name); }; // Placeholder

    return (
        <div className="fixed inset-0 z-30 flex items-end justify-center animate-fade-in-up">
            {/* Overlay */}
            <div 
                className="absolute inset-0 bg-black/30"
                onClick={onClose}
                aria-hidden="true"
            ></div>
            
            {/* Content Sheet */}
            <div 
              role="dialog" 
              aria-modal="true" 
              aria-labelledby="country-tooltip-title" 
              className="relative w-full max-w-lg bg-light-surface/90 backdrop-blur-2xl rounded-t-3xl m-2 p-4 pt-6 shadow-2xl"
            >
                <button 
                    onClick={onClose} 
                    className="absolute top-3 right-3 p-2 rounded-full bg-light-search-bg/80 text-light-text-secondary hover:bg-light-divider"
                    aria-label="Close country details"
                >
                    <XIcon className="w-5 h-5"/>
                </button>

                <div className="flex items-center mb-4">
                    <img src={`https://flagcdn.com/w80/${country.iso_3166_1.toLowerCase()}.png`} alt={`${country.name} flag`} width="60" className="rounded-md mr-4 shadow-sm" />
                    <div>
                        <h3 id="country-tooltip-title" className="text-xl font-bold text-light-text-primary">{country.name}</h3>
                        <p className="text-sm text-light-text-secondary">{country.stationcount} stations available</p>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <button 
                        onClick={onSelect}
                        className="flex-grow flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white font-semibold rounded-xl shadow-md hover:bg-primary-light transition-transform active:scale-95"
                    >
                        <span>Listen</span>
                        <ChevronRightIcon className="w-5 h-5" />
                    </button>
                    <button
                        onClick={toggleFavorite}
                        className={`p-3 rounded-xl transition-colors ${isFavorite ? 'bg-accent/20 text-accent' : 'bg-light-search-bg text-light-text-secondary hover:bg-light-divider'}`}
                        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                        <HeartIcon className="w-6 h-6" isFilled={isFavorite} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CountryTooltip;
