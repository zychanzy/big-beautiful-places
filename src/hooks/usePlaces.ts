import { useState, useEffect } from 'react';
import type { Place } from '../types';
import { SEED_PLACES } from '../data/places';
import { supabase } from '../lib/supabase';

export function usePlaces() {
  const [places, setPlaces] = useState<Place[]>(SEED_PLACES);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    if (!url) return; // no Supabase configured, use seed data

    setLoading(true);
    supabase
      .from('places')
      .select('*')
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) setPlaces(data as Place[]);
        setLoading(false);
      });
  }, []);

  return { places, loading };
}
