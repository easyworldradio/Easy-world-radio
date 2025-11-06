import React from 'react';
import { Country } from '../types';
import { countryPaths } from '../data/countryPaths';

interface WorldMapProps {
  onCountryClick: (countryCode: string) => void;
  countriesWithStations: Record<string, Country>;
  transform: { scale: number, x: number, y: number };
  highlightedCountry: string | null;
}

const WorldMap: React.FC<WorldMapProps> = ({ onCountryClick, countriesWithStations, transform, highlightedCountry }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 500"
      className="w-full h-full"
    >
      <g 
        style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})` }}
        className="transition-transform duration-100 ease-linear"
      >
        {countryPaths.map(({ id, d }) => {
          const hasStations = !!countriesWithStations[id];
          const isHighlighted = highlightedCountry === id;

          return (
            <path
              key={id}
              id={id}
              d={d}
              onClick={hasStations ? () => onCountryClick(id) : undefined}
              className={`
                stroke-[#D3D8DE] stroke-[0.5] vector-effect-non-scaling-stroke
                transition-all duration-200
                ${isHighlighted
                  ? 'fill-[#0B66FF] fill-opacity-100' // Selected State
                  : hasStations
                    ? 'fill-[#E6EAF0] hover:fill-[#0B66FF]/60' // Base and Hover
                    : 'fill-[#E6EAF0] opacity-50' // No stations
                }
                ${hasStations ? 'cursor-pointer' : 'cursor-default'}
              `}
              aria-label={countriesWithStations[id]?.name || id}
            />
          );
        })}
      </g>
    </svg>
  );
};

export default React.memo(WorldMap);
