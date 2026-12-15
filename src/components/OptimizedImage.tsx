import { useEffect, useState, type ReactNode } from 'react';
import {
  buildCloudflareImageUrl,
  buildCloudflareSrcSet,
  type CloudflareImageFit,
} from '../utils/imageOptimization';
import { toSafeDisplayImageUrl } from '../utils/securityValidation';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  widths?: number[];
  sizes?: string;
  quality?: number;
  fit?: CloudflareImageFit;
  className?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  draggable?: boolean;
  fallback?: ReactNode;
  onFinalError?: () => void;
}

export function OptimizedImage({
  src,
  alt,
  width = 960,
  height,
  widths,
  sizes,
  quality = 82,
  fit = 'scale-down',
  className = '',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  draggable,
  fallback = null,
  onFinalError,
}: OptimizedImageProps) {
  const safeOriginSrc = toSafeDisplayImageUrl(src);
  const [fellBackToOrigin, setFellBackToOrigin] = useState(false);
  const [failedCompletely, setFailedCompletely] = useState(false);

  useEffect(() => {
    setFellBackToOrigin(false);
    setFailedCompletely(false);
  }, [safeOriginSrc]);

  if (!safeOriginSrc || failedCompletely) {
    return <>{fallback}</>;
  }

  const transformedUrl = buildCloudflareImageUrl(safeOriginSrc, {
    width,
    quality,
    fit,
    format: 'auto',
  });
  const usingCloudflareTransform = !fellBackToOrigin && transformedUrl !== safeOriginSrc;

  const activeSrc = usingCloudflareTransform ? transformedUrl : safeOriginSrc;
  const activeSrcSet =
    usingCloudflareTransform && widths && widths.length > 0
      ? buildCloudflareSrcSet(safeOriginSrc, widths, { quality, fit, format: 'auto' })
      : undefined;

  const handleError = () => {
    if (usingCloudflareTransform) {
      setFellBackToOrigin(true);
      return;
    }
    setFailedCompletely(true);
    onFinalError?.();
  };

  return (
    <img
      src={activeSrc}
      srcSet={activeSrcSet}
      sizes={activeSrcSet ? sizes : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
}
