import { useState } from 'react';
import { Activity, ArrowUpRight, BookOpen, CheckCircle2, ChevronRight, CircleHelp, Clock3, Code2, ExternalLink, Gauge, GitBranch, Layers3, Map, MapPinned, Play, RadioTower, ShieldAlert, Snowflake, Workflow } from 'lucide-react';

const repo = 'https://github.com/sandeepariyar/FIELD-SIGNAL-Resilient-Operations-Studio';
const base = import.meta.env.BASE_URL;

const insights = {
  decision: {
    label: '01 / Operator decision',
    title: 'Distinguish a silent sensor from a failing network.',
    body: 'A relay stops reporting at 12:24. Two peers remain fresh. The interface shows age, provenance and uncertainty before offering a simulated explanation. An operator can compare the peers, inspect the event and mark it reviewed.',
    signal: 'Assessment is tentative, not confirmed',
  },
  engineering: {
    label: '02 / Engineering contract',
    title: 'One time model. Three synchronized views.',
    body: 'A deterministic TypeScript simulation drives MapLibre source markers, an interactive Canvas signal timeline and the evidence inspector. Replay, source selection and comparison share state, with tests covering freshness and timing invariants.',
    signal: 'React 19 / TypeScript / MapLibre / Canvas',
  },
  system: {
    label: '03 / Design foundations',
    title: 'A design system built for uncertain states.',
    body: 'SIGNAL / SYSTEM is not a disconnected style sheet. The studio and live component explorer share semantic color tokens, state treatments and React controls. Reduced motion, keyboard handling and null-data rules are part of the design language.',
    signal: 'Live interactive design-system explorer',
  },
} as const;

type InsightId = keyof typeof insights;

