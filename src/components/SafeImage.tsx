import React, { useState } from 'react';
import { Briefcase } from 'lucide-react';
import { Professional } from '../types/marketplace';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 text-[#0E2440]/70 dark:text-slate-300 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Briefcase className="w-7 h-7 mb-2 text-[#0E76BD] dark:text-[#5BA8DF]" aria-hidden="true" />
        {fallbackLabel && (
          <span className="text-xs font-medium text-[#202B38]/80 dark:text-slate-300 max-w-[18ch]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading={loading}
    />
  );
};

interface ProAvatarProps {
  pro: Pick<Professional, 'name' | 'initials' | 'avatarAccent' | 'photo' | 'photoAlt' | 'serviceName'>;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ProAvatar: React.FC<ProAvatarProps> = ({
  pro,
  className = '',
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (pro.photo && !imgFailed) {
    return (
      <img
        src={pro.photo}
        alt={pro.photoAlt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`object-cover object-top ${className}`}
        loading="eager"
      />
    );
  }

  const textSize =
    size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-base' : 'text-2xl';

  return (
    <div
      className={`flex flex-col items-center justify-center select-none ${className}`}
      style={{
        background: `linear-gradient(145deg, ${pro.avatarAccent} 0%, #0E2440 100%)`,
      }}
      role="img"
      aria-label={pro.photoAlt}
    >
      <span
        className={`font-bold tracking-tight text-white ${textSize}`}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {pro.initials}
      </span>
      {size !== 'sm' && (
        <span className="mt-1.5 text-[11px] font-medium text-white/75 tracking-wide px-3 text-center truncate max-w-full">
          {pro.serviceName}
        </span>
      )}
    </div>
  );
};
