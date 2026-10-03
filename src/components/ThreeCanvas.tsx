'use client';

import { Canvas } from '@react-three/fiber';
import { Preload } from '@react-three/drei';
import { Suspense, useEffect, useState } from 'react';
import Scene from './Scene';
import { ErrorBoundary } from './ErrorBoundary';

export default function ThreeCanvas() {
  const [mounted, setMounted] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 w-full h-full pointer-events-none z-[-1] ${reduceMotion ? 'fallback-bg' : ''}`}
      aria-hidden="true"
    >
      {!reduceMotion && (
        <ErrorBoundary fallback={<div className="fixed inset-0 fallback-bg -z-10" />}>
          <Canvas
            camera={{ position: [0, 0, 5], fov: 75 }}
            dpr={[1, 2]}
            gl={{ antialias: false, powerPreference: 'high-performance' }}
            onCreated={(state) => {
              state.gl.getContext().canvas.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setReduceMotion(true); // Fallback on context loss
              });
            }}
          >
            <Suspense fallback={null}>
              <Scene />
              <Preload all />
            </Suspense>
          </Canvas>
        </ErrorBoundary>
      )}
    </div>
  );
}
