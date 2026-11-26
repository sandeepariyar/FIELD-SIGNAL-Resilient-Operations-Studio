import { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { Crosshair, Layers3, MapPin, RotateCcw, SignalHigh, WifiOff } from 'lucide-react';
import { formatSimTime, type MapLens, type SimulationSnapshot, type SourceId } from '../domain/simulation';

interface MapSceneProps {
  snapshot: SimulationSnapshot;
  lens: MapLens;
  selected: SourceId;
  onSelect: (source: SourceId) => void;
  onReview: () => void;
}

type MapState = 'loading' | 'ready' | 'fallback';

const REGION = { minLon: 24.45, maxLon: 28.35, minLat: 65.55, maxLat: 67.33 };
const SOURCE_BOUNDS: [[number, number], [number, number]] = [[24.75, 65.73], [27.5, 67.03]];

/** Lift the near-black upstream dark style into a legible Nordic atlas palette. */
function tuneNordicStyle(style: maplibregl.StyleSpecification) {
  for (const layer of style.layers) {
    if (!layer.paint) continue;
    const paint = layer.paint as Record<string, unknown>;
    const id = layer.id;
    if (id === 'background') paint['background-color'] = '#13323a';
    else if (id === 'water') paint['fill-color'] = '#0a2639';
    else if (id === 'waterway') paint['line-color'] = '#236176';
    else if (id === 'water_name') {
      paint['text-color'] = '#77acbb';
      paint['text-halo-color'] = '#0b2834';
    } else if (id === 'landcover_wood') paint['fill-color'] = '#235247';
    else if (id === 'landuse_park') paint['fill-color'] = '#295b4e';
    else if (id === 'landuse_residential') paint['fill-color'] = '#244049';
    else if (id === 'landcover_glacier') paint['fill-color'] = '#64838b';
    else if (id.startsWith('highway_')) {
      if (id.includes('name')) {
        paint['text-color'] = '#aec9c1';
      } else if (layer.type === 'line' && !id.includes('casing')) {
        paint['line-color'] = id.includes('major') || id.includes('motorway') ? '#789b92' : '#406771';
      } else if (layer.type === 'line') paint['line-color'] = '#365560';
    } else if (id.startsWith('railway') && layer.type === 'line') paint['line-color'] = '#4b6e71';
    else if (id.startsWith('boundary_')) paint['line-color'] = '#50877e';
    else if (id.startsWith('place_')) {
      paint['text-color'] = id.includes('city') || id.includes('country') ? '#d7e8dd' : '#abc9c2';
      paint['text-halo-color'] = '#12313a';
    }
  }
}

function markerFeatureCollection(snapshot: SimulationSnapshot, selected: SourceId) {
  return {
    type: 'FeatureCollection' as const,
    features: snapshot.sources.map((source) => ({
      type: 'Feature' as const,
      properties: {
        id: source.id,
        name: source.name,
        status: source.status,
        selected: source.id === selected,
        age: source.ageMinutes,
      },
      geometry: { type: 'Point' as const, coordinates: [source.longitude, source.latitude] },
    })),
  };
}

export default function MapScene({ snapshot, lens, selected, onSelect, onReview }: MapSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapState, setMapState] = useState<MapState>('loading');
  const dataRef = useRef(markerFeatureCollection(snapshot, selected));
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  dataRef.current = markerFeatureCollection(snapshot, selected);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    // Vite must emit the MapLibre worker as a separate same-origin asset.
    // Without an explicit worker URL, the bundled JS attempts to load a worker
    // from an unsupported location and the map never reaches its load event.
    maplibregl.setWorkerUrl(maplibreWorkerUrl);
    let disposed = false;
    let initialized = false;
    let mapInstance: maplibregl.Map | null = null;
    let timeout: number | undefined;
    const initialize = async () => {
      const mapAssetRoot = new URL(`${import.meta.env.BASE_URL}map/`, window.location.origin).href;
      const response = await fetch(`${mapAssetRoot}style.json`);
      if (!response.ok) throw new Error(`Bundled map style unavailable (${response.status})`);
      const style = await response.json() as maplibregl.StyleSpecification;
      // MapLibre requires absolute URLs in loaded style sprite definitions.
      // Construct them at runtime so the same bundle works on localhost and
      // its private deployed origin, without requests to external map APIs.
      style.sprite = `${mapAssetRoot}sprites/ofm`;
      style.glyphs = `${mapAssetRoot}fonts/{fontstack}/{range}.pbf`;
      const vector = style.sources.openmaptiles;
      if (!vector || vector.type !== 'vector') throw new Error('Local vector source missing');
      vector.tiles = [`${mapAssetRoot}tiles/{z}/{x}/{y}.pbf`];
      // Prevent MapLibre requesting coordinates outside our bounded regional
      // extract. Without bounds, missing tiles produce noisy worker errors.
      vector.bounds = [20.5, 64.8, 32.0, 68.2];
      tuneNordicStyle(style);
      if (disposed) return;
      const map = new maplibregl.Map({
      container,
      style,
      center: [26.28, 66.43],
      zoom: 7.5,
      minZoom: 4.5,
      maxZoom: 15,
      attributionControl: false,
      fadeDuration: 0,
    });
    mapInstance = map;
    mapRef.current = map;
    timeout = window.setTimeout(() => {
      if (!initialized && !disposed) setMapState('fallback');
    }, 10000);
    // The style.load event does not wait for every visible tile. Initializing
    // the sensor layers here keeps the workspace usable if an individual tile
    // or label request fails, rather than misclassifying the entire basemap.
    map.once('style.load', () => {
      if (disposed) return;
      initialized = true;
      window.clearTimeout(timeout);
      // Keep interactive map controls clear of the incident callout and legend.
      map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-left');
      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
      map.addSource('field-sources', { type: 'geojson', data: dataRef.current });
      map.addLayer({
        id: 'field-halo', type: 'circle', source: 'field-sources',
        paint: {
          'circle-radius': ['case', ['get', 'selected'], 25, ['==', ['get', 'status'], 'stale'], 21, 17],
          'circle-color': ['case', ['==', ['get', 'status'], 'live'], '#52d5bb', '#edb353'],
          'circle-opacity': ['case', ['get', 'selected'], 0.22, 0.11],
          'circle-stroke-color': ['case', ['get', 'selected'], '#d8f7eb', '#000000'],
          'circle-stroke-width': ['case', ['get', 'selected'], 1, 0],
          'circle-stroke-opacity': 0.68,
        },
      });
      map.addLayer({
        id: 'field-core', type: 'circle', source: 'field-sources',
        paint: {
          'circle-radius': ['case', ['get', 'selected'], 9, 7],
          'circle-color': ['case', ['==', ['get', 'status'], 'live'], '#53dec2', '#f0b353'],
          'circle-stroke-color': '#07232c', 'circle-stroke-width': 3,
        },
      });
      map.addLayer({
        id: 'field-label', type: 'symbol', source: 'field-sources',
        layout: {
          'text-field': ['get', 'name'],
          'text-offset': [0.85, 0],
          'text-anchor': 'left',
          'text-size': 14,
          'text-font': ['Noto Sans Regular'],
          'text-allow-overlap': true,
        },
        paint: { 'text-color': '#e7f4f1', 'text-halo-color': '#0b202a', 'text-halo-width': 3 },
      });
      map.on('click', 'field-core', (event) => {
        const source = event.features?.[0]?.properties?.id as SourceId | undefined;
        if (source) onSelectRef.current(source);
      });
      map.on('click', 'field-label', (event) => {
        const source = event.features?.[0]?.properties?.id as SourceId | undefined;
        if (source) onSelectRef.current(source);
      });
      map.on('mouseenter', 'field-core', () => { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', 'field-core', () => { map.getCanvas().style.cursor = ''; });
      map.on('mouseenter', 'field-label', () => { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', 'field-label', () => { map.getCanvas().style.cursor = ''; });
      // The inspector/chart can make this a short panoramic map on laptops.
      // Fit all three sites in the actual available height on first render.
      map.fitBounds(SOURCE_BOUNDS, { padding: 60, duration: 0 });
      setMapState('ready');
    });
    };
    void initialize().catch(() => { if (!disposed) setMapState('fallback'); });
    // MapLibre emits non-fatal error events for optional sprites, glyph ranges,
    // and individual tile requests. Do not immediately switch to a schematic
    // fallback for one recoverable network error. The timeout handles a style
    // that never initializes at all.
    return () => {
      disposed = true;
      if (timeout !== undefined) window.clearTimeout(timeout);
      mapRef.current = null;
      mapInstance?.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded() || !map.getSource('field-sources')) return;
    (map.getSource('field-sources') as maplibregl.GeoJSONSource).setData(markerFeatureCollection(snapshot, selected));
    map.setPaintProperty('field-halo', 'circle-opacity', lens === 'trust' ? 0.32 : 0.14);
  }, [snapshot, selected, lens, mapState]);

  const selectedSource = useMemo(() => snapshot.sources.find((source) => source.id === selected)!, [selected, snapshot.sources]);
  const focusMap = () => mapRef.current?.fitBounds(SOURCE_BOUNDS, { padding: 60, duration: 450 });
  const fallbackPosition = (longitude: number, latitude: number) => ({
    left: `${((longitude - REGION.minLon) / (REGION.maxLon - REGION.minLon)) * 100}%`,
    top: `${((REGION.maxLat - latitude) / (REGION.maxLat - REGION.minLat)) * 100}%`,
  });

  return (
    <section className="map-panel" aria-label="Operations map of northern Finland">
      <div className="map-canvas" ref={containerRef} aria-hidden={mapState === 'fallback'} />
      {mapState === 'fallback' && (
        <div className="map-fallback" role="status" aria-label="Geographic coordinate fallback">
          <div className="map-graticule" />
          <div className="fallback-heading">COORDINATE VIEW <span>Map renderer unavailable</span></div>
          {snapshot.sources.map((source) => (
            <button key={source.id} className={`fallback-marker ${source.status} ${source.id === selected ? 'selected' : ''}`}
              style={fallbackPosition(source.longitude, source.latitude)} onClick={() => onSelect(source.id)}
              aria-label={`${source.name}, ${source.status}`}>
              <span className="fallback-marker-core" /><span className="fallback-marker-label">{source.name}</span>
            </button>
          ))}
          <div className="fallback-footnote">Sensor positions are coordinate-plotted because the map renderer did not initialize.</div>
        </div>
      )}
      {mapState === 'loading' && <div className="map-loading"><div className="loading-ring" />Loading vector basemap…</div>}
      <div className="map-topbar">
        <div className="map-location"><MapPin size={15} /> Northern Finland <span className="location-minor">/ Lapland</span></div>
        <div className="map-maplens"><Layers3 size={15} /> {lens === 'trust' ? 'Data trust lens' : lens === 'replay' ? 'Historical state' : 'Situation lens'}</div>
        <div className="map-source-count"><SignalHigh size={15} /> {snapshot.freshCount}/3 fresh</div>
      </div>
      <div className="map-utilities">
        <button className="icon-button on-map" onClick={focusMap} aria-label="Fit sources in map" title="Fit sources"><Crosshair size={18} /></button>
        <button className="icon-button on-map" onClick={() => mapRef.current?.fitBounds(SOURCE_BOUNDS, { padding: 60, bearing: 0, pitch: 0, duration: 400 })}
          aria-label="Reset map view" title="Reset view"><RotateCcw size={17} /></button>
      </div>
      <div className="map-bottom-legend" aria-label="Source status legend">
        <span><i className="legend-dot live" />Live</span>
        <span><i className="legend-dot stale" />Delayed or stale</span>
        <span><i className="legend-ring" />Selected</span>
        {mapState === 'fallback' && <span className="legend-map-fallback"><WifiOff size={13} />Map renderer unavailable</span>}
      </div>
      <div className={`map-selection ${selectedSource.status}`}>
        <div className="map-selection-top"><span className="eyebrow">SELECTED SOURCE</span><span className={`status-dot ${selectedSource.status}`} /></div>
        <div className="map-selection-name">{selectedSource.name}</div>
        <div className="map-selection-meta">{selectedSource.status.toUpperCase()} · Last {formatSimTime(selectedSource.observedAt)}</div>
      </div>
      {snapshot.incidentOpen && (
        <button className="map-event-callout" onClick={onReview} aria-label="Open incident INC-014">
          <span className="callout-symbol">!</span><span><strong>INC-014 · COMMUNICATION LOSS</strong><small>Relay R-03 · {formatSimTime(24)} · Review evidence</small></span>
        </button>
      )}
    </section>
  );
}
