import React, { useEffect, useRef, useState } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: 'up' | 'left' | 'right' | 'none';
  distance?: number;
}

/**
 * Progressive scroll-triggered reveal with smooth cubic-bezier easing.
 * Uses transform + opacity only (GPU-composited).
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  direction = 'up',
  distance = 28,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const initialTransform =
    direction === 'up'
      ? `translate3d(0, ${distance}px, 0)`
      : direction === 'left'
      ? `translate3d(-${distance}px, 0, 0)`
      : direction === 'right'
      ? `translate3d(${distance}px, 0, 0)`
      : 'translate3d(0, 0, 0)';

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translate3d(0, 0, 0)' : initialTransform,
        transition: `opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, transform 0.85s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
};

interface KineticHeadlineProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  parallaxDirection?: 1 | -1 | 0;
}

/**
 * Unboxed editorial masked headline reveal + subtle scroll-driven horizontal glide.
 */
export const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  children,
  className = '',
  delayMs = 0,
  parallaxDirection = 1,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [shiftX, setShiftX] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    observer.observe(el);

    let rafId = 0;
    const handleScroll = () => {
      if (parallaxDirection === 0) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const progress = (vh - rect.top) / (vh + rect.height);
        const clamped = Math.max(-0.2, Math.min(1.2, progress));
        setShiftX((clamped - 0.5) * 28 * parallaxDirection);
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [parallaxDirection]);

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <div
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible
            ? `translate3d(${shiftX.toFixed(1)}px, 0, 0)`
            : 'translate3d(0, 105%, 0)',
          transition: `opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, transform 0.85s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </div>
    </div>
  );
};
