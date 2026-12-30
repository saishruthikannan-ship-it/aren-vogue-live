import { useState } from 'react';

interface StoreImageProps {
  src?: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function StoreImage({ src, alt, className = 'w-full h-full object-cover object-top', loading = 'lazy' }: StoreImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="w-full h-full flex items-center justify-center bg-[#DDD9CE] text-[#A78B73] p-4 text-center"
        role="img"
        aria-label={alt}
      >
        <span className="text-[11px] font-medium tracking-wide">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
