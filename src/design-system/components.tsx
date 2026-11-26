import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Clock3, CircleHelp, WifiOff } from 'lucide-react';

export type SignalState = 'live' | 'delayed' | 'stale' | 'offline' | 'unknown';
export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';

type SignalButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: 'regular' | 'small';
  children: ReactNode;
};

export function SignalButton({ variant = 'secondary', size = 'regular', className = '', type = 'button', children, ...props }: SignalButtonProps) {
  return <button type={type} className={`fs-button fs-button--${variant} ${size === 'small' ? 'fs-button--small' : ''} ${className}`.trim()} {...props}>{children}</button>;
}

const stateLabels: Record<SignalState, string> = { live: 'LIVE', delayed: 'DELAYED', stale: 'STALE', offline: 'OFFLINE', unknown: 'UNKNOWN' };
const stateIcons = { live: CheckCircle2, delayed: Clock3, stale: AlertTriangle, offline: WifiOff, unknown: CircleHelp };

export function SignalStatus({ state, label, className = '' }: { state: SignalState; label?: string; className?: string }) {
  const Icon = stateIcons[state];
  return <span className={`fs-status fs-status--${state} ${className}`.trim()}><Icon size={13} aria-hidden="true" />{label ?? stateLabels[state]}</span>;
}

export interface SegmentOption<T extends string> { value: T; label: string; icon?: ReactNode }

export function SignalSegmented<T extends string>({ label, value, options, onChange, className = '' }: {
  label: string;
  value: T;
  options: readonly SegmentOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}) {
  return <div className={`fs-segment ${className}`.trim()} role="group" aria-label={label}>
    {options.map((option) => <button key={option.value} type="button" className={value === option.value ? 'selected' : ''} onClick={() => onChange(option.value)} aria-pressed={value === option.value}>{option.icon}{option.label}</button>)}
  </div>;
}
