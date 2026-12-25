import React, { useEffect, useState } from 'react';
import { subscribeToApiActivity } from '../services/api';

/**
 * Global top progress bar.
 * Driven by the axios interceptors in services/api.js, so every request
 * (games, packages, orders, admin data, ...) shows activity automatically.
 */
export const GlobalLoadingBar = () => {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribeToApiActivity((count) => setActive(count));
    return unsubscribe;
  }, []);

  useEffect(() => {
    let timers = [];
    if (active > 0) {
      setVisible(true);
      setProgress(12);
      timers.push(setTimeout(() => setProgress(38), 120));
      timers.push(setTimeout(() => setProgress(64), 420));
      timers.push(setTimeout(() => setProgress(82), 900));
    } else if (visible) {
      setProgress(100);
      timers.push(
        setTimeout(() => {
          setVisible(false);
          setProgress(0);
        }, 320)
      );
    }
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  if (!visible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] h-[3px] pointer-events-none">
      <div
        className="h-full bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-pink-500 shadow-[0_0_10px_rgba(236,72,153,0.8)] transition-all duration-300 ease-out"
        style={{ width: `${progress}%`, opacity: progress === 100 ? 0 : 1 }}
      />
    </div>
  );
};

export const SkeletonBlock = ({ className = '' }) => (
  <div className={`animate-pulse rounded-xl bg-white/[0.06] border border-white/[0.04] ${className}`} />
);

/** Square game cards used on Home / Games / related grids. */
export const GameGridSkeleton = ({ count = 12 }) => (
  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3.5 lg:gap-4.5">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="w-full">
        <SkeletonBlock className="aspect-square rounded-2xl sm:rounded-3xl" />
        <div className="h-3 w-3/4 mx-auto mt-3 rounded-full bg-white/[0.06] animate-pulse" />
      </div>
    ))}
  </div>
);

const SkeletonLine = ({ w = 'w-full', h = 'h-3' }) => (
  <div className={`${h} ${w} rounded-full bg-white/[0.06] animate-pulse`} />
);

/** Full page placeholder for lazy route transitions. */
export const PageSkeleton = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
    <div className="flex items-center gap-3">
      <SkeletonBlock className="w-9 h-9 rounded-xl" />
      <div className="space-y-2 flex-1">
        <SkeletonLine w="w-56" h="h-5" />
        <SkeletonLine w="w-80" />
      </div>
    </div>
    <SkeletonBlock className="w-full h-14 rounded-2xl" />
    <GameGridSkeleton count={12} />
  </div>
);

/** Game details page placeholder. */
export const GameDetailsSkeleton = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
    <SkeletonBlock className="w-full h-[220px] sm:h-[320px] rounded-3xl" />
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 xl:col-span-8 space-y-4">
        <SkeletonLine w="w-48" h="h-4" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-24" />
          ))}
        </div>
      </div>
      <div className="lg:col-span-5 xl:col-span-4">
        <SkeletonBlock className="h-[320px] rounded-2xl" />
      </div>
    </div>
  </div>
);
