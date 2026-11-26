import { useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, ArrowLeft, ArrowUpRight, Check,
  CheckCircle2, CircleHelp, Clock3, Code2, Copy, FileCheck2, Gauge,
  Layers3, LayoutGrid, Map, MousePointer2, Palette, RadioTower,
  RotateCcw, ShieldAlert, SlidersHorizontal, Snowflake, Sparkles, Waves,
} from 'lucide-react';
import { SignalButton, SignalSegmented, SignalStatus, type ButtonVariant, type SignalState } from './components';
import { hasModeledHealth, stateDetails } from './model';

const chapters = [
  { id: 'foundations', label: 'Foundations', icon: Palette },
  { id: 'components', label: 'Components', icon: LayoutGrid },
  { id: 'patterns', label: 'Operational patterns', icon: Layers3 },
  { id: 'visualization', label: 'Data visualisation', icon: Activity },
  { id: 'interaction', label: 'Interaction contracts', icon: MousePointer2 },
] as const;

const colors = [
  { name: 'Canvas', hex: '#091920', role: 'Background / map chrome', token: '--fs-canvas' },
  { name: 'Panel', hex: '#11242B', role: 'Structural surface', token: '--fs-panel' },
  { name: 'Raised', hex: '#152A32', role: 'Nested information', token: '--fs-panel-raised' },
  { name: 'Signal', hex: '#55D8C4', role: 'Fresh / actionable', token: '--fs-signal' },
  { name: 'Caution', hex: '#F0B65B', role: 'Late / stale / review', token: '--fs-warning' },
  { name: 'Critical', hex: '#F17C79', role: 'Offline / unavailable', token: '--fs-critical' },
];

const specimenCode = `<SignalButton variant="primary" onClick={confirm}>\n  Mark reviewed\n</SignalButton>\n<SignalStatus state="stale" />`;

const signalStates: { value: SignalState; label: string }[] = [
  { value: 'live', label: 'Live' }, { value: 'delayed', label: 'Delayed' },
  { value: 'stale', label: 'Stale' }, { value: 'offline', label: 'Offline' }, { value: 'unknown', label: 'Unknown' },
];

const buttonVariants: { value: ButtonVariant; label: string }[] = [
  { value: 'primary', label: 'Primary' }, { value: 'secondary', label: 'Secondary' },
  { value: 'quiet', label: 'Quiet' }, { value: 'danger', label: 'Danger' },
];

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="ds-section-heading"><div className="ds-overline"><span className="ds-overline-mark" />{eyebrow}</div><h2>{title}</h2><p>{description}</p></div>;
}

