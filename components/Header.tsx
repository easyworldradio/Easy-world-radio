
import React, { useState, useEffect, useContext } from 'react';
import { ChevronLeftIcon, HeartIcon, SunIcon, MoonIcon, RadioIcon, HistoryIcon } from './icons';
import { AppContext } from '../App';

interface HeaderProps {
  currentView: 'countries' | 'stations' | 'favorites' | 'about' | 'recentlyPlayed' | 'genreStations';
  onBack: () => void;
  onShowFavorites: () => void;
  onShowAbout: () => void;
  onShowRecentlyPlayed: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onBack, onShowFavorites, onShowAbout, onShowRecentlyPlayed }) => {
  const [scrolled, setScrolled] = useState(false);
  const appContext = useContext(AppContext);
  const [animatedTitle, setAnimatedTitle] = useState('Easy World Radio');
  const [isTitleFading, setIsTitleFading] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (currentView !== 'countries') {
      return;
    }

    const primaryTitle = 'Easy World Radio';
    const secondaryTitle = 'by Studio Mitsun';
    let timerId: number;

    const isPrimary = animatedTitle === primaryTitle;
    const delay = isPrimary ? 10000 : 5000;
    const nextTitle = isPrimary ? secondaryTitle : primaryTitle;

    timerId = window.setTimeout(() => {
      setIsTitleFading(true);
      setTimeout(() => {
        setAnimatedTitle(nextTitle);
        setIsTitleFading(false);
      }, 300); // Transition duration
    }, delay);

    return () => {
      clearTimeout(timerId);
    };
  }, [currentView, animatedTitle]);

  const getTitle = () => {
    switch (currentView) {
      case 'stations':
      case 'genreStations':
        return 'Stations';
      case 'favorites':
        return 'Favorites';
      case 'recentlyPlayed':
        return 'Recently Played';
      case 'about':
        return 'About';
      case 'countries':
      default:
        return 'Easy World Radio';
    }
  };

  const headerClasses = `fixed top-0 left-0 right-0 z-10 transition-all duration-300 ${
    scrolled
      ? 'bg-light-bg/75 backdrop-blur-2xl border-b border-light-divider'
      : 'bg-light-bg border-b border-transparent'
  }`;

  const RightButtons = () => {
    if (!appContext) return null;
    const { theme, toggleTheme } = appContext;
    
    const buttonClass = `flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium border shadow-sm`;
    const activeClass = `bg-primary text-white border-primary`;
    const inactiveClass = `bg-light-surface text-light-text-secondary hover:bg-light-search-bg border-light-divider`;

    return (
      <div className="flex items-center justify-end space-x-1 sm:space-x-2">
        <button
            onClick={onShowRecentlyPlayed}
            className={`${buttonClass} ${currentView === 'recentlyPlayed' ? activeClass : inactiveClass}`}
            aria-label="Recently Played"
        >
            <HistoryIcon className="w-5 h-5" />
            <span className="hidden md:inline">Recently Played</span>
        </button>
        <button
            onClick={onShowFavorites}
            className={`${buttonClass} ${currentView === 'favorites' ? activeClass : inactiveClass}`}
            aria-label="Favorites"
        >
            <HeartIcon className="w-5 h-5" isFilled={currentView === 'favorites'}/>
            <span className="hidden md:inline">Favorites</span>
        </button>
        <button
            onClick={toggleTheme}
            className="p-2 text-light-text-secondary hover:bg-light-search-bg/60 rounded-lg"
            aria-label="Toggle theme"
        >
            {theme === 'dark' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
        </button>
      </div>
    );
  };
  
  return (
    <header className={headerClasses}>
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {currentView === 'countries' ? (
          <>
            <div className="flex items-center gap-2">
              <RadioIcon className="w-8 h-8 bg-gradient-to-r from-primary to-primary-light text-white p-1 rounded-md"/>
              <h1 className="text-logo text-light-text-primary font-logo whitespace-nowrap tracking-wider uppercase">
                <span className="bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
                  <span className={`inline-block transition-opacity duration-300 ${isTitleFading ? 'opacity-0' : 'opacity-100'}`}>
                    {animatedTitle}
                  </span>
                </span>
              </h1>
            </div>
            <RightButtons />
          </>
        ) : (
          <>
            <div className="flex items-center gap-1">
              <button
                onClick={onBack}
                className="p-2 -ml-2 text-primary"
                aria-label="Back"
              >
                <ChevronLeftIcon className="w-7 h-7" />
              </button>
              <h1 className="text-logo text-light-text-primary font-logo whitespace-nowrap tracking-wider uppercase">
                <span className="bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
                  {getTitle()}
                </span>
              </h1>
            </div>
            <RightButtons />
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
