import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hasModeledHealth, stateDetails } from '../src/design-system/model';

describe('SIGNAL / SYSTEM integration contracts', () => {
  it('has five distinct source states, with unverified measurements remaining unknown', () => {
    expect(Object.keys(stateDetails)).toEqual(['live', 'delayed', 'stale', 'offline', 'unknown']);
    expect(hasModeledHealth('stale')).toBe(true);
    expect(hasModeledHealth('offline')).toBe(false);
    expect(hasModeledHealth('unknown')).toBe(false);
    expect(stateDetails.offline.health).toBeNull();
    expect(stateDetails.unknown.confidence).toBe('INSUFFICIENT');
  });

  it('both entry points import the same shared tokens and primitives', () => {
    for (const file of ['../src/main.tsx', '../src/design-system/main.tsx']) {
      const source = readFileSync(new URL(file, import.meta.url), 'utf8');
      expect(source).toContain('tokens.css');
      expect(source).toContain('primitives.css');
    }
  });

  it('links to the explicitly built static design-system entry', () => {
    const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
    expect(app).toContain('const base = import.meta.env.BASE_URL');
    expect(app).toContain('`${base}design-system/index.html`');
    const html = readFileSync(new URL('../design-system/index.html', import.meta.url), 'utf8');
    expect(html).toContain('/src/design-system/main.tsx');
  });

  it('has a studio-styled briefing entry point with live navigation', () => {
    const html = readFileSync(new URL('../info/index.html', import.meta.url), 'utf8');
    const briefing = readFileSync(new URL('../src/info/InfoPage.tsx', import.meta.url), 'utf8');
    expect(html).toContain('/src/info/main.tsx');
    expect(briefing).toContain('href={`${base}design-system/index.html`}');
    expect(briefing).toContain('href={base}');
    expect(briefing).toContain('role="tablist"');
  });

  it('uses the Vite base path for map tiles, fonts and sprites', () => {
    const map = readFileSync(new URL('../src/components/MapScene.tsx', import.meta.url), 'utf8');
    expect(map).toContain('import.meta.env.BASE_URL');
    expect(map).toContain('`${mapAssetRoot}tiles/{z}/{x}/{y}.pbf`');
    expect(map).toContain('`${mapAssetRoot}fonts/{fontstack}/{range}.pbf`');
  });
});
