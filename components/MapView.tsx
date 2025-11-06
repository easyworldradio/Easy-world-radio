import React, { useState, useEffect } from 'react';
import { Station } from '../types';
import { fetchAllStationsWithGeo } from '../services/radioBrowserService';
import GoogleMapComponent from './GoogleMapComponent';
import Loader from './Loader';

interface MapViewProps {
    onPlay: (station: Station, playlist: Station[], index: number) => void;
}

const MapView: React.FC<MapViewProps> = ({ onPlay }) => {
    const [stations, setStations] = useState<Station[]>([]);
    const [loading, setLoading] = useState(true);
    const [mapReady, setMapReady] = useState(false);

    useEffect(() => {
        const loadStations = async () => {
            setLoading(true);
            // Wait for the Google Maps script to be ready
            // FIX: Cast window to any to access google property
            if ((window as any).google && (window as any).google.maps) {
                setMapReady(true);
                const geoStations = await fetchAllStationsWithGeo();
                setStations(geoStations);
            } else {
                // Poll for the Google Maps API
                const interval = setInterval(async () => {
                    // FIX: Cast window to any to access google property
                    if ((window as any).google && (window as any).google.maps) {
                        setMapReady(true);
                        clearInterval(interval);
                        const geoStations = await fetchAllStationsWithGeo();
                        setStations(geoStations);
                    }
                }, 100);
            }
            setLoading(false);
        };
        loadStations();
    }, []);

    return (
        <div className="h-[calc(100vh-8.5rem)] w-full animate-fade-in-up">
            {loading || !mapReady ? (
                <div className="flex items-center justify-center h-full">
                    <Loader />
                </div>
            ) : <GoogleMapComponent stations={stations} onPlay={onPlay} />}
        </div>
    );
};

export default MapView;
