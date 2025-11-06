import React, { useEffect, useRef } from 'react';
import { Station } from '../types';

// FIX: Add declaration for the google object to resolve typing errors from Google Maps API.
declare namespace google {
    namespace maps {
        interface MapTypeStyle {
            elementType?: string;
            featureType?: string;
            stylers: object[];
        }
        class Map {
            constructor(mapDiv: HTMLDivElement, opts?: object);
        }
        class InfoWindow {
            constructor(opts?: object);
            setContent(content: string): void;
            open(map: Map, anchor?: Marker): void;
        }
        class Marker {
            constructor(opts?: object);
            setMap(map: Map | null): void;
            addListener(eventName: string, handler: () => void): any;
        }
        const SymbolPath: {
            CIRCLE: number;
        };
        const event: {
            addListenerOnce: (
                instance: any,
                eventName: string,
                handler: () => void
            ) => any;
        };
    }
}

interface GoogleMapComponentProps {
    stations: Station[];
    onPlay: (station: Station, playlist: Station[], index: number) => void;
}

const mapStyles: google.maps.MapTypeStyle[] = [
    { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
    { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
    { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },
    { featureType: "administrative.neighborhood", stylers: [{ visibility: "off" }] },
    { featureType: "poi", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#e5e5e5" }] },
    { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
    { featureType: "road.arterial", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#dadada" }] },
    { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
    { featureType: "road.local", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
    { featureType: "transit.line", elementType: "geometry", stylers: [{ color: "#e5e5e5" }] },
    { featureType: "transit.station", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#c9c9c9" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
];

const GoogleMapComponent: React.FC<GoogleMapComponentProps> = ({ stations, onPlay }) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<google.maps.Map | null>(null);
    const infoWindowInstance = useRef<google.maps.InfoWindow | null>(null);
    const markersRef = useRef<google.maps.Marker[]>([]);

    useEffect(() => {
        if (mapRef.current && !mapInstance.current) {
            // FIX: Use declared google object instead of window.google to prevent TypeScript errors.
            mapInstance.current = new google.maps.Map(mapRef.current, {
                center: { lat: 20, lng: 15 },
                zoom: 3,
                mapTypeControl: false,
                streetViewControl: false,
                fullscreenControl: false,
                styles: mapStyles
            });
            // FIX: Use declared google object instead of window.google to prevent TypeScript errors.
            infoWindowInstance.current = new google.maps.InfoWindow();
        }
    }, []);

    useEffect(() => {
        if (mapInstance.current && stations.length > 0) {
            // Clear existing markers
            markersRef.current.forEach(marker => marker.setMap(null));
            markersRef.current = [];

            stations.forEach(station => {
                if (station.geo_lat != null && station.geo_long != null) {
                    // FIX: Use declared google object instead of window.google to prevent TypeScript errors.
                    const marker = new google.maps.Marker({
                        position: { lat: station.geo_lat, lng: station.geo_long },
                        map: mapInstance.current,
                        title: station.name,
                        icon: {
                            // FIX: Use declared google object instead of window.google to prevent TypeScript errors.
                            path: google.maps.SymbolPath.CIRCLE,
                            scale: 5,
                            fillColor: '#0A84FF',
                            fillOpacity: 0.8,
                            strokeColor: 'white',
                            strokeWeight: 1,
                        }
                    });

                    marker.addListener('click', () => {
                        if (infoWindowInstance.current) {
                            const content = `
                                <div class="p-1 font-sans">
                                    <h3 class="font-bold text-base text-light-text-primary">${station.name}</h3>
                                    <p class="text-sm text-light-text-secondary">${station.country}</p>
                                    <button id="play-station-${station.stationuuid}" class="mt-2 px-3 py-1 bg-primary text-white text-sm font-semibold rounded-md hover:bg-primary-light transition-colors">Play</button>
                                </div>
                            `;
                            infoWindowInstance.current.setContent(content);
                            infoWindowInstance.current.open(mapInstance.current, marker);
                            
                            // FIX: Use declared google object which is now available.
                            google.maps.event.addListenerOnce(infoWindowInstance.current, 'domready', () => {
                                const playButton = document.getElementById(`play-station-${station.stationuuid}`);
                                if (playButton) {
                                    playButton.addEventListener('click', () => {
                                        onPlay(station, [station], 0);
                                    });
                                }
                            });
                        }
                    });
                    markersRef.current.push(marker);
                }
            });
        }
    }, [stations, onPlay]);


    return <div ref={mapRef} className="h-full w-full" />;
};

export default GoogleMapComponent;