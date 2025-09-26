import Color from 'colorjs.io';
import chroma from 'chroma-js';
import { applyGrading, configureGrading, applyLUT, setLUT } from 'saltcat-color-palette';

// Default configuration
const defaultConfig = {
  minBrightness: 0,
  maxBrightness: 1,
  grading: {
    red: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 },
    green: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 },
    blue: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 },
    luminance: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 },
    a: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 },
    b: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 },
    blacks: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 },
    shadows: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 },
    midtones: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 },
    highlights: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 },
    whites: { blackPoint: 0, whitePoint: 1, lift: 0, gamma: 1, gain: 1 }
  },
  lut: null // For NodeJS
};

// Current config
let config = { ...defaultConfig };

// Detect environment
const isNode = typeof process !== 'undefined' && process.versions != null && process.versions.node != null;

// Load config in NodeJS
if (isNode) {
  try {
    const fs = require('fs');
    const path = require('path');
    const configPath = path.resolve('saltcat-color-tokens.mjs');
    if (fs.existsSync(configPath)) {
      // Use require for sync loading to avoid top-level await
      delete require.cache[require.resolve(configPath)];
      const userConfig = require(configPath);
      config = { ...defaultConfig, ...userConfig.default || userConfig };
    }
  } catch (e) {
    // Ignore errors - config file might not exist or be invalid
  }
}

// Tailwind color palettes (simplified, using chroma-js approximations)
const tailwindColors = {
  slate: chroma.scale(['#f8fafc', '#0f172a']).colors(10),
  gray: chroma.scale(['#f9fafb', '#111827']).colors(10),
  zinc: chroma.scale(['#fafafa', '#27272a']).colors(10),
  neutral: chroma.scale(['#fafafa', '#171717']).colors(10),
  stone: chroma.scale(['#fafaf9', '#1c1917']).colors(10),
  red: chroma.scale(['#fef2f2', '#7f1d1d']).colors(10),
  orange: chroma.scale(['#fff7ed', '#9a3412']).colors(10),
  amber: chroma.scale(['#fffbeb', '#92400e']).colors(10),
  yellow: chroma.scale(['#fefce8', '#a16207']).colors(10),
  lime: chroma.scale(['#f7fee7', '#365314']).colors(10),
  green: chroma.scale(['#f0fdf4', '#14532d']).colors(10),
  emerald: chroma.scale(['#ecfdf5', '#064e3b']).colors(10),
  teal: chroma.scale(['#f0fdfa', '#134e4a']).colors(10),
  cyan: chroma.scale(['#ecfeff', '#164e63']).colors(10),
  sky: chroma.scale(['#f0f9ff', '#0c4a6e']).colors(10),
  blue: chroma.scale(['#eff6ff', '#1e3a8a']).colors(10),
  indigo: chroma.scale(['#eef2ff', '#312e81']).colors(10),
  violet: chroma.scale(['#f5f3ff', '#581c87']).colors(10),
  purple: chroma.scale(['#faf5ff', '#581c87']).colors(10),
  fuchsia: chroma.scale(['#fdf4ff', '#86198f']).colors(10),
  pink: chroma.scale(['#fdf2f8', '#9d174d']).colors(10),
  rose: chroma.scale(['#fff1f2', '#9f1239']).colors(10),
  black: '#000000',
  white: '#ffffff'
};

// Shade mapping: 50, 100, 200, ..., 900
const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

