import { describe, it, expect } from 'vitest';
import { generatePositions } from '@/lib/particles';

describe('Particle Generator', () => {
  it('should generate correct counts with no NaNs', () => {
    const count = 100;
    const { pos0, pos1, pos2, pos3, pos4, delays } = generatePositions(count);
    
    expect(pos0.length).toBe(count * 3);
    expect(pos1.length).toBe(count * 3);
    expect(pos2.length).toBe(count * 3);
    expect(pos3.length).toBe(count * 3);
    expect(pos4.length).toBe(count * 3);
    expect(delays.length).toBe(count);

    const hasNaN = (arr: Float32Array) => arr.some(v => Number.isNaN(v));
    expect(hasNaN(pos0)).toBe(false);
    expect(hasNaN(pos1)).toBe(false);
    expect(hasNaN(pos2)).toBe(false);
    expect(hasNaN(pos3)).toBe(false);
    expect(hasNaN(pos4)).toBe(false);
    expect(hasNaN(delays)).toBe(false);
  });
});
