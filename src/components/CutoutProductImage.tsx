import React, { useEffect, useState } from 'react';
import { generateGarmentCutout, getCachedCutout } from '../utils/garmentCutout';

interface CutoutProductImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export const CutoutProductImage: React.FC<CutoutProductImageProps> = ({
  src,
  alt,
  className = '',
  loading = 'lazy',
}) => {
  const [cutoutSrc, setCutoutSrc] = useState<string | null>(() => getCachedCutout(src));

  useEffect(() => {
    let active = true;
    const immediate = getCachedCutout(src);
    if (immediate) {
      setCutoutSrc(immediate);
      return;
    }

    setCutoutSrc(null);
    generateGarmentCutout(src).then((processed) => {
      if (active) {
        setCutoutSrc(processed);
      }
    });

    return () => {
      active = false;
    };
  }, [src]);

  // While the ~25ms canvas cutout runs on first paint, keep invisible so zero rectangular backdrop ever flashes
  const ready = Boolean(cutoutSrc);

  return (
    <img
      src={cutoutSrc || src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={loading}
      className={`max-h-full max-w-full w-auto h-auto object-contain select-none transition-opacity duration-300 ${
        ready ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
};
