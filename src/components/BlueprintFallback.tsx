import React from 'react';
import { VexModelEntry } from '../types/vex';

interface BlueprintFallbackProps {
  model: VexModelEntry;
  compact?: boolean;
}

export const BlueprintFallback: React.FC<BlueprintFallbackProps> = ({ model, compact = false }) => {
  const renderSchematic = () => {
    switch (model.category) {
      case 'kinetic':
        return (
          <svg viewBox="0 0 160 100" className="w-28 h-20 text-slate-400 dark:text-slate-500" fill="none" aria-hidden="true">
            <rect x="20" y="72" width="120" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M36 72 L96 22 L104 28 L46 72" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="96" cy="28" r="10" stroke="#DC2626" strokeWidth="1.5" />
            <circle cx="54" cy="60" r="8" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="72" cy="44" r="4" fill="#DC2626" />
            <circle cx="118" cy="64" r="4" fill="currentColor" opacity="0.5" />
            <path d="M106 32 C126 36, 132 50, 120 62" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
          </svg>
        );
      case 'launchers':
        return (
          <svg viewBox="0 0 160 100" className="w-28 h-20 text-slate-400 dark:text-slate-500" fill="none" aria-hidden="true">
            <path d="M26 76 L62 76 L56 44 L36 44 Z" stroke="currentColor" strokeWidth="1.5" />
            <path d="M46 44 L112 24" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
            <path d="M78 16 Q104 26 96 52" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="46" cy="62" r="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M116 22 L134 16 M128 13 L135 16 L131 22" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );
      case 'battlebots':
        return (
          <svg viewBox="0 0 160 100" className="w-28 h-20 text-slate-400 dark:text-slate-500" fill="none" aria-hidden="true">
            <path d="M34 64 L54 44 L116 44 L130 64 Z" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="52" cy="68" r="9" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="108" cy="68" r="9" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="84" cy="36" r="14" stroke="#DC2626" strokeWidth="1.75" />
            <path d="M84 22 L84 50 M70 36 L98 36" stroke="#DC2626" strokeWidth="1.25" />
          </svg>
        );
      case 'space':
        return (
          <svg viewBox="0 0 160 100" className="w-28 h-20 text-slate-400 dark:text-slate-500" fill="none" aria-hidden="true">
            <rect x="46" y="34" width="66" height="24" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M62 34 L62 22 L76 22" stroke="#DC2626" strokeWidth="1.5" />
            <circle cx="78" cy="22" r="3" fill="#DC2626" />
            <circle cx="52" cy="68" r="8" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="80" cy="68" r="8" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="108" cy="68" r="8" stroke="currentColor" strokeWidth="1.5" />
            <path d="M112 42 L130 30 L138 36" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        );
      case 'build-blitz':
        return (
          <svg viewBox="0 0 160 100" className="w-28 h-20 text-slate-400 dark:text-slate-500" fill="none" aria-hidden="true">
            <rect x="44" y="48" width="72" height="24" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M60 48 L60 28 L96 28" stroke="#DC2626" strokeWidth="1.75" />
            <path d="M96 22 L112 28 L96 34" stroke="#DC2626" strokeWidth="1.5" />
            <circle cx="56" cy="60" r="4" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="80" cy="60" r="4" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="104" cy="60" r="4" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        );
      case 'creatures':
        return (
          <svg viewBox="0 0 160 100" className="w-28 h-20 text-slate-400 dark:text-slate-500" fill="none" aria-hidden="true">
            <ellipse cx="80" cy="46" rx="28" ry="12" stroke="currentColor" strokeWidth="1.5" />
            <path d="M60 52 L42 74 M72 56 L64 78 M88 56 L96 78 M100 52 L118 74" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="96" cy="42" r="3" fill="#DC2626" />
            <path d="M106 42 L124 32 L130 38" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        );
      case 'vehicles':
      default:
        return (
          <svg viewBox="0 0 160 100" className="w-28 h-20 text-slate-400 dark:text-slate-500" fill="none" aria-hidden="true">
            <path d="M32 62 L32 42 L86 42 L106 54 L126 54 L126 62 Z" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="52" cy="68" r="10" stroke="#DC2626" strokeWidth="1.5" />
            <circle cx="106" cy="68" r="10" stroke="currentColor" strokeWidth="1.5" />
            <rect x="64" y="47" width="18" height="10" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        );
    }
  };

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/90 overflow-hidden select-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(148, 163, 184, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.12) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {renderSchematic()}
      {!compact && (
        <span className="mt-1 font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
          {model.kitCode}
        </span>
      )}
    </div>
  );
};
