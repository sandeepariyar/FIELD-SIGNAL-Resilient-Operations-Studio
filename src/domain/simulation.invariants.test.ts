import { describe, expect, it } from 'vitest';
import {
  networkHealth,
  clampMinute,
  EVENTS,
  formatSimTime,
  getSnapshot,
  INCIDENT_MINUTE,
  MAX_MINUTE,
  peerHealth,
  SOURCES,
  sourceAge,
  STALE_THRESHOLD_MINUTES,
} from './simulation';

describe('source and replay invariants', () => {
  it('has unique stable source identities and plausible northern Finland coordinates', () => {
    expect(new Set(SOURCES.map((s) => s.id)).size).toBe(SOURCES.length);
    for (const source of SOURCES) {
      expect(source.name.length).toBeGreaterThan(3);
      expect(source.longitude).toBeGreaterThanOrEqual(20);
      expect(source.longitude).toBeLessThanOrEqual(33);
      expect(source.latitude).toBeGreaterThanOrEqual(60);
      expect(source.latitude).toBeLessThanOrEqual(71);
    }
  });

  it('clamps invalid replay times without returning NaN or negative time', () => {
    for (const minute of [NaN, Infinity, -Infinity, -50, 500]) {
      const clamped = clampMinute(minute);
      expect(Number.isFinite(clamped)).toBe(true);
      expect(clamped).toBeGreaterThanOrEqual(0);
      expect(clamped).toBeLessThanOrEqual(MAX_MINUTE);
      const snapshot = getSnapshot(minute);
      expect(snapshot.time).toBe(clamped);
      expect(snapshot.sources).toHaveLength(SOURCES.length);
      expect(snapshot.sources.every((source) => Number.isFinite(source.ageMinutes))).toBe(true);
    }
  });

  it('preserves mathematically consistent observed-at times and ages across the entire replay', () => {
    for (let step = 0; step <= MAX_MINUTE * 20; step++) {
      const t = step / 20;
      const snapshot = getSnapshot(t);
      expect(snapshot.sources.length).toBe(SOURCES.length);
      expect(snapshot.freshCount + snapshot.degradedCount).toBe(SOURCES.length);
      expect(snapshot.sources.filter((source) => source.status !== 'live')).toHaveLength(snapshot.degradedCount);
      for (const source of snapshot.sources) {
        expect(source.observedAt).toBeGreaterThanOrEqual(0);
        expect(source.observedAt).toBeLessThanOrEqual(t);
        expect(source.ageMinutes).toBeCloseTo(t - source.observedAt, 8);
        expect(source.ageMinutes).toBeGreaterThanOrEqual(0);
        expect(source.status).toBe(
          source.ageMinutes > STALE_THRESHOLD_MINUTES ? 'stale' : source.ageMinutes > 0.75 ? 'delayed' : 'live',
        );
      }
      expect(snapshot.incidentOpen).toBe(t >= INCIDENT_MINUTE);
      expect(snapshot.networkHealth).toBeGreaterThanOrEqual(0);
      expect(snapshot.networkHealth).toBeLessThanOrEqual(100);
      expect(snapshot.peerHealth).toBeGreaterThanOrEqual(0);
      expect(snapshot.peerHealth).toBeLessThanOrEqual(100);
    }
  });

  it('preserves the interrupted relay last-known observation at 12:24', () => {
    for (const minute of [24.25, 25.5, 26.05, 28, 30]) {
      const relay = getSnapshot(minute).sources.find((source) => source.id === 'R-03');
      expect(relay?.observedAt).toBeCloseTo(INCIDENT_MINUTE, 8);
      expect(sourceAge('R-03', minute)).toBeCloseTo(minute - INCIDENT_MINUTE, 8);
    }
    expect(getSnapshot(26).sources.find((source) => source.id === 'R-03')?.status).toBe('delayed');
    expect(getSnapshot(26.05).sources.find((source) => source.id === 'R-03')?.status).toBe('stale');
  });

  it('keeps event times sorted, bounded and consistent with the incident clock', () => {
    expect(EVENTS).toHaveLength(5);
    expect(EVENTS.map((event) => event.minute)).toEqual([...EVENTS].map((event) => event.minute).sort((a, b) => a - b));
    expect(EVENTS.every((event) => event.minute >= 0 && event.minute <= MAX_MINUTE)).toBe(true);
    const interruption = EVENTS.find((event) => event.title === 'Relay stopped reporting');
    expect(interruption?.minute).toBe(INCIDENT_MINUTE);
    expect(EVENTS.find((event) => event.title === 'Staleness threshold crossed')?.minute).toBeGreaterThan(INCIDENT_MINUTE + STALE_THRESHOLD_MINUTES);
  });

  it('uses a stable simulation clock and deterministic modeled link-health values', () => {
    expect(formatSimTime(-1)).toBe('12:00');
    expect(formatSimTime(30.5, true)).toBe('12:30:00');
    const t = 27.25;
    const first = getSnapshot(t);
    expect(getSnapshot(t)).toEqual(first);
    expect(peerHealth(t)).toBe(first.peerHealth);
    expect(networkHealth(t)).toBe(first.networkHealth);
    expect(peerHealth(t)).toBeGreaterThan(networkHealth(t));
  });
});
