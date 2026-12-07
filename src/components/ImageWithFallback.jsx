import { useState } from 'react';
import { Pill } from 'lucide-react';

export const ImageWithFallback = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-tint text-navy p-4 text-center"
        role="img"
        aria-label={alt}
      >
        <Pill className="w-8 h-8 text-primary mb-2" strokeWidth={1.75} />
        <span className="text-xs font-medium text-navy line-clamp-2">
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
