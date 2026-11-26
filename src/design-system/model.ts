import type { SignalState } from './components';

export interface SignalSpecimen {
  age: string;
  observation: string;
  finding: string;
  status: string;
  badge: string;
  health: number | null;
  confidence: string;
}

// Fictional component-lab fixtures. These are not measured device observations.
// Missing link-health observations must stay null, never a synthetic numeric guess.
export const stateDetails: Record<SignalState, SignalSpecimen> = {
  live: { age: '0.2 min', observation: '12:29:48', finding: 'Fresh observation. No incident inferred.', status: 'Within expected freshness window', badge: '3 / 3 fresh', health: 97, confidence: 'NOT APPLICABLE' },
  delayed: { age: '1.2 min', observation: '12:28:48', finding: 'Late report. Monitoring continued delivery.', status: 'Delayed, not yet stale', badge: '2 / 3 fresh', health: 89, confidence: 'PENDING' },
  stale: { age: '6.0 min', observation: '12:24:00', finding: 'Observation stream stopped. Link fault plausible, unconfirmed.', status: 'Freshness threshold exceeded', badge: '2 / 3 fresh', health: 68, confidence: 'MEDIUM · 68%' },
  offline: { age: '6.0 min', observation: '12:24:00', finding: 'Connection unavailable. Equipment condition unknown.', status: 'Link unavailable', badge: '2 / 3 fresh', health: null, confidence: 'UNKNOWN' },
  unknown: { age: 'Not known', observation: 'Not verified', finding: 'Insufficient evidence for a source assessment.', status: 'Unverified source state', badge: '2 / 3 fresh', health: null, confidence: 'INSUFFICIENT' },
};

export function hasModeledHealth(state: SignalState): boolean {
  return stateDetails[state].health !== null;
}
