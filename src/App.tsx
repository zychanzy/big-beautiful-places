import { useState, useCallback } from 'react';
import MapView from './components/MapView';
import PlaceSidebar from './components/PlaceSidebar';
import PlaceSearch from './components/PlaceSearch';
import { usePlaces } from './hooks/usePlaces';
import type { Place } from './types';
import './App.css';

export default function App() {
  const { places, loading } = usePlaces();
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  const handlePlaceClick = useCallback((place: Place) => {
    setSelectedPlace(place);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedPlace(null);
  }, []);

  return (
    <div className={`app ${selectedPlace ? 'app--sidebar-open' : ''}`}>
      <header className="topbar">
        <div className="topbar-brand">
          <span className="topbar-logo">🗺</span>
          <span className="topbar-name">Beautiful Places</span>
        </div>
        <PlaceSearch places={places} onSelect={handlePlaceClick} />
        <div className="topbar-count">
          {loading ? '…' : `${places.length} places`}
        </div>
      </header>

      <main className="map-wrapper">
        <MapView
          places={places}
          onPlaceClick={handlePlaceClick}
          selectedPlaceId={selectedPlace?.id ?? null}
        />
      </main>

      <PlaceSidebar place={selectedPlace} onClose={handleClose} />

      {selectedPlace && (
        <div className="sidebar-overlay" onClick={handleClose} aria-hidden="true" />
      )}
    </div>
  );
}
