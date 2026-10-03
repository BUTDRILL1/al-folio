// Procedural pseudo-random generator with fixed seed
class Random {
  seed: number;
  constructor(seed = 12345) {
    this.seed = seed;
  }
  next() {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
}

export function generatePositions(count: number) {
  const rng = new Random(12345);
  const pos0 = new Float32Array(count * 3); // PC
  const pos1 = new Float32Array(count * 3); // Explode
  const pos2 = new Float32Array(count * 3); // Neural Net
  const pos3 = new Float32Array(count * 3); // Flow
  const pos4 = new Float32Array(count * 3); // Split
  const delays = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    
    // pos0: PC (A simple wireframe cube or grid)
    const pcX = (rng.next() - 0.5) * 4;
    const pcY = (rng.next() - 0.5) * 4;
    const pcZ = (rng.next() - 0.5) * 4;
    pos0[i3] = pcX;
    pos0[i3 + 1] = pcY;
    pos0[i3 + 2] = pcZ;

    // pos1: Explode (Sphere burst)
    const radius = 5 + rng.next() * 5;
    const theta = rng.next() * Math.PI * 2;
    const phi = Math.acos((rng.next() * 2) - 1);
    pos1[i3] = radius * Math.sin(phi) * Math.cos(theta);
    pos1[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    pos1[i3 + 2] = radius * Math.cos(phi);

    // pos2: Neural Net (Layers)
    const layer = Math.floor(rng.next() * 3);
    const layerX = (layer - 1) * 3;
    const layerY = (rng.next() - 0.5) * 6;
    const layerZ = (rng.next() - 0.5) * 2;
    pos2[i3] = layerX;
    pos2[i3 + 1] = layerY;
    pos2[i3 + 2] = layerZ;

    // pos3: Flow (Two streams)
    const stream = rng.next() > 0.5 ? 1 : -1;
    pos3[i3] = stream * 2 + (rng.next() - 0.5);
    pos3[i3 + 1] = (rng.next() - 0.5) * 10;
    pos3[i3 + 2] = (rng.next() - 0.5) * 2;

    // pos4: Split (Three clusters)
    const cluster = Math.floor(rng.next() * 3);
    const cx = (cluster - 1) * 4;
    const cy = (rng.next() - 0.5) * 4;
    pos4[i3] = cx + (rng.next() - 0.5);
    pos4[i3 + 1] = cy + (rng.next() - 0.5);
    pos4[i3 + 2] = (rng.next() - 0.5) * 2;

    // delay
    delays[i] = rng.next();
  }

  return { pos0, pos1, pos2, pos3, pos4, delays };
}