function parseColorToken(token) {
  const parts = token.split('-');
  let hex;
  if (parts.length === 1) {
    const colorName = parts[0];
    if (colorName === 'black' || colorName === 'white') {
      hex = tailwindColors[colorName];
    } else {
      throw new Error('Invalid token format');
    }
  } else if (parts.length === 2) {
    const [colorName, shadeStr] = parts;
    const shade = parseInt(shadeStr);
    if (!shades.includes(shade)) throw new Error('Invalid shade');
    if (!tailwindColors[colorName]) throw new Error('Unknown color');
    const index = shades.indexOf(shade);
    hex = tailwindColors[colorName][index];
  } else {
    throw new Error('Invalid token format');
  }

  // Apply grading
  let color = new Color(hex);
  color = applyGrading(color);

  // Apply brightness clamp
  let oklab = color.oklab;
  oklab.l = Math.max(config.minBrightness, Math.min(config.maxBrightness, oklab.l));
  color = new Color('oklab', oklab);

  // Apply LUT if in NodeJS
  if (isNode && config.lut) {
    color = applyLUT(color);
  }

  const srgb = color.to('srgb');
  const r = Math.round(srgb.coords[0] * 255).toString(16).padStart(2, '0');
  const g = Math.round(srgb.coords[1] * 255).toString(16).padStart(2, '0');
  const b = Math.round(srgb.coords[2] * 255).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`.toLowerCase();
}







function getShades(colorName) {
  if (!tailwindColors[colorName]) throw new Error('Unknown color');
  const shadesObj = {};
  shades.forEach((shade, index) => {
    shadesObj[shade] = parseColorToken(`${colorName}-${shade}`);
  });
  return shadesObj;
}

function configure(newConfig) {
  if (newConfig.grading) {
    configureGrading(newConfig.grading);
    newConfig.grading = { ...config.grading, ...newConfig.grading };
  }
  if (newConfig.lut) {
    setLUT(newConfig.lut);
  }
  config = { ...config, ...newConfig };
}

function exportPalette(options = {}) {
  const { 
    format = 'unocss',
    colors = 'all',
    includeBlackWhite = true,
    flattenShades = false
  } = options;

  const colorNames = colors === 'all' 
    ? Object.keys(tailwindColors).filter(name => 
        includeBlackWhite || (name !== 'black' && name !== 'white')
      )
    : Array.isArray(colors) ? colors : [colors];

  const palette = {};

  colorNames.forEach(colorName => {
    if (colorName === 'black' || colorName === 'white') {
      if (includeBlackWhite) {
        const processedColor = parseColorToken(colorName);
        if (flattenShades) {
          palette[colorName] = processedColor;
        } else {
          palette[colorName] = processedColor;
        }
      }
      return;
    }

    if (!tailwindColors[colorName]) return;

    const colorShades = {};
    shades.forEach((shade, index) => {
      try {
        const token = `${colorName}-${shade}`;
        const processedColor = parseColorToken(token);
        colorShades[shade] = processedColor;
      } catch (e) {
        // Skip invalid combinations
      }
    });

    if (flattenShades) {
      // For flat format like { 'red-500': '#ef4444', 'blue-600': '#2563eb' }
      Object.entries(colorShades).forEach(([shade, hex]) => {
        palette[`${colorName}-${shade}`] = hex;
      });
    } else {
      // For nested format like { red: { 500: '#ef4444' }, blue: { 600: '#2563eb' } }
      palette[colorName] = colorShades;
    }
  });

  // Format-specific transformations
  switch (format) {
    case 'unocss':
    case 'tailwind':
      return {
        colors: palette
      };
    case 'css-vars':
      const cssVars = {};
      if (flattenShades) {
        Object.entries(palette).forEach(([key, value]) => {
          cssVars[`--color-${key}`] = value;
        });
      } else {
        Object.entries(palette).forEach(([colorName, shades]) => {
          if (typeof shades === 'string') {
            cssVars[`--color-${colorName}`] = shades;
          } else {
            Object.entries(shades).forEach(([shade, hex]) => {
              cssVars[`--color-${colorName}-${shade}`] = hex;
            });
          }
        });
      }
      return cssVars;
    case 'json':
    default:
      return palette;
  }
}

export { parseColorToken, getShades, configure, exportPalette, defaultConfig };
export { darken, lighten, shiftHueUp, shiftHueDown } from './operations/index.js';
export default { parseColorToken, getShades, configure, exportPalette };
