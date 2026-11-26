/**
 * One-time, bounded download of real OSM-backed vector tiles for a private
 * northern-Finland demo. Respects OpenFreeMap's published offline limits:
 * <= 3000 tiles, <= 50 MB, <= 4 parallel requests and a unique User-Agent.
 *
 * These static tiles are committed as an intentionally small regional dataset.
 * The application never downloads a full planet or unbounded tile ranges.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUTPUT = path.resolve('public/map');
const BOUNDS = [20.5, 64.8, 32.0, 68.2];
const MIN_ZOOM = 4;
const MAX_ZOOM = 9;
const MAX_BYTES = 50 * 1024 * 1024;
const TILE_VERSION = '20261122_124456_pt';
const USER_AGENT = 'FieldSignalStudio-Portfolio-OfflineRegion/0.1 (https://field-signal-ops-studio.sandeep-pariyar.chatgpt.site)';
const HEADERS = { 'User-Agent': USER_AGENT, Accept: '*/*' };

const xAt = (longitude, zoom) => Math.floor(((longitude + 180) / 360) * 2 ** zoom);
const yAt = (latitude, zoom) => Math.floor((1 - Math.asinh(Math.tan(latitude * Math.PI / 180)) / Math.PI) * 2 ** zoom / 2);

async function get(url, optional = false) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(15000) });
      if (response.status === 404 && optional) return Buffer.alloc(0);
      if (!response.ok) throw new Error(`HTTP ${response.status} ${url}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 350));
    }
  }
  throw new Error(`Download unexpectedly failed: ${url}`);
}

async function save(relative, buffer) {
  const target = path.join(OUTPUT, relative);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, buffer);
}

const tiles = [];
for (let zoom = MIN_ZOOM; zoom <= MAX_ZOOM; zoom++) {
  const [west, south, east, north] = BOUNDS;
  for (let x = xAt(west, zoom); x <= xAt(east, zoom); x++) {
    for (let y = yAt(north, zoom); y <= yAt(south, zoom); y++) tiles.push({ zoom, x, y });
  }
}
if (tiles.length > 3000) throw new Error(`Refusing ${tiles.length} tile requests`);

console.log(`Downloading ${tiles.length} OSM-backed vector tiles for the bounded Lapland region.`);
let index = 0; let bytes = 0; let downloaded = 0;
async function worker() {
  while (index < tiles.length) {
    const task = tiles[index++];
    const url = `https://tiles.openfreemap.org/backup_planet/${TILE_VERSION}/${task.zoom}/${task.x}/${task.y}.pbf`;
    const data = await get(url, true);
    bytes += data.byteLength;
    if (bytes > MAX_BYTES) throw new Error(`Refusing to exceed 50 MB offline download limit (${bytes} bytes)`);
    await save(`tiles/${task.zoom}/${task.x}/${task.y}.pbf`, data);
    downloaded++;
    if (downloaded % 30 === 0 || downloaded === tiles.length) console.log(`${downloaded}/${tiles.length} tiles, ${(bytes / 1024 / 1024).toFixed(2)} MB`);
  }
}
await Promise.all(Array.from({ length: 4 }, () => worker()));

const sourceStyle = JSON.parse((await get('https://tiles.openfreemap.org/styles/dark')).toString('utf8'));
sourceStyle.sources.openmaptiles = {
  type: 'vector',
  tiles: ['/map/tiles/{z}/{x}/{y}.pbf'],
  minzoom: MIN_ZOOM,
  maxzoom: MAX_ZOOM,
  bounds: BOUNDS,
  attribution: 'OpenFreeMap © OpenMapTiles Data from OpenStreetMap',
};
delete sourceStyle.sources.ne2_shaded;
sourceStyle.glyphs = '/map/fonts/{fontstack}/{range}.pbf';
sourceStyle.sprite = '/map/sprites/ofm';
sourceStyle.name = 'FIELD SIGNAL Lapland local vector map';
await save('style.json', Buffer.from(JSON.stringify(sourceStyle)));

for (const range of ['0-255', '256-511', '512-767', '768-1023', '1024-1279', '1280-1535', '1536-1791']) {
  const font = await get(`https://tiles.openfreemap.org/fonts/Noto%20Sans%20Regular/${range}.pbf`);
  await save(`fonts/Noto Sans Regular/${range}.pbf`, font);
}
for (const suffix of ['.json', '.png', '@2x.json', '@2x.png']) {
  const sprite = await get(`https://tiles.openfreemap.org/sprites/ofm_f384/ofm${suffix}`);
  await save(`sprites/ofm${suffix}`, sprite);
}
console.log(`Bundled region with ${tiles.length} vector tiles, ${(bytes / 1024 / 1024).toFixed(2)} MB tile data.`);
