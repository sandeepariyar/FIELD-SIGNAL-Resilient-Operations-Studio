import { useState } from 'react';
import { Activity, AlertTriangle, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, FileCheck2, GitCompareArrows, RadioTower, ShieldAlert } from 'lucide-react';
import { formatSimTime, type SimulationSnapshot, type SourceId } from '../domain/simulation';
import { SignalButton, SignalStatus } from '../design-system/components';

interface InspectorProps {
  snapshot: SimulationSnapshot;
  selected: SourceId;
  onSelect: (source: SourceId) => void;
  isolated: boolean;
  onCompare: () => void;
  reviewed: boolean;
  onReviewedChange: (reviewed: boolean) => void;
}

export default function Inspector({ snapshot, selected, onSelect, isolated, onCompare, reviewed, onReviewedChange }: InspectorProps) {
  const [explanationOpen, setExplanationOpen] = useState(false);
  const selectedSource = snapshot.sources.find((source) => source.id === selected)!;

  return (
    <aside className="inspector" aria-label="Incident and source evidence inspector">
      <div className="inspector-scroll">
      <div className="inspector-header">
        <div className="eyebrow">DIAGNOSTIC INSPECTOR</div>
        {snapshot.incidentOpen ? (
          <>
            <div className="incident-heading"><span>INC-014</span><span className="incident-heading-secondary">/ LINK DEGRADATION</span></div>
            <div className="inspector-top-line"><span className={`status-pill ${reviewed ? 'success' : 'warning'}`}>{reviewed ? <Check size={13} /> : <AlertTriangle size={13} />}{reviewed ? 'REVIEWED LOCALLY' : 'NEEDS REVIEW'}</span><span className="tiny-meta">Opened 12:24</span></div>
          </>
        ) : (
          <>
            <div className="incident-heading">ALL SOURCES NOMINAL</div>
            <div className="inspector-top-line"><span className="status-pill success"><Check size={13} />NORMAL OPERATION</span><span className="tiny-meta">{formatSimTime(snapshot.time)}</span></div>
          </>
        )}
      </div>

      {snapshot.incidentOpen && (
        <div className="inspector-assessment section-block">
          <div className="section-label"><ShieldAlert size={17} /> ASSESSMENT <span className="section-explain">INFERRED / SIMULATED</span></div>
          <h2>{snapshot.suspectedLinkFailure ? 'Possible communications disruption' : 'Observation stream interrupted'}</h2>
          <div className="confidence-row">
            <span>Evidence confidence</span>
            {snapshot.confidence > 0 ? <strong className="confidence-chip">MEDIUM · {snapshot.confidence}%</strong> : <strong className="confidence-chip pending">PENDING</strong>}
          </div>
          <p className="explain-copy">{snapshot.suspectedLinkFailure ? 'Two independent sources remain within expected range while R-03 is stale. A local link fault is plausible, not confirmed.' : 'Waiting for the defined staleness threshold and neighboring observations.'}</p>
        </div>
      )}

      <div className="section-block evidence-section">
        <div className="section-label"><GitCompareArrows size={17} /> EVIDENCE SOURCES <span className="section-counter">{snapshot.freshCount}/3 live</span></div>
        <div className="evidence-list">
          {snapshot.sources.map((source) => (
            <button key={source.id} className={`evidence-source fs-evidence-row ${selected === source.id ? 'active' : ''}`} onClick={() => onSelect(source.id)} aria-pressed={selected === source.id}>
              <span className={`evidence-indicator ${source.status}`} />
              <span className="evidence-body"><strong>{source.name}</strong><span className="evidence-kind">{source.kind}</span></span>
              <span className="evidence-trailing"><span className={`evidence-state ${source.status}`}>{source.status.toUpperCase()}</span><small>{formatSimTime(source.observedAt)}</small></span>
              <ChevronRight size={15} className="evidence-chevron" />
            </button>
          ))}
        </div>
      </div>

      <div className="section-block selected-source-section">
        <div className="section-label"><RadioTower size={17} /> SELECTED SOURCE</div>
        <div className="selected-source-info"><span>{selectedSource.name}</span><SignalStatus state={selectedSource.status} className={`source-status-label ${selectedSource.status}`} /></div>
        <div className="detail-grid">
          <div><span>Last observation</span><strong>{formatSimTime(selectedSource.observedAt, true)}</strong></div>
          <div><span>Reading age</span><strong>{selectedSource.ageMinutes.toFixed(1)} min</strong></div>
          <div><span>Last-known reading</span><strong>{selectedSource.valueLabel}</strong></div>
          <div><span>Modeled link-health index</span><strong>{Math.round(selectedSource.modeledLinkHealth)}% · simulated</strong></div>
        </div>
      </div>

      {snapshot.incidentOpen && (
        <div className="section-block rationale-section">
          <button className="rationale-trigger" onClick={() => setExplanationOpen(!explanationOpen)} aria-expanded={explanationOpen}>
            <span><CircleHelp size={16} /> WHY THIS ASSESSMENT?</span><ChevronDown size={16} className={explanationOpen ? 'rotate' : ''} />
          </button>
          {explanationOpen && (
            <div className="rationale-content">
              <p><strong>Rule-based simulated inference</strong> using observation freshness and a common modeled communications-health metric:</p>
              <ul>
                <li>R-03 last observation: {formatSimTime(snapshot.sources[0].observedAt)}.</li>
                <li>Available-peer link-health index: {Math.round(snapshot.peerHealth)}%.</li>
                <li>Network link-health index: {Math.round(snapshot.networkHealth)}%.</li>
                <li>Stale-source health decreases by a model, not by a new measurement.</li>
                <li>No claim is made about the physical state of the remote equipment.</li>
              </ul>
              <div className="rationale-provenance">Assessment logic is deterministic and local to this demo.</div>
            </div>
          )}
        </div>
      )}
      </div>

      <div className="inspector-actions">
        {snapshot.incidentOpen ? (
          <>
            <SignalButton variant="secondary" className={`secondary-action ${isolated ? 'selected' : ''}`} onClick={onCompare}><Activity size={17} />{isolated ? 'SHOW ALL SOURCES' : 'COMPARE TRUSTED PEERS'}</SignalButton>
            <SignalButton variant="primary" className={`primary-action ${reviewed ? 'reviewed' : ''}`} onClick={() => onReviewedChange(!reviewed)}>{reviewed ? <CheckCircle2 size={18} /> : <FileCheck2 size={18} />}{reviewed ? 'MARK AS UNREVIEWED' : 'MARK REVIEWED'}</SignalButton>
          </>
        ) : (
          <div className="nominal-panel"><CheckCircle2 size={19} /><span>No active incident at this replay time. Advance to 12:24 to investigate.</span></div>
        )}
        <p className="local-disclaimer">Review actions are local to this simulation. No external system is contacted.</p>
      </div>
      <div className="inspector-foot"><Clock3 size={14} /> Data window 12:00–12:30 <span>·</span> <Activity size={14} /> Synthetic sensor telemetry</div>
    </aside>
  );
}
