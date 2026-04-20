export interface Place {
  id: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  country: string;
  province?: string;
  elevation_m?: number;
  area_km2?: number;
  wikipedia_slug?: string;
  google_earth_url?: string;
  created_at?: string;
}

export interface Comment {
  id: string;
  place_id: string;
  user_id?: string;
  author_name: string;
  content: string;
  created_at: string;
}

export interface WikiSummary {
  title: string;
  extract: string;
  thumbnail?: { source: string };
  content_urls?: { desktop: { page: string } };
}

export type DrillLevel = 'world' | 'country' | 'province';

export interface MapState {
  level: DrillLevel;
  selectedCountry: string | null;
  selectedProvince: string | null;
}
