import { useState, type CSSProperties } from 'react';
import { resolveAssetUrl } from '../utils/assets';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function SafeImage({
  src,
  alt,
  className = '',
  style,
  fallbackLabel = 'Emition · Manchester',
  loading = 'lazy',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-[#0B1322] border border-[#1D4273]/70 text-[#B4B9C4] ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_50%_30%,rgba(255, 235, 51,0.22),transparent_65%)]"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          className="w-10 h-10 mb-3 text-[#FFEB33]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M35 12L21 34h11l-3 18 14-22H32l3-18z" />
        </svg>
        <span className="relative text-xs tracking-widest uppercase font-semibold text-white/85">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  const resolvedSrc = resolveAssetUrl(src);

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      style={style}
    />
  );
}
