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
    
    // pos0: PC (recognizable procedural PC shape)
    // Monitor screen, frame, stand, and keyboard
    const rand0 = rng.next();
    let px, py, pz;
    if (rand0 < 0.5) {
      // Monitor Screen (Flat)
      px = (rng.next() - 0.5) * 3;
      py = (rng.next() - 0.5) * 2.2 + 0.5;
      pz = 0;
      // frame border thickness
      if (Math.abs(px) < 1.4 && Math.abs(py - 0.5) < 1.0) {
         pz = (rng.next() - 0.5) * 0.05; // Screen static
      } else {
         pz = -0.15; // frame back
      }
    } else if (rand0 < 0.7) {
      // Monitor Stand
      px = (rng.next() - 0.5) * 0.6;
      py = (rng.next() - 0.5) * 1.5 - 1.0;
      pz = -0.2 + (rng.next() * 0.4);
    } else {
      // Keyboard
      px = (rng.next() - 0.5) * 3.5;
      py = -1.5 - rng.next() * 0.5;
      pz = 1.0 + rng.next() * 1.5;
    }
    // Shift the whole PC right so text can be on the left
    pos0[i3] = px + 2.5; 
    pos0[i3 + 1] = py;
    pos0[i3 + 2] = pz;

    // pos1: Explode (Sphere burst, scattered)
    const radius = 2 + rng.next() * 15;
    const theta = rng.next() * Math.PI * 2;
    const phi = Math.acos((rng.next() * 2) - 1);
    pos1[i3] = radius * Math.sin(phi) * Math.cos(theta);
    pos1[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    pos1[i3 + 2] = radius * Math.cos(phi);

    // pos2: Neural Net (Organized Layers)
    const layer = Math.floor(rng.next() * 4); // 4 layers
    const layerX = (layer - 1.5) * 2.5;
    const layerY = (rng.next() - 0.5) * 6;
    const layerZ = (rng.next() - 0.5) * 1.5;
    pos2[i3] = layerX;
    pos2[i3 + 1] = layerY;
    pos2[i3 + 2] = layerZ;

    // pos3: Flow (Two distinct streams for Experience/Projects)
    const streamRand = rng.next();
    if (streamRand < 0.4) {
      // Experience stream (Far Left gutter)
      pos3[i3] = -4.0 + (rng.next() - 0.5) * 1.0;
      pos3[i3 + 1] = (rng.next() - 0.5) * 12;
      pos3[i3 + 2] = (rng.next() - 0.5) * 1.5;
    } else {
      // Projects stream (Far Right gutter)
      pos3[i3] = 4.0 + (rng.next() - 0.5) * 1.5;
      pos3[i3 + 1] = (rng.next() - 0.5) * 12;
      pos3[i3 + 2] = (rng.next() - 0.5) * 2.0;
    }

    // pos4: Split (Clusters for Skills / Contact)
    const cluster = Math.floor(rng.next() * 5);
    const cx = (cluster - 2) * 2.0;
    const cy = (rng.next() - 0.5) * 4;
    pos4[i3] = cx + (rng.next() - 0.5) * 1.2;
    pos4[i3 + 1] = cy + (rng.next() - 0.5) * 1.2;
    pos4[i3 + 2] = (rng.next() - 0.5) * 1.5;

    // delay
    delays[i] = rng.next();
  }

  return { pos0, pos1, pos2, pos3, pos4, delays };
}
