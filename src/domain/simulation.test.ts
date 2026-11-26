import { describe, expect, it } from 'vitest';
import { networkHealth, clampMinute, formatSimTime, getSnapshot, peerHealth, sourceAge } from './simulation';

describe('deterministic incident simulation', () => {
  it('formats the timeline with a consistent 12:00 to 12:30 clock', () => {
    expect(formatSimTime(24)).toBe('12:24');
    expect(formatSimTime(28.25, true)).toBe('12:28:15');
    expect(formatSimTime(30)).toBe('12:30');
    expect(clampMinute(99)).toBe(30);
  });

  it('keeps three sources fresh before the incident', () => {
    const snapshot = getSnapshot(20);
    expect(snapshot.incidentOpen).toBe(false);
    expect(snapshot.degradedCount).toBe(0);
    expect(snapshot.freshCount).toBe(3);
  });

  it('marks only the interrupted relay stale after its threshold', () => {
    const snapshot = getSnapshot(30);
    expect(snapshot.incidentOpen).toBe(true);
    expect(snapshot.degradedCount).toBe(1);
    expect(snapshot.freshCount).toBe(2);
    expect(snapshot.sources.find((source) => source.id === 'R-03')?.status).toBe('stale');
    expect(sourceAge('R-03', 30)).toBe(6);
    expect(snapshot.sources.filter((source) => source.status === 'live').length).toBe(2);
  });

  it('shows modeled peer link health staying high while network link health falls', () => {
    expect(networkHealth(30)).toBeLessThan(75);
    expect(peerHealth(30)).toBeGreaterThan(95);
    expect(getSnapshot(30).suspectedLinkFailure).toBe(true);
  });
});
