import { describe, it, expect } from 'vitest';
import { exportPalette, configure } from '../src/index.js';

describe('exportPalette', () => {
  it('should export all colors in UnoCSS format by default', () => {
    const result = exportPalette();
    
    expect(result).toHaveProperty('colors');
    expect(result.colors).toHaveProperty('red');
    expect(result.colors.red).toHaveProperty('500');
    expect(result.colors).toHaveProperty('black');
    expect(result.colors).toHaveProperty('white');
    expect(typeof result.colors.red[500]).toBe('string');
    expect(result.colors.red[500]).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('should export specific colors only', () => {
    const result = exportPalette({ colors: ['red', 'blue'] });
    
    expect(result.colors).toHaveProperty('red');
    expect(result.colors).toHaveProperty('blue');
    expect(result.colors).not.toHaveProperty('green');
    expect(result.colors).not.toHaveProperty('black');
  });

  it('should exclude black and white when requested', () => {
    const result = exportPalette({ includeBlackWhite: false });
    
    expect(result.colors).not.toHaveProperty('black');
    expect(result.colors).not.toHaveProperty('white');
    expect(result.colors).toHaveProperty('red');
  });

  it('should export in flattened format', () => {
    const result = exportPalette({ 
      colors: ['red'], 
      flattenShades: true,
      includeBlackWhite: false 
    });
    
    expect(result.colors).toHaveProperty('red-500');
    expect(result.colors).toHaveProperty('red-600');
    expect(result.colors).not.toHaveProperty('red');
  });

  it('should export in CSS variables format', () => {
    const result = exportPalette({ 
      format: 'css-vars',
      colors: ['red'],
      includeBlackWhite: false
    });
    
    expect(result).toHaveProperty('--color-red-500');
    expect(result).toHaveProperty('--color-red-600');
    expect(result).not.toHaveProperty('colors');
    expect(typeof result['--color-red-500']).toBe('string');
  });

  it('should export in CSS variables format with flattened shades', () => {
    const result = exportPalette({ 
      format: 'css-vars',
      colors: ['red'],
      flattenShades: true,
      includeBlackWhite: false
    });
    
    expect(result).toHaveProperty('--color-red-500');
    expect(result).toHaveProperty('--color-red-600');
    expect(typeof result['--color-red-500']).toBe('string');
  });

  it('should export in JSON format', () => {
    const result = exportPalette({ 
      format: 'json',
      colors: ['red'],
      includeBlackWhite: false
    });
    
    expect(result).toHaveProperty('red');
    expect(result.red).toHaveProperty('500');
    expect(result).not.toHaveProperty('colors');
  });

  it('should handle single color string', () => {
    const result = exportPalette({ colors: 'red' });
    
    expect(result.colors).toHaveProperty('red');
    expect(result.colors).not.toHaveProperty('blue');
    expect(result.colors).not.toHaveProperty('black');
  });

  it('should handle black and white colors with flattened format', () => {
    const result = exportPalette({ 
      colors: ['black', 'white'],
      flattenShades: true
    });
    
    expect(result.colors).toHaveProperty('black');
    expect(result.colors).toHaveProperty('white');
    expect(typeof result.colors.black).toBe('string');
    expect(typeof result.colors.white).toBe('string');
  });

  it('should apply grading configuration to exported colors', () => {
    // Configure with some grading
    configure({
      grading: {
        red: { lift: 0.1, gamma: 1.2, gain: 1.1 }
      }
    });

    const result = exportPalette({ colors: ['red'], includeBlackWhite: false });
    
    expect(result.colors.red).toHaveProperty('500');
    expect(typeof result.colors.red[500]).toBe('string');
    expect(result.colors.red[500]).toMatch(/^#[0-9a-f]{6}$/);

    // Reset config
    configure({
      grading: {
        red: { lift: 0, gamma: 1, gain: 1 }
      }
    });
  });
});