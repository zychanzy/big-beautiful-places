import { useEffect, useRef, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Place } from '../types';

interface Props {
  places: Place[];
  onPlaceClick: (place: Place) => void;
  selectedPlaceId: string | null;
}

const PIN_COLOR = '#e8614e';
const CLUSTER_COLOR = '#2a6496';
const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

export default function MapView({ places, onPlaceClick, selectedPlaceId }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);

  // Build GeoJSON from places
  const buildGeoJSON = useCallback(
    (): GeoJSON.FeatureCollection => ({
      type: 'FeatureCollection',
      features: places.map((p) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
        properties: {
          id: p.id,
          name: p.name,
          country: p.country,
          description: p.description,
          elevation_m: p.elevation_m ?? null,
          province: p.province ?? null,
          selected: p.id === selectedPlaceId,
        },
      })),
    }),
    [places, selectedPlaceId]
  );

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: [10, 20],
      zoom: 1.8,
      minZoom: 1,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.addControl(new maplibregl.ScaleControl(), 'bottom-left');

    map.on('load', () => {
      // Places source with clustering
      map.addSource('places', {
        type: 'geojson',
        cluster: true,
        clusterMaxZoom: 10,
        clusterRadius: 55,
        data: { type: 'FeatureCollection', features: [] },
      });

      // Cluster circles
      map.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'places',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': CLUSTER_COLOR,
          'circle-radius': ['step', ['get', 'point_count'], 20, 5, 28, 20, 36],
          'circle-opacity': 0.85,
          'circle-stroke-width': 2,
          'circle-stroke-color': '#fff',
        },
      });

      // Cluster count labels
      map.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'places',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': '{point_count_abbreviated}',
          'text-font': ['Noto Sans Regular'],
          'text-size': 13,
        },
        paint: { 'text-color': '#fff' },
      });

      // Individual place pins
      map.addLayer({
        id: 'places',
        type: 'circle',
        source: 'places',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': [
            'case',
            ['==', ['get', 'selected'], true],
            '#f5c842',
            PIN_COLOR,
          ],
          'circle-radius': [
            'case',
            ['==', ['get', 'selected'], true],
            12,
            8,
          ],
          'circle-stroke-width': [
            'case',
            ['==', ['get', 'selected'], true],
            3,
            2,
          ],
          'circle-stroke-color': '#fff',
          'circle-opacity': 0.95,
        },
      });

      // Place name labels
      map.addLayer({
        id: 'place-labels',
        type: 'symbol',
        source: 'places',
        filter: ['!', ['has', 'point_count']],
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 11,
          'text-offset': [0, 1.5],
          'text-anchor': 'top',
          'text-optional': true,
        },
        paint: {
          'text-color': '#1a1a1a',
          'text-halo-color': '#fff',
          'text-halo-width': 1.5,
        },
      });

      // Click on cluster → zoom in
      map.on('click', 'clusters', (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
        if (!features.length) return;
        const clusterId = features[0].properties?.cluster_id;
        (map.getSource('places') as maplibregl.GeoJSONSource)
          .getClusterExpansionZoom(clusterId)
          .then((zoom) => {
            const coords = (features[0].geometry as GeoJSON.Point).coordinates as [number, number];
            map.easeTo({ center: coords, zoom });
          });
      });

      // Click on individual place
      map.on('click', 'places', (e) => {
        const feature = e.features?.[0];
        if (!feature) return;
        const props = feature.properties;
        const place = places.find((p) => p.id === props?.id);
        if (place) onPlaceClick(place);
      });

      // Hover cursor changes
      map.on('mouseenter', 'clusters', () => { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', 'clusters', () => { map.getCanvas().style.cursor = ''; });
      map.on('mouseenter', 'places', (e) => {
        map.getCanvas().style.cursor = 'pointer';
        const feature = e.features?.[0];
        if (!feature) return;
        const coords = (feature.geometry as GeoJSON.Point).coordinates as [number, number];
        const name = feature.properties?.name ?? '';

        popupRef.current?.remove();
        popupRef.current = new maplibregl.Popup({ closeButton: false, offset: 12 })
          .setLngLat(coords)
          .setHTML(`<div class="map-tooltip">${name}</div>`)
          .addTo(map);
      });
      map.on('mouseleave', 'places', () => {
        map.getCanvas().style.cursor = '';
        popupRef.current?.remove();
        popupRef.current = null;
      });
    });

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update source data when places/selection changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const source = map.getSource('places') as maplibregl.GeoJSONSource | undefined;
    source?.setData(buildGeoJSON());
  }, [buildGeoJSON]);

  // Fly to selected place
  useEffect(() => {
    if (!selectedPlaceId || !mapRef.current) return;
    const place = places.find((p) => p.id === selectedPlaceId);
    if (!place) return;
    mapRef.current.flyTo({ center: [place.lng, place.lat], zoom: 8, speed: 1.2 });
  }, [selectedPlaceId, places]);

  return <div ref={containerRef} className="map-container" />;
}
