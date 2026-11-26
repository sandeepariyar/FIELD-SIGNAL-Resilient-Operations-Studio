import { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, BookOpen, CheckCircle2, CircleHelp, Clock3, Gauge, Info, Layers3, Map, Palette, RadioTower, ShieldCheck, SlidersHorizontal, Snowflake } from 'lucide-react';
import Inspector from './components/Inspector';
import MapScene from './components/MapScene';
import SignalExplorer from './components/SignalExplorer';
import { SignalSegmented } from './design-system/components';
import { clampMinute, formatSimTime, getSnapshot, MAX_MINUTE, type MapLens, type SourceId } from './domain/simulation';

type NavItem = 'situation' | 'incidents' | 'sources' | 'replay';

const navigation: { id: NavItem; label: string; icon: typeof Map }[] = [
  { id: 'situation', label: 'Situation', icon: Map },
  { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
  { id: 'sources', label: 'Sources', icon: Layers3 },
  { id: 'replay', label: 'Replay', icon: Activity },
];

export default function App() {
  const base = import.meta.env.BASE_URL;
  const [time, setTime] = useState(MAX_MINUTE);
  const [selected, setSelected] = useState<SourceId>('R-03');
  const [lens, setLens] = useState<MapLens>('situation');
  const [activeNav, setActiveNav] = useState<NavItem>('situation');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [isolated, setIsolated] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const snapshot = useMemo(() => getSnapshot(time), [time]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTime((minute) => clampMinute(minute + speed * 0.1));
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing, speed]);

  useEffect(() => {
    if (time >= MAX_MINUTE && playing) setPlaying(false);
  }, [time, playing]);

  const seek = (minute: number) => { setTime(clampMinute(minute)); setPlaying(false); };
  const replay = () => { setTime(23.75); setLens('replay'); setActiveNav('replay'); setPlaying(true); };
  const latest = () => { setTime(MAX_MINUTE); setPlaying(false); };

  const selectNavigation = (id: NavItem) => {
    setActiveNav(id);
    if (id === 'replay') { replay(); return; }
    if (id === 'sources') setLens('trust');
    else setLens('situation');
    if (id === 'incidents') setSelected('R-03');
  };

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setShowHelp(false); return; }
      if (event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(event.target.tagName)) return;
      if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault();
        if (time >= MAX_MINUTE) setTime(0);
        setPlaying((value) => !value);
      } else if (event.key === 'ArrowLeft') { event.preventDefault(); seek(time - 0.25); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); seek(time + 0.25); }
      else if (event.key === '1') setLens('situation');
      else if (event.key === '2') setLens('trust');
      else if (event.key === '3') setLens('replay');
      else if (event.key === '?' || event.key.toLowerCase() === 'h') setShowHelp(true);
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [time]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-group">
          <div className="brand-mark"><Snowflake size={24} strokeWidth={1.8} /></div>
          <div className="brand-name">FIELD SIGNAL <span className="brand-version">2.1</span></div>
          <div className="header-separator" />
          <div className="app-descriptor">RESILIENT OPERATIONS</div>
        </div>
        <div className="header-statuses">
          <span className="system-health"><CheckCircle2 size={16} /> PLATFORM ONLINE</span>
          {snapshot.incidentOpen && <span className="status-pill warning compact"><AlertTriangle size={14} /> {snapshot.degradedCount > 0 ? `${snapshot.degradedCount} SOURCE STALE` : '1 LINK INTERRUPTED'}</span>}
          {!snapshot.incidentOpen && <span className="status-pill success compact"><ShieldCheck size={14} /> ALL SOURCES LIVE</span>}
          <span className="simulation-badge">SIMULATION ONLY</span>
          <a className="header-info-link" href={`${base}info/index.html`} title="About the project"><Info size={15} /> ABOUT</a>
          <span className="user-label">Leena</span>
        </div>
      </header>

      <div className="app-workspace">
        <nav className="workspace-sidebar" aria-label="Workspace navigation">
          <div className="sidebar-primary">
            {navigation.map((nav) => {
              const Icon = nav.icon;
              return <button key={nav.id} className={`sidebar-item ${activeNav === nav.id ? 'active' : ''}`} aria-label={nav.label} title={nav.label} aria-current={activeNav === nav.id ? 'page' : undefined} onClick={() => selectNavigation(nav.id)}><Icon size={19} strokeWidth={1.7} /><span>{nav.label}</span></button>;
            })}
          </div>
          <div className="sidebar-secondary">
            <a className="sidebar-item muted" href={`${base}design-system/index.html`} aria-label="Design system" title="Explore the design system"><Palette size={19} strokeWidth={1.7} /><span>System</span></a>
            <button className="sidebar-item muted" onClick={() => setShowHelp(true)} title="Keyboard shortcuts"><CircleHelp size={19} strokeWidth={1.7} /><span>Help</span></button>
          </div>
        </nav>

        <main className="operation-main">
          <div className="workspace-toolbar">
            <div className="toolbar-context"><span className="eyebrow">OPERATIONAL AREA</span><strong>Northern Finland</strong><span className="toolbar-divider" /><span className="toolbar-subtitle">Winter storm / virtual infrastructure</span></div>
            <SignalSegmented className="lens-switch" label="Map data lens" value={lens} onChange={setLens} options={[{ value: 'situation', label: 'Situation', icon: <Map size={15} /> }, { value: 'trust', label: 'Data trust', icon: <Gauge size={15} /> }, { value: 'replay', label: 'Replay', icon: <Clock3 size={15} /> }]} />
          </div>
          <div className="map-region">
            <MapScene snapshot={snapshot} lens={lens} selected={selected} onSelect={setSelected} onReview={() => { setActiveNav('incidents'); setSelected('R-03'); }} />
          </div>
          <SignalExplorer snapshot={snapshot} time={time} onTimeChange={seek} playing={playing} onPlayToggle={() => { if (time >= MAX_MINUTE) setTime(0); setPlaying((value) => !value); }} onReplay={replay} onLatest={latest} isolated={isolated} onIsolatedChange={setIsolated} speed={speed} onSpeedChange={setSpeed} />
        </main>

        <Inspector snapshot={snapshot} selected={selected} onSelect={setSelected} isolated={isolated} onCompare={() => { setIsolated((value) => !value); setSelected('R-03'); }} reviewed={reviewed} onReviewedChange={setReviewed} />
      </div>

      <footer className="app-footer">
        <div className="footer-left"><span className="footer-state"><CheckCircle2 size={14} /> UI HEALTHY</span><span className="footer-divider" />Bundled OSM-based regional map <span className="footer-dot">•</span> Synthetic equipment telemetry <span className="footer-dot">•</span> Simulated inferences</div>
        <div className="footer-right"><SlidersHorizontal size={14} /> Replay {formatSimTime(time)} <span className="footer-divider" /><RadioTower size={14} /> 3 sources <span className="footer-divider" /><a href={`${base}design-system/index.html`} className="footer-design-link"><BookOpen size={14} /> DESIGN SYSTEM</a></div>
      </footer>

      {showHelp && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowHelp(false); }}>
          <section className="help-modal" role="dialog" aria-modal="true" aria-label="Field Signal keyboard shortcuts">
            <div className="help-modal-header"><div><span className="eyebrow">FIELD SIGNAL</span><h2>Quick controls</h2></div><button onClick={() => setShowHelp(false)} className="modal-close" aria-label="Close help">×</button></div>
            <div className="help-row"><span>Play or pause simulation replay</span><kbd>Space</kbd></div>
            <div className="help-row"><span>Move replay cursor ±15 seconds</span><div><kbd>←</kbd><kbd>→</kbd></div></div>
            <div className="help-row"><span>Switch map lenses</span><div><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd></div></div>
            <div className="help-row"><span>Open help</span><kbd>?</kbd></div>
            <div className="help-row"><span>Shared tokens and interactive components</span><a href={`${base}design-system/index.html`} className="help-system-link">Open design system</a></div>
            <p>All assets, incidents, telemetry and assessments are synthetic. The northern Finland basemap is a bundled, attributed OpenStreetMap-based regional extract. A coordinate-only fallback is provided if the map renderer cannot initialize.</p>
          </section>
        </div>
      )}
    </div>
  );
}
