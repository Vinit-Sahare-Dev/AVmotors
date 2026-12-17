import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', showTagline = false }) => {
  const isLight = variant === 'light';
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <svg
        width="40"
        height="40"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="14"
          fill={isLight ? '#FFFFFF' : '#101820'}
        />
        <path
          d="M12.5 45.5L24.2 17.5H29.8L34.4 29H30L27 21.3L18.8 45.5H12.5Z"
          fill={isLight ? '#101820' : '#FFFFFF'}
        />
        <path
          d="M29.4 17.5H35.4L41.8 36L48.3 17.5H54L44.1 45.5H39.4L29.4 17.5Z"
          fill="#D8A84E"
        />
        <path d="M14 50H50" stroke="#D8A84E" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <div className="leading-none">
        <div
          className={`font-display text-lg font-bold tracking-[0.12em] ${
            isLight ? 'text-white' : 'text-brand-charcoal'
          }`}
        >
          AV <span className="text-brand-gold">MOTORS</span>
        </div>
        {showTagline && (
          <div
            className={`mt-1 text-[10px] font-medium uppercase tracking-[0.18em] ${
              isLight ? 'text-white/70' : 'text-brand-muted'
            }`}
          >
            Find Your Next Drive
          </div>
        )}
      </div>
    </div>
  );
};
