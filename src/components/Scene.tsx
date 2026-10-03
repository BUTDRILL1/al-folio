'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { generatePositions } from '@/lib/particles';
import { PerformanceMonitor } from '@react-three/drei';

const vertexShader = `
uniform float uProgress;
uniform float uTime;
uniform float uDpr;

attribute vec3 pos0;
attribute vec3 pos1;
attribute vec3 pos2;
attribute vec3 pos3;
attribute vec3 pos4;
attribute float delay;

varying vec3 vColor;

vec3 getPos(float stage, vec3 p0, vec3 p1, vec3 p2, vec3 p3, vec3 p4) {
  if (stage < 1.0) return mix(p0, p1, stage);
  if (stage < 2.0) return mix(p1, p2, stage - 1.0);
  if (stage < 3.0) return mix(p2, p3, stage - 2.0);
  return mix(p3, p4, stage - 3.0);
}

void main() {
  // Apply per-particle delay
  float p = clamp(uProgress * 4.0 - delay, 0.0, 4.0);
  
  // Smoothstep for organic transition
  float stageFloor = floor(p);
  float stageFract = fract(p);
  float smoothStage = stageFloor + smoothstep(0.0, 1.0, stageFract);
  
  vec3 pos = getPos(smoothStage, pos0, pos1, pos2, pos3, pos4);
  
  // Add subtle float
  pos.y += sin(uTime * 0.5 + delay * 10.0) * 0.05;
  
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  
  // Dramatically increase point size and account for pixel ratio
  gl_PointSize = (50.0 / -mvPosition.z) * uDpr;
  
  // Base color - made brighter and whiter to pop against dark blue bg
  vColor = vec3(0.5, 0.75, 1.0); // Brighter accent blue
}
`;

const fragmentShader = `
varying vec3 vColor;

void main() {
  vec2 xy = gl_PointCoord.xy - vec2(0.5);
  float ll = length(xy);
  if(ll > 0.5) discard;
  
  // Soft circle with higher base opacity
  float alpha = (0.5 - ll) * 2.0;
  // Increase opacity multiplier from 0.6 to 1.0 to make it much brighter
  gl_FragColor = vec4(vColor, alpha);
}
`;

export default function Scene() {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const [hovered, setHovered] = useState(false);
  const [stage, setStage] = useState(0);
  const { viewport } = useThree();
  
  const isMobile = viewport.width < 768; // Or use window.innerWidth in useEffect
  const maxParticles = 20000;
  const renderCount = isMobile ? 6000 : 20000;

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const { pos0, pos1, pos2, pos3, pos4, delays } = generatePositions(maxParticles);
    
    geo.setAttribute('position', new THREE.BufferAttribute(pos0, 3));
    geo.setAttribute('pos0', new THREE.BufferAttribute(pos0, 3));
    geo.setAttribute('pos1', new THREE.BufferAttribute(pos1, 3));
    geo.setAttribute('pos2', new THREE.BufferAttribute(pos2, 3));
    geo.setAttribute('pos3', new THREE.BufferAttribute(pos3, 3));
    geo.setAttribute('pos4', new THREE.BufferAttribute(pos4, 3));
    geo.setAttribute('delay', new THREE.BufferAttribute(delays, 1));
    
    return geo;
  }, []);

  const uniforms = useMemo(() => ({
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uDpr: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 2) : 1 },
  }), []);

  useEffect(() => {
    if (pointsRef.current) {
      pointsRef.current.geometry.setDrawRange(0, renderCount);
    }
  }, [renderCount]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      // Read uProgress from global state or a dataset attribute to avoid React re-renders
      const progressAttr = document.documentElement.dataset.scrollProgress;
      if (progressAttr) {
        const p = parseFloat(progressAttr);
        materialRef.current.uniforms.uProgress.value = p;
        
        // Update local stage state for conditionally rendering interactive meshes (like neural net hit targets)
        // Only update if it crosses the threshold to avoid constant React re-renders
        const newStage = Math.round(p);
        if (newStage !== stage) {
          setStage(newStage);
        }
      }
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
  }, [hovered]);

  const scrollToProj = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      // Need to slightly offset because of sticky headers or layout
      const y = el.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <group>
      {/* Invisible hit targets for Neural Net stage (only when stage == 2) */}
      {stage === 2 && (
        <>
          <mesh position={[-2.5, 0, 0]} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)} onClick={() => scrollToProj('proj-BUTLER')}>
            <sphereGeometry args={[1.5]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0, 0]} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)} onClick={() => scrollToProj('proj-ConBot')}>
            <sphereGeometry args={[1.5]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh position={[2.5, 0, 0]} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)} onClick={() => scrollToProj('proj-CURA')}>
            <sphereGeometry args={[1.5]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </>
      )}

      <PerformanceMonitor onDecline={() => {
        if (pointsRef.current) {
          // Fallback to lower particle count on decline
          pointsRef.current.geometry.setDrawRange(0, 6000);
        }
      }}>
        <points ref={pointsRef} geometry={geometry}>
          <shaderMaterial
            ref={materialRef}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </PerformanceMonitor>
    </group>
  );
}
