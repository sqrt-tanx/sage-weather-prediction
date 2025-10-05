import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { GeoSearchControl, OpenStreetMapProvider } from 'leaflet-geosearch';
import 'leaflet-geosearch/dist/geosearch.css';

const MapSearch = ({ onLocationSelect }) => {
    const map = useMap();

    useEffect(() => {
        const provider = new OpenStreetMapProvider();

        const searchControl = new GeoSearchControl({
            provider: provider,
            style: 'bar',
            showMarker: false,
            autoClose: true,
            keepResult: true,
        });

        map.addControl(searchControl);

        const onLocationFound = (e) => {
            // Report the full location object to the parent
            onLocationSelect(e.location);
            map.setView([e.location.y, e.location.x], 13);
        };

        map.on('geosearch/showlocation', onLocationFound);

        return () => {
            map.removeControl(searchControl);
            map.off('geosearch/showlocation', onLocationFound);
        };
    }, [map, onLocationSelect]);

    return null;
};

export default MapSearch;