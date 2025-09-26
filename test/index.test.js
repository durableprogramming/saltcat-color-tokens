import { describe, it, expect } from 'vitest';
import { parseColorToken, getShades, configure, defaultConfig } from '../src/index.js';

describe('parseColorToken', () => {
  it('should parse basic color tokens', () => {
    const result = parseColorToken('blue-500');
    expect(result).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('should parse black', () => {
    const result = parseColorToken('black');
    expect(result).toBe('#000000');
  });

  it('should parse white', () => {
    const result = parseColorToken('white');
    expect(result).toBe('#ffffff');
  });

  it('should throw on invalid token', () => {
    expect(() => parseColorToken('invalid')).toThrow();
  });

  it('should throw on unknown color', () => {
    expect(() => parseColorToken('unknown-500')).toThrow();
  });

  it('should throw on invalid shade', () => {
    expect(() => parseColorToken('blue-999')).toThrow();
  });

  it('should apply configuration', () => {
    const original = parseColorToken('gray-500');
    configure({ grading: { red: { lift: 0.1, gamma: 1, gain: 1 } } });
    const modified = parseColorToken('gray-500');
    expect(modified).not.toBe(original); // Should be different due to grading
    // Reset config
    configure(defaultConfig);
  });

  it('should clamp brightness', () => {
    configure({ minBrightness: 0.5 });
    const result = parseColorToken('black');
    // Black should be clamped to min brightness
    expect(result).not.toBe('#000000');
    configure(defaultConfig);
  });
});

describe('getShades', () => {
  it('should return all shades of a color', () => {
    const shades = getShades('blue');
    expect(shades).toHaveProperty('500');
    expect(shades[500]).toMatch(/^#[0-9a-f]{6}$/i);
    expect(Object.keys(shades)).toHaveLength(10);
  });

  it('should throw on unknown color', () => {
    expect(() => getShades('unknown')).toThrow();
  });
});

describe('configure', () => {
  it('should update config', () => {
    configure({ minBrightness: 0.1 });
    // Test that config is updated, perhaps by parsing and checking
  });
});