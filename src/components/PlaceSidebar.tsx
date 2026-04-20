import { useEffect, useState } from 'react';
import type { Place, WikiSummary } from '../types';
import { fetchWikiSummary, googleEarthUrl } from '../lib/wikipedia';
import CommentSection from './CommentSection';

interface Props {
  place: Place | null;
  onClose: () => void;
}

export default function PlaceSidebar({ place, onClose }: Props) {
  const [wiki, setWiki] = useState<WikiSummary | null>(null);
  const [wikiLoading, setWikiLoading] = useState(false);

  useEffect(() => {
    if (!place?.wikipedia_slug) {
      setWiki(null);
      return;
    }
    setWikiLoading(true);
    fetchWikiSummary(place.wikipedia_slug).then((data) => {
      setWiki(data);
      setWikiLoading(false);
    });
  }, [place?.wikipedia_slug]);

  if (!place) return null;

  const earthUrl = googleEarthUrl(place.lat, place.lng);

  return (
    <aside className="sidebar" role="complementary" aria-label="Place details">
      <button className="sidebar-close" onClick={onClose} aria-label="Close sidebar">
        ✕
      </button>

      {/* Hero image */}
      {wikiLoading && <div className="sidebar-img-skeleton" />}
      {!wikiLoading && wiki?.thumbnail?.source && (
        <div className="sidebar-hero">
          <img src={wiki.thumbnail.source} alt={place.name} />
        </div>
      )}
      {!wikiLoading && !wiki?.thumbnail?.source && (
        <div className="sidebar-hero sidebar-hero--placeholder">
          <span className="sidebar-hero-icon">🌍</span>
        </div>
      )}

      <div className="sidebar-body">
        <h1 className="sidebar-title">{place.name}</h1>
        <p className="sidebar-location">
          {[place.province, place.country].filter(Boolean).join(', ')}
        </p>

        {/* Description */}
        <p className="sidebar-description">
          {wiki?.extract ?? place.description}
        </p>

        {/* Stats */}
        <div className="sidebar-stats">
          <div className="stat">
            <span className="stat-label">Coordinates</span>
            <span className="stat-value">
              {place.lat.toFixed(4)}°, {place.lng.toFixed(4)}°
            </span>
          </div>
          {place.elevation_m != null && (
            <div className="stat">
              <span className="stat-label">Elevation</span>
              <span className="stat-value">{place.elevation_m.toLocaleString()} m</span>
            </div>
          )}
          {place.area_km2 != null && (
            <div className="stat">
              <span className="stat-label">Area</span>
              <span className="stat-value">{place.area_km2.toLocaleString()} km²</span>
            </div>
          )}
        </div>

        {/* Links */}
        <div className="sidebar-links">
          <a
            href={earthUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            🌐 View in Google Earth
          </a>
          {wiki?.content_urls?.desktop?.page && (
            <a
              href={wiki.content_urls.desktop.page}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              📖 Wikipedia
            </a>
          )}
        </div>

        <CommentSection placeId={place.id} />
      </div>
    </aside>
  );
}
