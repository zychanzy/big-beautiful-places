import { useState, useRef, useEffect } from 'react';
import type { Place } from '../types';

interface Props {
  places: Place[];
  onSelect: (place: Place) => void;
}

export default function PlaceSearch({ places, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = query.trim().length > 1
    ? places.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.country.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : [];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div ref={containerRef} className="search-container">
      <input
        className="search-input"
        type="search"
        placeholder="Search places…"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        aria-label="Search places"
      />
      {open && results.length > 0 && (
        <ul className="search-dropdown" role="listbox">
          {results.map((p) => (
            <li
              key={p.id}
              className="search-option"
              role="option"
              onMouseDown={() => {
                onSelect(p);
                setQuery('');
                setOpen(false);
              }}
            >
              <span className="search-option-name">{p.name}</span>
              <span className="search-option-country">{p.country}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
