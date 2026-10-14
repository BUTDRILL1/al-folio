'use client';

import React, { useEffect, useRef } from 'react';

export const FluidBanner = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current && typeof window !== 'undefined') {
      import('webgl-fluid').then((module) => {
        const WebGLFluid = module.default;
        WebGLFluid(canvasRef.current, {
          TRIGGER: 'hover',
          IMMEDIATE: true,
          AUTO: false,
          TRANSPARENT: true,
          BLOOM: true,
          COLORFUL: true,
          SPLAT_RADIUS: 0.25,
          SPLAT_FORCE: 6000,
          SPLAT_COUNT: 3,
          COLOR_UPDATE_SPEED: 10,
          DENSITY_DISSIPATION: 2.5,
          VELOCITY_DISSIPATION: 2,
          SUNRAYS: true,
        });
      });
    }
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl z-0 pointer-events-auto mix-blend-screen opacity-70">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-auto"
      />
    </div>
  );
};

export default FluidBanner;
