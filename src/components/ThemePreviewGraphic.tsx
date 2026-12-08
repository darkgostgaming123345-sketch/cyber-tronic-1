import React from 'react';
import type { LedTheme } from '../types/cms';
import { SmartImage } from './SmartImage';

interface ThemePreviewGraphicProps {
  theme: LedTheme;
  className?: string;
}

export const ThemePreviewGraphic: React.FC<ThemePreviewGraphicProps> = ({
  theme,
  className = 'aspect-[16/10]',
}) => {
  if (theme.previewMode === 'image' && theme.previewImage) {
    return (
      <SmartImage
        src={theme.previewImage}
        alt={theme.title}
        className={`w-full ${className} object-cover rounded`}
      />
    );
  }

  if (theme.previewMode === 'radial') {
    return (
      <div className={`${className} rounded bg-[#111111] flex items-center justify-center p-3`}>
        <svg viewBox="0 0 140 90" className="w-36 h-24" aria-hidden="true">
          <circle cx="70" cy="45" r="34" fill="none" stroke="#B7F000" strokeWidth="3" strokeDasharray="3 6" />
          <circle cx="70" cy="45" r="24" fill="none" stroke="#F7F7F3" strokeWidth="2.5" strokeDasharray="3 5" />
          <circle cx="70" cy="45" r="14" fill="none" stroke="#B7F000" strokeWidth="2.5" strokeDasharray="2 4" />
          <circle cx="70" cy="45" r="3" fill="#F7F7F3" />
        </svg>
      </div>
    );
  }

  if (theme.previewMode === 'arc') {
    return (
      <div className={`${className} rounded bg-[#111111] flex items-center justify-center p-3`}>
        <svg viewBox="0 0 140 90" className="w-36 h-24" aria-hidden="true">
          <path d="M 32 68 A 42 42 0 1 1 108 68" fill="none" stroke="#B7F000" strokeWidth="3.5" strokeDasharray="3 6" strokeLinecap="round" />
          <path d="M 42 64 A 30 30 0 1 1 98 64" fill="none" stroke="#F7F7F3" strokeWidth="2.5" strokeDasharray="3 5" strokeLinecap="round" />
          <path d="M 52 60 A 19 19 0 1 1 88 60" fill="none" stroke="#B7F000" strokeWidth="2" strokeDasharray="2 4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (theme.previewMode === 'circular') {
    return (
      <div className={`${className} rounded bg-[#111111] flex items-center justify-center p-3`}>
        <svg viewBox="0 0 140 90" className="w-36 h-24" aria-hidden="true">
          <circle cx="70" cy="45" r="33" fill="none" stroke="#2C2C2C" strokeWidth="1.5" />
          <circle cx="70" cy="45" r="28" fill="none" stroke="#B7F000" strokeWidth="3" strokeDasharray="4 5" />
          <circle cx="70" cy="45" r="18" fill="none" stroke="#F7F7F3" strokeWidth="2" strokeDasharray="2 4" />
          <line x1="70" y1="12" x2="70" y2="78" stroke="#333333" strokeWidth="1" />
          <line x1="37" y1="45" x2="103" y2="45" stroke="#333333" strokeWidth="1" />
          <circle cx="70" cy="45" r="3.5" fill="#B7F000" />
        </svg>
      </div>
    );
  }

  // Default: Matrix pixel grid
  const pattern = [
    1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0,
    0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1,
    2, 0, 2, 2, 0, 2, 2, 0, 2, 2, 0, 2,
    0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1,
  ];
  return (
    <div className={`${className} rounded bg-[#111111] p-3 grid grid-cols-12 gap-1 items-center`}>
      {pattern.map((cell, idx) => (
        <span
          key={idx}
          className={`h-3 rounded-sm ${
            cell === 1
              ? 'bg-[#B7F000]'
              : cell === 2
              ? 'bg-[#F7F7F3]'
              : 'bg-[#222222]'
          }`}
        />
      ))}
    </div>
  );
};