export default function InfoPage() {
  const [activeInsight, setActiveInsight] = useState<InsightId>('decision');
  const insight = insights[activeInsight];

  return <div className="brief-shell">
    <header className="brief-header">
      <a className="brief-brand" href={`${base}info/index.html`} aria-label="FIELD SIGNAL information home">
        <Snowflake size={28} strokeWidth={1.5}/>
        <strong>FIELD SIGNAL <span>2.1</span></strong>
        <i />
        <span className="brief-descriptor">RESILIENT OPERATIONS</span>
      </a>
      <div className="brief-header-actions">
        <span className="brief-online"><CheckCircle2 size={16}/> INTERACTIVE DEMO</span>
        <span className="brief-sim-pill">SIMULATION ONLY</span>
        <a className="brief-header-button" href={base}><Play size={15} fill="currentColor"/> OPEN STUDIO</a>
      </div>
    </header>

    <div className="brief-layout">
      <aside className="brief-rail" aria-label="Briefing navigation">
        <div className="brief-rail-title">PROJECT / 01</div>
        <a className="brief-rail-link active" href="#overview"><Map size={17}/><span>Overview</span></a>
        <a className="brief-rail-link" href="#scenario"><ShieldAlert size={17}/><span>Scenario</span></a>
        <a className="brief-rail-link" href="#engineering"><Workflow size={17}/><span>Engineering</span></a>
        <a className="brief-rail-link" href={`${base}design-system/index.html`}><Layers3 size={17}/><span>Design system</span></a>
        <div className="brief-rail-bottom"><CircleHelp size={17}/><span>Independent portfolio project<br/>No operational data</span></div>
      </aside>

      <main className="brief-content">
        <div className="brief-context"><div><span>STUDIO INFORMATION</span><b>Project overview</b><em>/ Northern Finland</em></div><span className="brief-context-right"><RadioTower size={15}/> STATIC BRIEFING · LIVE DEMO LINKED</span></div>

        <section className="brief-hero" id="overview" aria-labelledby="brief-title">
          <div className="brief-hero-copy">
            <div className="brief-kicker"><span className="brief-kicker-symbol"/> DESIGN ENGINEERING / OPERATIONS INTELLIGENCE</div>
            <h1 id="brief-title">Make sense of<br/><em>signals in doubt.</em></h1>
            <p>FIELD SIGNAL is a map-first interface study for investigating degraded telemetry. It combines geographic context, source trust and time-synchronized evidence in a calm, Nordic operations workspace.</p>
            <div className="brief-cta-row">
              <a className="brief-button primary" href={base}><Play size={17} fill="currentColor"/> LAUNCH INTERACTIVE STUDIO</a>
              <a className="brief-button secondary" href={`${base}design-system/index.html`}><Layers3 size={17}/> DESIGN SYSTEM</a>
            </div>
            <a className="brief-source-link" href={repo} target="_blank" rel="noreferrer"><Code2 size={15}/> Explore the React + TypeScript source <ExternalLink size={13}/></a>
            <div className="brief-hero-proof"><span><CheckCircle2 size={15}/> LOCAL VECTOR MAP</span><span><CheckCircle2 size={15}/> DETERMINISTIC REPLAY</span><span><CheckCircle2 size={15}/> KEYBOARD ACCESS</span></div>
          </div>
          <div className="brief-preview-panel">
            <div className="brief-preview-header"><div><span className="brief-preview-led"/> OPERATIONS WORKSPACE / LIVE PREVIEW</div><span>FIELD SIGNAL 2.1</span></div>
            <div className="brief-preview-viewport">
              <iframe title="Read-only preview of FIELD SIGNAL operations workspace" src={base} loading="lazy" tabIndex={-1} aria-hidden="true"/>
              <a className="brief-preview-hit" href={base} aria-label="Open full interactive operations studio"><span><Play size={18} fill="currentColor"/> OPEN FULL WORKSPACE <ArrowUpRight size={17}/></span></a>
            </div>
            <div className="brief-preview-footer"><span><span className="brief-legend-dot teal"/> 2 SOURCES FRESH</span><span><span className="brief-legend-dot amber"/> 1 SOURCE STALE</span><span className="brief-region">66.43° N / 26.28° E</span></div>
          </div>
        </section>

        <section className="brief-metrics" aria-label="Simulation specifications">
          <div><span>FIELD SOURCES</span><strong>03</strong><p>Fictional geographically positioned assets</p></div>
          <div><span>INCIDENT WINDOW</span><strong>30 <small>MIN</small></strong><p>Replayable synthetic event history</p></div>
          <div><span>REGIONAL BASEMAP</span><strong>LOCAL</strong><p>Bundled OSM-based geographic tiles</p></div>
          <div><span>DESIGN FOUNDATION</span><strong>01 <small>SYSTEM</small></strong><p>Shared tokens and reusable controls</p></div>
        </section>

        <section className="brief-section" id="scenario" aria-labelledby="scenario-title">
          <div className="brief-section-head"><div><span className="brief-eyebrow">SCENARIO / TC-014</span><h2 id="scenario-title">A source goes silent.<br/><em>The investigation starts.</em></h2></div><span className="brief-section-badge"><ShieldAlert size={15}/> SIMULATED INCIDENT</span></div>
          <div className="brief-scenario-grid">
            <div className="brief-evidence-panel">
              <div className="brief-panel-head"><span><Activity size={17}/> EVIDENCE AT 12:30</span><span className="brief-warning"><span/> 1 STALE</span></div>
              <div className="brief-source-row"><div><span className="brief-legend-dot amber"/><strong>Relay R-03</strong><small>Communications relay</small></div><b className="amber-text">STALE · 6.0 MIN</b></div>
              <div className="brief-source-row"><div><span className="brief-legend-dot teal"/><strong>Site A-12</strong><small>Environmental station</small></div><b>LIVE</b></div>
              <div className="brief-source-row"><div><span className="brief-legend-dot teal"/><strong>Hydro B-04</strong><small>Hydrology station</small></div><b>LIVE</b></div>
              <div className="brief-evidence-callout"><ShieldAlert size={18}/><span><b>Possible communications disruption</b><small>Inferred from simulated observations. Review the evidence before deciding.</small></span></div>
              <a className="brief-panel-action" href={base}>REVIEW EVENT IN STUDIO <ChevronRight size={17}/></a>
            </div>
            <div className="brief-analysis-panel" id="engineering">
              <div className="brief-panel-head"><span><Gauge size={17}/> INVESTIGATION LENS</span><span>03 MODES</span></div>
              <div className="brief-tablist" role="tablist" aria-label="Project perspectives">
                <button role="tab" id="brief-tab-decision" aria-controls="brief-insight" aria-selected={activeInsight === 'decision'} className={activeInsight === 'decision' ? 'selected' : ''} onClick={() => setActiveInsight('decision')}>Operator</button>
                <button role="tab" id="brief-tab-engineering" aria-controls="brief-insight" aria-selected={activeInsight === 'engineering'} className={activeInsight === 'engineering' ? 'selected' : ''} onClick={() => setActiveInsight('engineering')}>Engineering</button>
                <button role="tab" id="brief-tab-system" aria-controls="brief-insight" aria-selected={activeInsight === 'system'} className={activeInsight === 'system' ? 'selected' : ''} onClick={() => setActiveInsight('system')}>Design system</button>
              </div>
              <div className="brief-insight" id="brief-insight" role="tabpanel" aria-labelledby={`brief-tab-${activeInsight}`}>
                <span className="brief-eyebrow">{insight.label}</span>
                <h3>{insight.title}</h3>
                <p>{insight.body}</p>
                <div className="brief-insight-foot"><CheckCircle2 size={16}/> {insight.signal}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="brief-bottom-cta" aria-label="Explore project">
          <div><div className="brief-kicker"><span className="brief-kicker-symbol"/> INSPECT THE WORK</div><h2>From design tokens to a working studio.</h2><p>Explore the live prototype, test the shared component states, or inspect the implementation and test suite.</p></div>
          <div className="brief-final-actions"><a href={base}><MapPinned size={17}/> OPEN PRODUCT <ArrowUpRight size={16}/></a><a href={`${base}design-system/index.html`}><BookOpen size={17}/> COMPONENT LIBRARY <ArrowUpRight size={16}/></a><a href={repo} target="_blank" rel="noreferrer"><GitBranch size={17}/> SOURCE ON GITHUB <ArrowUpRight size={16}/></a></div>
        </section>
        <footer className="brief-footer"><span><CheckCircle2 size={15}/> UI DEMONSTRATION READY</span><span><Clock3 size={15}/> Synthetic 12:00–12:30 timeline</span><span>© OpenStreetMap contributors · OpenFreeMap / OpenMapTiles</span><span>NOT FOR OPERATIONAL USE</span></footer>
      </main>
    </div>
  </div>;
}