function Waveform({ mode, state }: { mode: 'health' | 'age'; state: SignalState }) {
  const missingTail = (mode === 'health' && !hasModeledHealth(state)) || (mode === 'age' && state === 'unknown');
  const values = useMemo(() => {
    const terminal = mode === 'health' ? (stateDetails[state].health ?? 0) : state === 'live' ? 0.2 : state === 'delayed' ? 1.2 : state === 'stale' || state === 'offline' ? 6 : 0;
    return Array.from({ length: missingTail ? 27 : 37 }, (_, i) => {
      if (mode === 'health') return i < 26 ? 96 + Math.sin(i * .78) * .8 : 96 + (terminal - 96) * (1 - Math.exp(-(i - 26) * .67));
      return i < 26 ? .1 + Math.sin(i * .61) * .035 : (terminal * (i - 26) / 10);
    });
  }, [mode, state, missingTail]);
  const maximum = mode === 'health' ? 100 : 8;
  const y = (v: number) => 180 - (v / maximum) * 145;
  const path = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i / 36) * 680 + 45} ${y(v).toFixed(2)}`).join(' ');
  const lastX = ((values.length - 1) / 36) * 680 + 45;
  const under = `${path} L${lastX} 180 L45 180 Z`;
  const thresholdY = y(mode === 'health' ? 80 : 2);
  const color = state === 'live' ? '#55d8c4' : state === 'offline' || state === 'unknown' ? '#f17c79' : '#f0b65b';
  return <svg role="img" aria-label={`Synthetic ${mode === 'health' ? 'link-health index' : 'data age'} trend for ${state} source`} className="ds-chart" viewBox="0 0 770 240" preserveAspectRatio="xMidYMid meet">
    <defs><linearGradient id="ds-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".20" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
    {[0, 1, 2, 3, 4].map((n) => <g key={n}><line x1="45" x2="725" y1={35 + n * 36.25} y2={35 + n * 36.25} stroke="#49656c" strokeOpacity=".3"/><text x="34" y={40 + n * 36.25} fontSize="12" fill="#9bb3b9" textAnchor="end">{mode === 'health' ? 100 - n * 25 : 8 - n * 2}</text></g>)}
    <line x1="45" x2="725" y1={thresholdY} y2={thresholdY} stroke="#f0b65b" strokeOpacity=".6" strokeDasharray="5 6"/>
    <line x1="536" x2="536" y1="35" y2="180" stroke="#f0b65b" strokeOpacity=".6" strokeDasharray="4 6"/>
    <text x="540" y="26" fontSize="11" fill="#d7b676">CHECKPOINT 12:24</text>
    {missingTail && <><rect x="536" y="35" width="189" height="145" fill="#78959a" fillOpacity=".08"/><text x="625" y="100" fontSize="12" textAnchor="middle" fill="#b1c7ca">NO VERIFIED DATA</text><text x="625" y="120" fontSize="11" textAnchor="middle" fill="#8da7ae">Gap retained</text></>}
    <path d={under} fill="url(#ds-chart-fill)"/><path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx={lastX} cy={y(values[values.length - 1])} r="5" fill="#12242b" stroke={color} strokeWidth="3"/>
    {['12:00', '12:10', '12:20', '12:30'].map((label, i) => <text key={label} x={45 + i * 226.7} y="211" textAnchor={i === 0 ? 'start' : i === 3 ? 'end' : 'middle'} fill="#a8bfc5" fontSize="12">{label}</text>)}
  </svg>;
}

export default function Explorer() {
  const [chapter, setChapter] = useState('foundations');
  const [state, setState] = useState<SignalState>('stale');
  const [variant, setVariant] = useState<ButtonVariant>('primary');
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [selectedSource, setSelectedSource] = useState<'relay' | 'site' | 'hydro'>('relay');
  const [reviewed, setReviewed] = useState(false);
  const [chartMode, setChartMode] = useState<'health' | 'age'>('health');
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [copyMessage, setCopyMessage] = useState('');
  const details = stateDetails[state];

  useEffect(() => {
    if (!copyMessage) return;
    const timer = window.setTimeout(() => setCopyMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [copyMessage]);

  async function copyValue(value: string, name: string) {
    try { await navigator.clipboard.writeText(value); setCopyMessage(`${name} copied`); }
    catch { setCopyMessage(`Clipboard unavailable. Select ${name} manually.`); }
  }

  function goToSection(id: string) {
    setChapter(id);
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  }

  return <div className="ds-shell" data-density={density}>
    <header className="ds-header">
      <div className="ds-brand"><div className="ds-symbol"><Snowflake size={23}/></div><span className="ds-brand-primary">FIELD SIGNAL</span><span className="ds-brand-divider"/><span className="ds-brand-secondary">SIGNAL / SYSTEM</span><span className="ds-version">v1.0</span></div>
      <div className="ds-header-right"><span className="ds-header-note"><span className="ds-state-led" /> LIVE COMPONENT LIBRARY</span><a href={import.meta.env.BASE_URL} className="ds-back-link"><ArrowLeft size={15}/> Operations workspace</a></div>
    </header>
    <div className="ds-layout">
      <aside className="ds-sidebar" aria-label="Design system chapters">
        <div className="ds-side-intro"><div className="ds-side-eyebrow">LIBRARY / CONTENTS</div><p>One system.<br/>Trustworthy interfaces.</p></div>
        <nav className="ds-chapters" aria-label="Component library sections">
          {chapters.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => goToSection(id)} aria-current={chapter === id ? 'location' : undefined} className={chapter === id ? 'active' : ''}><Icon size={17}/><span>{label}</span></button>)}
        </nav>
        <div className="ds-side-foot"><div className="ds-side-card"><ShieldAlert size={20}/><strong>Designed for ambiguity.</strong><p>Freshness, connectivity and inference are different facts.</p></div><span>INDEPENDENT RESEARCH CONCEPT<br/>SIMULATION ONLY</span></div>
      </aside>

      <main className="ds-main">
        <section className="ds-hero">
          <div className="ds-hero-copy"><div className="ds-overline"><span className="ds-overline-mark"/> DESIGN ENGINEERING · COMPONENT FOUNDATIONS</div><h1>Clarity, even<br/><em>under uncertainty.</em></h1><p>A living design system for resilient operations. Shared tokens, executable controls, explicit evidence states and quiet, Nordic visual discipline.</p><div className="ds-hero-links"><button onClick={() => goToSection('components')} className="ds-hero-cta">Explore components <ArrowUpRight size={17}/></button><a href={import.meta.env.BASE_URL} className="ds-hero-secondary">See it in the product <ArrowUpRight size={16}/></a></div></div>
          <div className="ds-hero-visual" aria-hidden="true"><div className="ds-orbit ds-orbit-outer"/><div className="ds-orbit ds-orbit-inner"/><div className="ds-orbit-mid"/><div className="ds-hero-core"><Snowflake size={44} strokeWidth={1.1}/></div><div className="ds-orbit-point ds-orbit-point-a"/><div className="ds-orbit-point ds-orbit-point-b"/><div className="ds-visual-callout ds-visual-callout-a"><span>STATUS MODEL</span><b>Independent states</b></div><div className="ds-visual-callout ds-visual-callout-b"><span>ENGINEERING</span><b>One token source</b></div></div>
        </section>

        <div className="ds-facts"><div><span>SYSTEM</span><strong>Operational UI</strong></div><div><span>MODE</span><strong>Interactive specimens</strong></div><div><span>SOURCE</span><strong>Shared with app</strong></div><div><span>CONSTRAINT</span><strong>Simulation only</strong></div></div>

        <section className="ds-section" id="foundations">
          <SectionHeading eyebrow="FOUNDATIONS" title="One language, many surfaces." description="Semantic design decisions shape the dashboard and this workbench together. Color is reserved for information, not decoration."/>
          <div className="ds-color-grid">{colors.map((color) => <button className="ds-color-card" key={color.token} onClick={() => copyValue(`var(${color.token})`, color.token)} title={`Copy ${color.token}`}><span className="ds-color-swatch" style={{ backgroundColor: color.hex }}><Copy size={16}/></span><span className="ds-color-body"><strong>{color.name}</strong><span>{color.hex}</span><small>{color.role}</small></span></button>)}</div>
          <div className="ds-foundation-grid"><article className="ds-panel ds-type-panel"><div className="ds-panel-top"><span>TYPOGRAPHY</span><Code2 size={17}/></div><div className="ds-type-large">Aa <span>01</span></div><p className="ds-font-title">Inter / system sans</p><div className="ds-font-row"><strong>32</strong><span>Situation overview / decision title</span></div><div className="ds-font-row"><strong>18</strong><span>Section heading / interface hierarchy</span></div><div className="ds-font-row"><strong>14</strong><span>Controls / operator-readable body</span></div><div className="ds-font-row"><strong>12</strong><span>Supplementary metadata only</span></div></article>
          <article className="ds-panel ds-space-panel"><div className="ds-panel-top"><span>SPACING / GEOMETRY</span><SlidersHorizontal size={17}/></div><p>4px foundation. Consistent rhythm for dense interfaces.</p><div className="ds-spacing-bars">{[4, 8, 12, 16, 24, 32, 48].map((amount) => <div key={amount}><span>{amount.toString().padStart(2, '0')}</span><i style={{ width: `${amount * 4.5}px` }}/></div>)}</div><div className="ds-radius-display"><span style={{ borderRadius: 'var(--fs-radius-sm)' }}>6</span><span style={{ borderRadius: 'var(--fs-radius-md)' }}>9</span><span style={{ borderRadius: 'var(--fs-radius-lg)' }}>14</span><span style={{ borderRadius: 'var(--fs-radius-xl)' }}>20</span></div></article></div>
        </section>

        <section className="ds-section" id="components">
          <SectionHeading eyebrow="COMPONENT LAB" title="Useful states, not static snapshots." description="These are the same primitives used in FIELD SIGNAL's operations view. Select their variants, change states and exercise real interactions."/>
          <div className="ds-lab-grid"><article className="ds-panel ds-lab-preview"><div className="ds-panel-top"><span>INTERACTIVE SPECIMEN</span><span className="ds-top-healthy"><span className="ds-state-led"/> RENDERED LIVE</span></div><div className="ds-lab-stage"><div className="ds-stage-guide">ACTION / BUTTON</div><SignalButton variant={variant} disabled={disabled || loading} onClick={() => setClickCount((v) => v + 1)}>{loading ? <Activity size={16} className="ds-loading-icon"/> : <Check size={16}/>} {loading ? 'Processing…' : 'Confirm selection'}</SignalButton><div className="ds-state-pills"><SignalStatus state="live"/><SignalStatus state="delayed"/><SignalStatus state="stale"/><SignalStatus state="offline"/><SignalStatus state="unknown"/></div><div className="ds-stage-guide">SEGMENTED CONTROL</div><SignalSegmented label="Specimen density" value={density} onChange={setDensity} options={[{ value: 'comfortable', label: 'Comfortable', icon: <LayoutGrid size={14}/> }, { value: 'compact', label: 'Compact', icon: <Gauge size={14}/> }]}/><div className="ds-press-count" role="status">{clickCount ? `${clickCount} action${clickCount === 1 ? '' : 's'} confirmed locally` : 'Ready to receive an operator action'}</div></div><div className="ds-code-row"><code>{`<SignalButton variant="${variant}" ${disabled ? 'disabled ' : ''}/>`}</code><button onClick={() => copyValue(specimenCode, 'Component example')} aria-label="Copy component example"><Copy size={15}/> Copy example</button></div></article>
          <article className="ds-panel ds-lab-settings"><div className="ds-panel-top"><span>PROPERTIES</span><SlidersHorizontal size={17}/></div><label className="ds-setting-label">Button treatment</label><div className="ds-variant-grid">{buttonVariants.map((item) => <button key={item.value} className={`ds-option ${variant === item.value ? 'active' : ''}`} aria-pressed={variant === item.value} onClick={() => setVariant(item.value)}>{item.label}{variant === item.value && <Check size={15}/>}</button>)}</div><div className="ds-setting-rule"/><label className="ds-setting-toggle"><span><strong>Disabled</strong><small>Suppress pointer and keyboard activation</small></span><input type="checkbox" checked={disabled} onChange={(event) => setDisabled(event.target.checked)}/><i aria-hidden="true"/></label><label className="ds-setting-toggle"><span><strong>Loading</strong><small>Non-actionable processing treatment</small></span><input type="checkbox" checked={loading} onChange={(event) => setLoading(event.target.checked)}/><i aria-hidden="true"/></label><p className="ds-setting-note"><CircleHelp size={15}/> Only the specimen changes. No external action is sent.</p></article></div>
        </section>

        <section className="ds-section" id="patterns">
          <SectionHeading eyebrow="OPERATIONAL PATTERNS" title="Trust is not a single badge." description="Connectivity, age of evidence, measured health and inference confidence must stay independently legible to an operator."/>
          <div className="ds-pattern-grid"><article className="ds-panel ds-pattern-control"><div className="ds-panel-top"><span>SIMULATED EVIDENCE STATE</span><RadioTower size={18}/></div><div className="ds-pattern-lead"><span className="ds-feature-icon"><RadioTower size={22}/></span><div><span>SELECTED SOURCE / RELAY R-03</span><strong>Evidence inspector</strong></div><SignalStatus state={state}/></div><div className="ds-state-selector" role="group" aria-label="Simulated source state">{signalStates.map((item) => <button key={item.value} className={state === item.value ? 'active' : ''} aria-pressed={state === item.value} onClick={() => { setState(item.value); setReviewed(false); }}><span className={`fs-state-mark fs-state-mark--${item.value}`}/>{item.label}</button>)}</div><div className="ds-operational-metrics"><div><span>Observation age</span><strong>{details.age}</strong></div><div><span>Last verified</span><strong>{details.observation}</strong></div><div><span>Modeled link health</span><strong>{details.health === null ? 'Unknown' : `${details.health}%`}</strong></div><div><span>Evidence confidence</span><strong className="ds-confidence">{details.confidence}</strong></div></div><div className="ds-finding"><ShieldAlert size={19}/><div><strong>{details.status}</strong><p>{details.finding}</p></div></div><div className="ds-review-row"><span><CheckCircle2 size={15}/> {reviewed ? 'Reviewed locally' : 'Awaiting operator review'}</span><SignalButton variant={reviewed ? 'secondary' : 'primary'} size="small" onClick={() => setReviewed((v) => !v)}>{reviewed ? <RotateCcw size={14}/> : <FileCheck2 size={14}/>} {reviewed ? 'Undo review' : 'Mark reviewed'}</SignalButton></div></article>
          <article className="ds-panel ds-evidence-panel"><div className="ds-panel-top"><span>EVIDENCE ROW / SELECTION</span><span className="ds-panel-muted">{details.badge}</span></div><p>Selection is a separate state from source health. Every row remains available for comparison.</p><div className="ds-evidence-stack">{([{ id: 'relay', name: 'Relay R-03', sub: 'Communications relay', status: state }, { id: 'site', name: 'Site A-12', sub: 'Environmental station', status: 'live' }, { id: 'hydro', name: 'Hydro B-04', sub: 'Hydrology station', status: 'live' }] as const).map((source) => <button key={source.id} className="fs-evidence-row ds-evidence-row" aria-pressed={selectedSource === source.id} onClick={() => setSelectedSource(source.id)}><span className={`fs-state-mark fs-state-mark--${source.status}`}/><span><strong>{source.name}</strong><small>{source.sub}</small></span><SignalStatus state={source.status}/></button>)}</div><div className="ds-evidence-selection"><span>SELECTED</span><strong>{selectedSource === 'relay' ? 'Relay R-03' : selectedSource === 'site' ? 'Site A-12' : 'Hydro B-04'}</strong></div><div className="ds-evidence-rule"><AlertTriangle size={17}/><span>No UI state alone proves equipment failure. This specimen never labels inference as a measurement.</span></div></article></div>
        </section>

        <section className="ds-section" id="visualization">
          <SectionHeading eyebrow="DATA VISUALISATION" title="Trends you can interrogate." description="A common time axis, explicit units, clear event markers and restrained signal colors carry the explanation without decorative noise."/>
          <article className="ds-panel ds-visual-card"><div className="ds-visual-header"><div><div className="ds-panel-top"><span>LINK / SOURCE SIGNAL</span></div><h3>{chartMode === 'health' ? 'Modeled link-health index' : 'Time since last observation'} <span>/ {chartMode === 'health' ? '%' : 'minutes'}</span></h3><p>Synthetic data · Source R-03 · 12:00–12:30</p></div><SignalSegmented label="Chart measure" value={chartMode} onChange={setChartMode} options={[{ value: 'health', label: 'Link health', icon: <Activity size={14}/> }, { value: 'age', label: 'Data age', icon: <Clock3 size={14}/> }]}/></div><div className="ds-chart-holder"><Waveform mode={chartMode} state={state}/></div><div className="ds-chart-legend"><span><i className="ds-chart-line" style={{ backgroundColor: state === 'live' ? '#55d8c4' : state === 'offline' || state === 'unknown' ? '#f17c79' : '#f0b65b' }}/> Selected source</span><span><i className="ds-chart-threshold"/> {chartMode === 'health' ? 'Review threshold / illustrative' : 'Stale threshold / 2 min'}</span><SignalStatus state={state}/></div></article>
        </section>

        <section className="ds-section ds-section-final" id="interaction">
          <SectionHeading eyebrow="INTERACTION CONTRACTS" title="Motion with a reason." description="Feedback is quick, low-amplitude and optional. Controls remain meaningful for keyboard and reduced-motion users."/>
          <div className="ds-contract-grid"><article className="ds-panel ds-contract-card"><span className="ds-contract-icon"><MousePointer2 size={21}/></span><strong>Action acknowledgment</strong><p>140 ms feedback for hover and state changes, with persistent text confirmation after a local action.</p><code>--fs-duration-fast</code></article><article className="ds-panel ds-contract-card"><span className="ds-contract-icon"><Waves size={21}/></span><strong>Context transition</strong><p>220 ms easing to connect selection changes without moving the operator's focal point.</p><code>--fs-duration-normal</code></article><article className="ds-panel ds-contract-card"><span className="ds-contract-icon"><CheckCircle2 size={21}/></span><strong>Accessible by default</strong><p>Semantic buttons, pressed states, visible focus rings and reduced-motion handling.</p><code>:focus-visible / aria-pressed</code></article></div>
          <div className="ds-end-card"><div><span className="ds-overline"><Sparkles size={15}/> FROM DESIGN DECISIONS TO PRODUCT</span><h3>Built into FIELD SIGNAL.</h3><p>The operations workspace and this explorer load the same tokens and component primitives. Product-specific patterns stay close to the simulated evidence model.</p></div><a className="ds-end-link" href={import.meta.env.BASE_URL}><Map size={18}/> Open operations workspace <ArrowUpRight size={17}/></a></div>
        </section>
      </main>
    </div>
    <div className="ds-toast" role="status" aria-live="polite" data-visible={Boolean(copyMessage)}>{copyMessage ? <><Check size={15}/>{copyMessage}</> : ''}</div>
    <footer className="ds-footer"><span>FIELD SIGNAL / SIGNAL SYSTEM · ORIGINAL DESIGN-ENGINEERING CONCEPT</span><span>SIMULATED EVIDENCE · NO LIVE INFRASTRUCTURE</span></footer>
  </div>;
}
