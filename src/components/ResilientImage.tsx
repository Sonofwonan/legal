import { useState } from 'react';
import { Scale } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({ src, alt, className = '', fallbackTitle }: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F4F7FB] text-[#0F172A] border border-[#DCE5F2] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Scale className="w-7 h-7 stroke-[1.5] text-[#1E50B5] mb-3" aria-hidden="true" />
        <p className="font-editorial text-lg font-medium text-[#0F172A] max-w-xs text-balance">
          {fallbackTitle || alt}
        </p>
        <p className="text-xs text-[#475569] mt-1">Harlow &amp; Vance LLP</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
