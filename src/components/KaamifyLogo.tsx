import React from 'react';

export const KAAMIFY_LOGO_URL =
  '/assets/aistudio/fiesta-image-asset_c7554e56a4935463cea9ef277c09f11d_eb96e5fc.png';

interface KaamifyLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const KaamifyLogo: React.FC<KaamifyLogoProps> = ({
  variant = 'dark',
  size = 'md',
}) => {
  if (size === 'lg') {
    return (
      <span className="inline-flex items-center gap-3.5 select-none">
        <span className="w-24 h-24 rounded-2xl bg-white border border-white/20 overflow-hidden shrink-0 flex items-center justify-center p-1.5 shadow-sm">
          <img
            src={KAAMIFY_LOGO_URL}
            alt="Kaamify — Every Service. One Platform."
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </span>
        <span className="flex flex-col leading-tight">
          <span
            className={`font-bold tracking-tight text-2xl whitespace-nowrap ${
              variant === 'light' ? 'text-white' : 'text-[#0E2440]'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Kaamify
          </span>
          <span
            className={`text-[10px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap ${
              variant === 'light' ? 'text-[#F2985A]' : 'text-[#0E76BD]'
            }`}
          >
            Every Service. One Platform.
          </span>
        </span>
      </span>
    );
  }

  const boxClass = size === 'sm' ? 'w-9 h-9 rounded-lg p-0.5' : 'w-11 h-11 rounded-xl p-0.5';
  const textClass = variant === 'light' ? 'text-white' : 'text-[#0E2440]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        className={`${boxClass} bg-white border ${
          variant === 'light' ? 'border-white/20 shadow-xs' : 'border-[#0E2440]/10'
        } overflow-hidden shrink-0 flex items-center justify-center`}
      >
        <img
          src={KAAMIFY_LOGO_URL}
          alt="Kaamify official logo"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
      </span>
      <span
        className={`font-bold tracking-tight ${
          size === 'sm' ? 'text-lg' : 'text-xl'
        } ${textClass}`}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Kaamify
      </span>
    </span>
  );
};
