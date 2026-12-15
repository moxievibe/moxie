import React from 'react';

interface MarkProps {
  className?: string;
}

/** Sharp 4-point editorial magazine flare */
export const ZineSparkle: React.FC<MarkProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16 0L19.2 12.8L32 16L19.2 19.2L16 32L12.8 19.2L0 16L12.8 12.8L16 0Z" />
  </svg>
);

/** Crisp 8-point zine star cut-out */
export const ZineStarCut: React.FC<MarkProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 40 40" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20 0L23.8 12.5L34.1 5.9L27.5 16.2L40 20L27.5 23.8L34.1 34.1L23.8 27.5L20 40L16.2 27.5L5.9 34.1L12.5 23.8L0 20L12.5 16.2L5.9 5.9L16.2 12.5L20 0Z" />
  </svg>
);

/** Clean printmaker magazine registration mark */
export const ZineRegistration: React.FC<MarkProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="6" />
    <line x1="12" y1="1" x2="12" y2="23" />
    <line x1="1" y1="12" x2="23" y2="12" />
  </svg>
);

/** Clean diagonal zine lightning cut */
export const ZineBolt: React.FC<MarkProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M13.5 1L4 14h7l-1.5 9L20 10h-7l.5-9z" />
  </svg>
);
