import React from 'react';
import { MapIcon, ListIcon } from './icons';

interface ToggleSwitchProps {
    viewMode: 'list' | 'map';
    setViewMode: (mode: 'list' | 'map') => void;
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ viewMode, setViewMode }) => {
    return (
        <div className="flex bg-gray-100 rounded-full p-1 w-36">
          {/* FIX: Replaced emoji with MapIcon component and added flex layout. */}
          <button
            onClick={() => setViewMode('map')}
            className={`flex-1 py-2 text-sm rounded-full flex items-center justify-center gap-1 ${viewMode === 'map' ? 'bg-blue-600 text-white' : 'text-gray-600'}`}>
            <MapIcon className="w-4 h-4" /> Map
          </button>
          {/* FIX: Replaced emoji with ListIcon component and added flex layout. */}
          <button
            onClick={() => setViewMode('list')}
            className={`flex-1 py-2 text-sm rounded-full flex items-center justify-center gap-1 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-gray-600'}`}>
            <ListIcon className="w-4 h-4" /> List
          </button>
        </div>
    );
};

export default ToggleSwitch;
