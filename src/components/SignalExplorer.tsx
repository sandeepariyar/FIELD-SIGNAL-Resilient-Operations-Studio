import { useEffect, useRef, useState } from 'react';
import { Activity, Check, Clock3, Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  networkHealth, EVENTS, formatSimTime, INCIDENT_MINUTE, MAX_MINUTE, peerHealth, sourceAge,
  type SimulationSnapshot,
} from '../domain/simulation';

interface SignalExplorerProps {
  snapshot: SimulationSnapshot;
  time: number;
  onTimeChange: (time: number) => void;
  playing: boolean;
  onPlayToggle: () => void;
  onReplay: () => void;
  onLatest: () => void;
  isolated: boolean;
  onIsolatedChange: (value: boolean) => void;
  speed: number;
  onSpeedChange: (value: number) => void;
}

export default function SignalExplorer({ snapshot, time, onTimeChange, playing, onPlayToggle, onReplay, onLatest, isolated, onIsolatedChange, speed, onSpeedChange }: SignalExplorerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const displayedTime = hoverTime ?? time;

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const draw = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      if (width <= 0 || height < 95) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const left = 50; const right = width - 15;
      const x = (minute: number) => left + ((right - left) * minute) / MAX_MINUTE;
      // Both panels scale to the available evidence-strip height; the map gets
      // the majority of the workspace instead of reserving 237 px for a chart.
      const topStart = 30;
      const topEnd = Math.max(60, height * 0.5 - 5);
      const ageLabel = topEnd + 14;
      const ageStart = topEnd + 22;
      const ageEnd = height - 28;
      const eventY = height - 3;
      const timeLabelY = height - 14;
      const topY = (value: number) => topEnd - ((value - 60) / 40) * (topEnd - topStart);
      const bottomY = (value: number) => ageEnd - (value / 8) * (ageEnd - ageStart);
      const label = (value: string, xx: number, yy: number, color = '#8aaeb9', align: CanvasTextAlign = 'left', size = 11, weight = 500) => {
        ctx.fillStyle = color;
        ctx.font = `${weight} ${size}px Inter, ui-sans-serif, system-ui, sans-serif`;
        ctx.textAlign = align;
        ctx.fillText(value, xx, yy);
      };
      const trace = (fn: (minute: number) => number, y: (value: number) => number, color: string, thickness = 2, opacity = 1) => {
        ctx.beginPath();
        for (let minute = 0; minute <= MAX_MINUTE + 0.01; minute += 0.15) {
          const xx = x(Math.min(minute, MAX_MINUTE)); const yy = y(fn(Math.min(minute, MAX_MINUTE)));
          if (minute === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        ctx.save(); ctx.globalAlpha = opacity; ctx.strokeStyle = color; ctx.lineWidth = thickness; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
      };

      ctx.fillStyle = 'rgba(238,180,92,.035)';
      ctx.fillRect(x(INCIDENT_MINUTE), topStart, right - x(INCIDENT_MINUTE), ageEnd - topStart);
      label('SIMULATED LINK HEALTH INDEX  /  %', 4, 16, '#e2f1f3', 'left', 11, 750);
      label('DATA AGE  /  MIN', 4, ageLabel, '#e2f1f3', 'left', 11, 750);
      for (const value of [60, 80, 100]) {
        const yy = topY(value);
        ctx.strokeStyle = '#2a434b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, yy); ctx.lineTo(right, yy); ctx.stroke();
        label(String(value), left - 8, yy + 4, '#90abb4', 'right', 11);
      }
      for (const value of [0, 4, 8]) {
        const yy = bottomY(value);
        ctx.strokeStyle = '#2a434b'; ctx.beginPath(); ctx.moveTo(left, yy); ctx.lineTo(right, yy); ctx.stroke();
        label(String(value), left - 8, yy + 4, '#90abb4', 'right', 11);
      }
      for (const minute of [0, 10, 20, 24, 30]) {
        const xx = x(minute);
        ctx.strokeStyle = minute === 24 ? 'rgba(238,180,92,.52)' : 'rgba(139,176,186,.14)';
        ctx.setLineDash(minute === 24 ? [4, 5] : []); ctx.beginPath(); ctx.moveTo(xx, topStart); ctx.lineTo(xx, ageEnd); ctx.stroke(); ctx.setLineDash([]);
        label(formatSimTime(minute), xx, timeLabelY, minute === 24 ? '#f3bc64' : '#91aeb5', 'center', 10, minute === 24 ? 750 : 500);
      }
      const threshold = bottomY(2);
      ctx.strokeStyle = 'rgba(239,179,86,.55)'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(left, threshold); ctx.lineTo(right, threshold); ctx.stroke(); ctx.setLineDash([]);
      label('STALE > 2 MIN', right - 5, threshold - 5, '#ddb579', 'right', 10, 700);

      ctx.beginPath();
      for (let minute = 24; minute <= 30.01; minute += 0.15) {
        const xx = x(Math.min(minute, 30)); const yy = topY(peerHealth(Math.min(minute, 30)));
        if (minute === 24) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
      }
      for (let minute = 30; minute >= 24; minute -= 0.15) ctx.lineTo(x(minute), topY(networkHealth(minute)));
      ctx.closePath(); ctx.fillStyle = 'rgba(240,179,78,.11)'; ctx.fill();
      trace(peerHealth, topY, '#51d9c2', isolated ? 3.1 : 2.2);
      trace(networkHealth, topY, '#f3b657', isolated ? 1.2 : 2.8, isolated ? 0.25 : 1);
      trace((minute) => sourceAge('A-12', minute), bottomY, '#51d9c2', 1.6, 0.64);
      trace((minute) => sourceAge('B-04', minute), bottomY, '#83bdca', 1.6, 0.65);
      trace((minute) => sourceAge('R-03', minute), bottomY, '#f1b353', 2.5);

      const focus = displayedTime;
      const fx = x(focus);
      ctx.strokeStyle = 'rgba(219,247,240,.85)'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(fx, 25); ctx.lineTo(fx, ageEnd); ctx.stroke(); ctx.setLineDash([]);
      for (const [fn, y, color] of [
        [networkHealth, topY, '#f3b657'],
        [peerHealth, topY, '#51d9c2'],
        [(minute: number) => sourceAge('R-03', minute), bottomY, '#f3b657'],
      ] as const) {
        ctx.beginPath(); ctx.arc(fx, y(fn(focus)), 4, 0, Math.PI * 2);
        ctx.fillStyle = '#0c1e27'; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      }
      const tooltip = formatSimTime(focus, true);
      const tooltipWidth = 100; const tx = Math.max(left, Math.min(fx - tooltipWidth / 2, right - tooltipWidth));
      ctx.fillStyle = '#173c3e'; ctx.strokeStyle = '#49bcae'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(tx, 0, tooltipWidth, 25, 6); ctx.fill(); ctx.stroke();
      label(tooltip, tx + tooltipWidth / 2, 17, '#b3f4e5', 'center', 12, 800);
      ctx.strokeStyle = '#45616b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, eventY); ctx.lineTo(right, eventY); ctx.stroke();
      for (const event of EVENTS.filter((event) => event.minute <= MAX_MINUTE)) {
        const xx = x(event.minute);
        ctx.beginPath(); ctx.arc(xx, eventY, event.kind === 'warning' ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = event.kind === 'warning' ? '#f0b457' : event.kind === 'normal' ? '#52d6c1' : '#849ead'; ctx.fill();
      }
    };
    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(parent);
    return () => resize.disconnect();
  }, [time, hoverTime, isolated, displayedTime]);

  const minuteFromPointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const portion = Math.max(0, Math.min(1, (event.clientX - box.left - 50) / Math.max(1, box.width - 65)));
    return Math.round(portion * MAX_MINUTE * 4) / 4;
  };

  return (
    <section className="signal-explorer" aria-label="Synchronized incident signal explorer">
      <div className="signal-heading">
        <div className="signal-heading-title"><Activity size={18} className="accent-icon" /><strong>SIGNAL EXPLORER</strong><span className="divider-v" /><span>Incident evidence / INC-014</span></div>
        <div className="signal-actions">
          <button className={`control-chip ${isolated ? 'selected' : ''}`} onClick={() => onIsolatedChange(!isolated)} aria-pressed={isolated}>
            {isolated ? <Check size={14} /> : <SlidersHorizontal size={14} />} {isolated ? 'Peers isolated' : 'Isolate stale source'}
          </button>
          <button className="control-chip" onClick={onReplay} title="Jump to incident and play"><RotateCcw size={14} /> Replay</button>
          <button className={`control-chip ${time >= 29.99 ? 'selected' : ''}`} onClick={onLatest}><Clock3 size={14} /> Latest</button>
        </div>
      </div>
      <div className="signal-summary">
        <span title="Average modeled link health across all three sources"><i className="legend-line amber" />Network index <strong>{Math.round(snapshot.networkHealth)}%</strong></span>
        <span title="Average modeled link health of the two available peers"><i className="legend-line teal" />Available peers <strong>{Math.round(snapshot.peerHealth)}%</strong></span>
        <span className="signal-summary-warning">Relay R-03 age <strong>{sourceAge('R-03', time).toFixed(1)} min</strong></span>
      </div>
      <div className="signal-canvas-holder">
        <canvas ref={canvasRef} className="signal-canvas" aria-label="Simulated communication health index and source age from 12:00 to 12:30"
          onPointerMove={(event) => setHoverTime(minuteFromPointer(event))}
          onPointerLeave={() => setHoverTime(null)}
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); onTimeChange(minuteFromPointer(event)); }}
          onPointerUp={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }} />
      </div>
      <div className="signal-replay-bar">
        <button className="play-button" onClick={onPlayToggle}>{playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}{playing ? 'Pause' : 'Play'}</button>
        <span className="time-code">{formatSimTime(time, true)}</span>
        <input className="time-scrubber" aria-label="Incident replay time" type="range" min="0" max="30" step="0.25" value={time} onChange={(event) => onTimeChange(Number(event.target.value))}/>
        <span className="time-code end-code">12:30</span>
        <label className="speed-label" htmlFor="speed-select">Speed</label>
        <select id="speed-select" className="speed-select" value={speed} onChange={(event) => onSpeedChange(Number(event.target.value))}>
          <option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option>
        </select>
      </div>
    </section>
  );
}
