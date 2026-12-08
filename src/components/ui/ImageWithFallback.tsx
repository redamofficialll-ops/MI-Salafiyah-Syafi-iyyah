import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  compact?: boolean;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  compact = false,
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    if (compact) {
      return (
        <div
          className={`flex items-center justify-center bg-gradient-to-br from-slate-100 to-sky-50 text-sky-700 p-1.5 text-center ${className}`}
          title={fallbackTitle || alt}
        >
          <BookOpen className="w-5 h-5 shrink-0" />
        </div>
      );
    }
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-sky-50 text-slate-600 p-6 text-center ${className}`}
      >
        <BookOpen className="w-8 h-8 text-sky-700 mb-2" />
        <span className="text-sm font-medium text-slate-700">
          {fallbackTitle || alt}
        </span>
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
};
