import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES } from '../src/domain/simulation';

const mapRoot = new URL('../public/map/', import.meta.url);
const mapStyle = JSON.parse(readFileSync(new URL('style.json', mapRoot), 'utf8'));

function tileAt(longitude: number, latitude: number, zoom: number): URL {
  const x = Math.floor(((longitude + 180) / 360) * 2 ** zoom);
  const y = Math.floor((1 - Math.asinh(Math.tan(latitude * Math.PI / 180)) / Math.PI) * 2 ** zoom / 2);
  return new URL(`tiles/${zoom}/${x}/${y}.pbf`, mapRoot);
}

describe('bundled regional basemap', () => {
  it('references only its own origin for geographic tiles, glyphs and sprites', () => {
    expect(mapStyle.sources.openmaptiles.tiles).toEqual(['/map/tiles/{z}/{x}/{y}.pbf']);
    expect(mapStyle.glyphs).toBe('/map/fonts/{fontstack}/{range}.pbf');
    expect(mapStyle.sprite).toBe('/map/sprites/ofm');
    expect(mapStyle.sources.openmaptiles.maxzoom).toBe(9);
    expect(mapStyle.sources.openmaptiles.bounds).toEqual([20.5, 64.8, 32, 68.2]);
  });

  it('includes actual nonempty map tiles for every fictional source at multiple zoom levels', () => {
    for (const source of SOURCES) {
      for (const zoom of [4, 7, 9]) {
        const path = tileAt(source.longitude, source.latitude, zoom);
        expect(existsSync(path), `${source.name} z${zoom}`).toBe(true);
        expect(statSync(path).size, `${source.name} z${zoom}`).toBeGreaterThan(0);
      }
    }
  });

  it('ships required fonts, sprites and attribution alongside the tiles', () => {
    for (const file of ['fonts/Noto Sans Regular/0-255.pbf', 'fonts/Noto Sans Regular/1024-1279.pbf', 'sprites/ofm.json', 'sprites/ofm.png', 'ATTRIBUTION.md']) {
      expect(existsSync(new URL(file, mapRoot)), file).toBe(true);
    }
  });
});
