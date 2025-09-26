import { parseColorToken } from '../index.js';

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

const COLOR_FAMILIES = [
  'slate', 'gray', 'zinc', 'neutral', 'stone', 'red', 'orange', 'amber', 'yellow',
  'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo',
  'violet', 'purple', 'fuchsia', 'pink', 'rose'
];

const HUE_SEQUENCE = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal',
  'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose'
];

function parseToken(token) {
  if (token === 'black' || token === 'white') {
    return { colorName: token, shade: null };
  }
  
  const parts = token.split('-');
  if (parts.length !== 2) {
    throw new Error(`Invalid color token format: ${token}`);
  }
  
  const [colorName, shadeStr] = parts;
  const shade = parseInt(shadeStr);
  
  if (!SHADES.includes(shade)) {
    throw new Error(`Invalid shade: ${shade}. Must be one of: ${SHADES.join(', ')}`);
  }
  
  if (!COLOR_FAMILIES.includes(colorName)) {
    throw new Error(`Unknown color family: ${colorName}`);
  }
  
  return { colorName, shade };
}

function darken(token, steps = 1) {
  if (steps <= 0) {
    throw new Error('Steps must be a positive integer');
  }
  
  const { colorName, shade } = parseToken(token);
  
  if (colorName === 'black') {
    return 'black';
  }
  
  if (colorName === 'white') {
    return steps >= 1 ? 'gray-50' : 'white';
  }
  
  const currentIndex = SHADES.indexOf(shade);
  const newIndex = Math.min(SHADES.length - 1, currentIndex + steps);
  const newShade = SHADES[newIndex];
  
  return `${colorName}-${newShade}`;
}

function lighten(token, steps = 1) {
  if (steps <= 0) {
    throw new Error('Steps must be a positive integer');
  }
  
  const { colorName, shade } = parseToken(token);
  
  if (colorName === 'white') {
    return 'white';
  }
  
  if (colorName === 'black') {
    return steps >= 1 ? 'gray-900' : 'black';
  }
  
  const currentIndex = SHADES.indexOf(shade);
  const newIndex = Math.max(0, currentIndex - steps);
  const newShade = SHADES[newIndex];
  
  return `${colorName}-${newShade}`;
}

function shiftHueUp(token, steps = 1) {
  if (steps <= 0) {
    throw new Error('Steps must be a positive integer');
  }
  
  const { colorName, shade } = parseToken(token);
  
  if (colorName === 'black' || colorName === 'white') {
    return token;
  }
  
  if (!HUE_SEQUENCE.includes(colorName)) {
    if (['slate', 'gray', 'zinc', 'neutral', 'stone'].includes(colorName)) {
      return token;
    }
    throw new Error(`Color ${colorName} not supported for hue shifting`);
  }
  
  const currentIndex = HUE_SEQUENCE.indexOf(colorName);
  const newIndex = (currentIndex + steps) % HUE_SEQUENCE.length;
  const newColorName = HUE_SEQUENCE[newIndex];
  
  return `${newColorName}-${shade}`;
}

function shiftHueDown(token, steps = 1) {
  if (steps <= 0) {
    throw new Error('Steps must be a positive integer');
  }
  
  const { colorName, shade } = parseToken(token);
  
  if (colorName === 'black' || colorName === 'white') {
    return token;
  }
  
  if (!HUE_SEQUENCE.includes(colorName)) {
    if (['slate', 'gray', 'zinc', 'neutral', 'stone'].includes(colorName)) {
      return token;
    }
    throw new Error(`Color ${colorName} not supported for hue shifting`);
  }
  
  const currentIndex = HUE_SEQUENCE.indexOf(colorName);
  const newIndex = (currentIndex - steps + HUE_SEQUENCE.length) % HUE_SEQUENCE.length;
  const newColorName = HUE_SEQUENCE[newIndex];
  
  return `${newColorName}-${shade}`;
}

export { darken, lighten, shiftHueUp, shiftHueDown };