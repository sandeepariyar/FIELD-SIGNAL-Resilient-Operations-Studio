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
    expect(app).toContain('href="/design-system/index.html"');
    const html = readFileSync(new URL('../design-system/index.html', import.meta.url), 'utf8');
    expect(html).toContain('/src/design-system/main.tsx');
  });
});
