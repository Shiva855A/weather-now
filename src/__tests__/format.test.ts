import { describe, it, expect } from 'vitest';
import { cToF, formatTemp, kmhToMph } from '../utils/format';

describe('format utils', () => {
  it('C to F', () => { expect(Math.round(cToF(0))).toBe(32); });
  it('format temp metric', () => { expect(formatTemp(21.2, 'metric')).toBe('21°C'); });
  it('km/h to mph', () => { expect(Math.round(kmhToMph(100))).toBe(62); });
});
