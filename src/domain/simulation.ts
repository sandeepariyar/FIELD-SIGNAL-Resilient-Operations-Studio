export type SourceId = 'R-03' | 'A-12' | 'B-04';
export type SourceStatus = 'live' | 'delayed' | 'stale';
export type MapLens = 'situation' | 'trust' | 'replay';

export interface SourceDefinition {
  id: SourceId;
  name: string;
  kind: string;
  longitude: number;
  latitude: number;
  color: string;
}

export interface SourceReading extends SourceDefinition {
  status: SourceStatus;
  observedAt: number;
  ageMinutes: number;
  valueLabel: string;
  modeledLinkHealth: number;
}

export interface SimulationSnapshot {
  time: number;
  incidentOpen: boolean;
  degradedCount: number;
  freshCount: number;
  sources: SourceReading[];
  networkHealth: number;
  peerHealth: number;
  suspectedLinkFailure: boolean;
  confidence: number;
}

export interface SimulationEvent {
  minute: number;
  title: string;
  detail: string;
  kind: 'information' | 'normal' | 'warning';
}

export const MAX_MINUTE = 30;
export const INCIDENT_MINUTE = 24;
export const STALE_THRESHOLD_MINUTES = 2;

export const SOURCES: SourceDefinition[] = [
  { id: 'R-03', name: 'Relay R-03', kind: 'Communications relay', longitude: 26.89, latitude: 66.65, color: '#efb154' },
  { id: 'A-12', name: 'Site A-12', kind: 'Environmental station', longitude: 25.12, latitude: 66.85, color: '#55d7c2' },
  { id: 'B-04', name: 'Hydro B-04', kind: 'Hydrology station', longitude: 26.11, latitude: 65.95, color: '#55d7c2' },
];

export const EVENTS: SimulationEvent[] = [
  { minute: 4, title: 'Latency increase', detail: 'Brief network jitter detected', kind: 'information' },
  { minute: 12, title: 'Link checks nominal', detail: 'Three sources reporting normally', kind: 'normal' },
  { minute: 24, title: 'Relay stopped reporting', detail: 'R-03 observation stream interrupted', kind: 'warning' },
  { minute: 26.01, title: 'Staleness threshold crossed', detail: 'No new relay observation after two minutes', kind: 'warning' },
  { minute: 29, title: 'Neighbor links stable', detail: 'A-12 and B-04 heartbeat scores remain normal', kind: 'normal' },
];

export function clampMinute(minute: number): number {
  return Math.min(MAX_MINUTE, Math.max(0, Number.isFinite(minute) ? minute : 0));
}

export function formatSimTime(minute: number, includeSeconds = false): string {
  const seconds = Math.round(clampMinute(minute) * 60);
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `12:${String(m).padStart(2, '0')}${includeSeconds ? `:${String(s).padStart(2, '0')}` : ''}`;
}

/** One comparable synthetic metric for every asset: freshness-adjusted communication link health, 0-100. */
export function modeledLinkHealth(id: SourceId, minute: number): number {
  const t = clampMinute(minute);
  if (id === 'A-12') return 96.35 + 0.5 * Math.sin(t * 0.78) + 0.18 * Math.sin(t * 2.7);
  if (id === 'B-04') return 95.95 + 0.45 * Math.sin(t * 0.62 + 1.1);
  if (t < INCIDENT_MINUTE) return 96.0 + 0.55 * Math.sin(t * 0.65);
  // A modeling score, not a measured live signal after the relay disconnects.
  return 96 - 81 * (1 - Math.exp(-(t - INCIDENT_MINUTE) * 1.9));
}

export function peerHealth(minute: number): number {
  const t = clampMinute(minute);
  return (modeledLinkHealth('A-12', t) + modeledLinkHealth('B-04', t)) / 2;
}

export function networkHealth(minute: number): number {
  const t = clampMinute(minute);
  return (modeledLinkHealth('A-12', t) + modeledLinkHealth('B-04', t) + modeledLinkHealth('R-03', t)) / 3;
}

export function sourceAge(id: SourceId, minute: number): number {
  const t = clampMinute(minute);
  if (id === 'R-03' && t > INCIDENT_MINUTE) return t - INCIDENT_MINUTE;
  // No observation may predate the beginning of the replay window.
  return Math.min(t, 0.12 + 0.07 * Math.abs(Math.sin(t * (id === 'B-04' ? 0.7 : 1.1))));
}

export function getSnapshot(minute: number): SimulationSnapshot {
  const t = clampMinute(minute);
  const sources: SourceReading[] = SOURCES.map((source) => {
    const ageMinutes = sourceAge(source.id, t);
    const status: SourceStatus = ageMinutes > STALE_THRESHOLD_MINUTES ? 'stale' : ageMinutes > 0.75 ? 'delayed' : 'live';
    const observedAt = Math.max(0, t - ageMinutes);
    const valueLabel = source.id === 'R-03'
      ? '96% link quality'
      : source.id === 'A-12'
        ? `${(-4.6 + Math.sin(t / 5) * 0.8).toFixed(1)} °C`
        : `${(0.14 + Math.sin(t / 6) * 0.02).toFixed(2)} m water level`;
    return { ...source, status, observedAt, ageMinutes, valueLabel, modeledLinkHealth: modeledLinkHealth(source.id, t) };
  });
  const degradedCount = sources.filter((source) => source.status !== 'live').length;
  const freshCount = sources.length - degradedCount;
  const incidentOpen = t >= INCIDENT_MINUTE;
  return {
    time: t,
    incidentOpen,
    degradedCount,
    freshCount,
    sources,
    networkHealth: networkHealth(t),
    peerHealth: peerHealth(t),
    suspectedLinkFailure: t > INCIDENT_MINUTE + STALE_THRESHOLD_MINUTES && peerHealth(t) > 92,
    confidence: t > INCIDENT_MINUTE + STALE_THRESHOLD_MINUTES ? 68 : 0,
  };
}
