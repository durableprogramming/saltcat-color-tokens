import { describe, test, expect } from 'vitest';
import { darken, lighten, shiftHueUp, shiftHueDown } from './index.js';

describe('Color Operations', () => {
  describe('darken', () => {
    test('darkens gray-500 by one step to gray-600', () => {
      expect(darken('gray-500', 1)).toBe('gray-600');
    });

    test('darkens gray-500 by multiple steps', () => {
      expect(darken('gray-500', 2)).toBe('gray-700');
      expect(darken('gray-500', 4)).toBe('gray-900');
    });

    test('cannot darken beyond gray-900', () => {
      expect(darken('gray-900', 1)).toBe('gray-900');
      expect(darken('gray-800', 5)).toBe('gray-900');
    });

    test('darkens lightest shade correctly', () => {
      expect(darken('blue-50', 1)).toBe('blue-100');
      expect(darken('blue-50', 3)).toBe('blue-300');
    });

    test('handles black color token', () => {
      expect(darken('black', 1)).toBe('black');
      expect(darken('black', 5)).toBe('black');
    });

    test('handles white color token', () => {
      expect(darken('white', 1)).toBe('gray-50');
    });

    test('works with different color families', () => {
      expect(darken('red-400', 1)).toBe('red-500');
      expect(darken('blue-200', 2)).toBe('blue-400');
      expect(darken('green-600', 1)).toBe('green-700');
    });

    test('throws error for invalid steps', () => {
      expect(() => darken('gray-500', 0)).toThrow('Steps must be a positive integer');
      expect(() => darken('gray-500', -1)).toThrow('Steps must be a positive integer');
    });

    test('throws error for invalid token format', () => {
      expect(() => darken('invalid-token-format')).toThrow('Invalid color token format');
      expect(() => darken('gray')).toThrow('Invalid color token format');
    });

    test('throws error for invalid shade', () => {
      expect(() => darken('gray-150')).toThrow('Invalid shade');
    });

    test('throws error for unknown color family', () => {
      expect(() => darken('unknown-500')).toThrow('Unknown color family');
    });
  });

  describe('lighten', () => {
    test('lightens gray-500 by one step to gray-400', () => {
      expect(lighten('gray-500', 1)).toBe('gray-400');
    });

    test('lightens gray-500 by multiple steps', () => {
      expect(lighten('gray-500', 2)).toBe('gray-300');
      expect(lighten('gray-500', 5)).toBe('gray-50');
    });

    test('cannot lighten beyond gray-50', () => {
      expect(lighten('gray-50', 1)).toBe('gray-50');
      expect(lighten('gray-100', 5)).toBe('gray-50');
    });

    test('lightens darkest shade correctly', () => {
      expect(lighten('blue-900', 1)).toBe('blue-800');
      expect(lighten('blue-900', 3)).toBe('blue-600');
    });

    test('handles white color token', () => {
      expect(lighten('white', 1)).toBe('white');
      expect(lighten('white', 5)).toBe('white');
    });

    test('handles black color token', () => {
      expect(lighten('black', 1)).toBe('gray-900');
    });

    test('works with different color families', () => {
      expect(lighten('red-600', 1)).toBe('red-500');
      expect(lighten('blue-800', 2)).toBe('blue-600');
      expect(lighten('green-300', 1)).toBe('green-200');
    });

    test('throws error for invalid steps', () => {
      expect(() => lighten('gray-500', 0)).toThrow('Steps must be a positive integer');
      expect(() => lighten('gray-500', -1)).toThrow('Steps must be a positive integer');
    });

    test('throws error for invalid token format', () => {
      expect(() => lighten('invalid-token-format')).toThrow('Invalid color token format');
    });
  });

  describe('shiftHueUp', () => {
    test('shifts red to orange', () => {
      expect(shiftHueUp('red-500', 1)).toBe('orange-500');
    });

    test('shifts through multiple hue steps', () => {
      expect(shiftHueUp('red-500', 2)).toBe('amber-500');
      expect(shiftHueUp('red-500', 3)).toBe('yellow-500');
    });

    test('wraps around hue spectrum', () => {
      expect(shiftHueUp('rose-500', 1)).toBe('red-500');
      expect(shiftHueUp('rose-500', 2)).toBe('orange-500');
    });

    test('preserves shade values', () => {
      expect(shiftHueUp('blue-200', 1)).toBe('indigo-200');
      expect(shiftHueUp('green-800', 2)).toBe('teal-800');
    });

    test('handles black and white tokens', () => {
      expect(shiftHueUp('black', 1)).toBe('black');
      expect(shiftHueUp('white', 1)).toBe('white');
    });

    test('handles grayscale colors (no hue shift)', () => {
      expect(shiftHueUp('gray-500', 1)).toBe('gray-500');
      expect(shiftHueUp('slate-300', 1)).toBe('slate-300');
      expect(shiftHueUp('zinc-600', 1)).toBe('zinc-600');
      expect(shiftHueUp('neutral-400', 1)).toBe('neutral-400');
      expect(shiftHueUp('stone-700', 1)).toBe('stone-700');
    });

    test('full spectrum rotation', () => {
      const hueSequence = ['red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'];
      
      for (let i = 0; i < hueSequence.length; i++) {
        const currentHue = hueSequence[i];
        const nextHue = hueSequence[(i + 1) % hueSequence.length];
        expect(shiftHueUp(`${currentHue}-500`, 1)).toBe(`${nextHue}-500`);
      }
    });

    test('throws error for invalid steps', () => {
      expect(() => shiftHueUp('red-500', 0)).toThrow('Steps must be a positive integer');
      expect(() => shiftHueUp('red-500', -1)).toThrow('Steps must be a positive integer');
    });
  });

  describe('shiftHueDown', () => {
    test('shifts orange to red', () => {
      expect(shiftHueDown('orange-500', 1)).toBe('red-500');
    });

    test('shifts through multiple hue steps backwards', () => {
      expect(shiftHueDown('yellow-500', 2)).toBe('orange-500');
      expect(shiftHueDown('yellow-500', 3)).toBe('red-500');
    });

    test('wraps around hue spectrum backwards', () => {
      expect(shiftHueDown('red-500', 1)).toBe('rose-500');
      expect(shiftHueDown('red-500', 2)).toBe('pink-500');
    });

    test('preserves shade values', () => {
      expect(shiftHueDown('indigo-200', 1)).toBe('blue-200');
      expect(shiftHueDown('teal-800', 2)).toBe('green-800');
    });

    test('handles black and white tokens', () => {
      expect(shiftHueDown('black', 1)).toBe('black');
      expect(shiftHueDown('white', 1)).toBe('white');
    });

    test('handles grayscale colors (no hue shift)', () => {
      expect(shiftHueDown('gray-500', 1)).toBe('gray-500');
      expect(shiftHueDown('slate-300', 1)).toBe('slate-300');
      expect(shiftHueDown('zinc-600', 1)).toBe('zinc-600');
      expect(shiftHueDown('neutral-400', 1)).toBe('neutral-400');
      expect(shiftHueDown('stone-700', 1)).toBe('stone-700');
    });

    test('full spectrum rotation backwards', () => {
      const hueSequence = ['red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'];
      
      for (let i = 0; i < hueSequence.length; i++) {
        const currentHue = hueSequence[i];
        const prevHue = hueSequence[(i - 1 + hueSequence.length) % hueSequence.length];
        expect(shiftHueDown(`${currentHue}-500`, 1)).toBe(`${prevHue}-500`);
      }
    });

    test('throws error for invalid steps', () => {
      expect(() => shiftHueDown('red-500', 0)).toThrow('Steps must be a positive integer');
      expect(() => shiftHueDown('red-500', -1)).toThrow('Steps must be a positive integer');
    });
  });

  describe('Edge cases and error handling', () => {
    test('all methods handle invalid token formats consistently', () => {
      const invalidTokens = ['', 'invalid', 'color-', '-500', 'color-500-extra'];
      const methods = [darken, lighten, shiftHueUp, shiftHueDown];
      
      methods.forEach(method => {
        invalidTokens.forEach(token => {
          expect(() => method(token, 1)).toThrow();
        });
      });
    });

    test('all methods handle valid color families', () => {
      const validColors = ['slate', 'gray', 'zinc', 'neutral', 'stone', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'];
      const methods = [darken, lighten];
      
      methods.forEach(method => {
        validColors.forEach(color => {
          expect(() => method(`${color}-500`, 1)).not.toThrow();
        });
      });
    });

    test('hue shifting methods work with all hue-based colors', () => {
      const hueColors = ['red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'];
      const methods = [shiftHueUp, shiftHueDown];
      
      methods.forEach(method => {
        hueColors.forEach(color => {
          expect(() => method(`${color}-500`, 1)).not.toThrow();
        });
      });
    });
  });
});