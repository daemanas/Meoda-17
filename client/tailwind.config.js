import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const clientRoot = path.dirname(fileURLToPath(import.meta.url));

function readContentFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) return readContentFiles(filePath);
    if (!/\.(js|jsx)$/.test(entry.name)) return [];
    return [{ raw: fs.readFileSync(filePath, 'utf8'), extension: path.extname(filePath).slice(1) }];
  });
}

// Raw content avoids Tailwind's Windows glob issue when workspace paths include parentheses.
const content = [
  { raw: fs.readFileSync(path.join(clientRoot, 'index.html'), 'utf8'), extension: 'html' },
  ...readContentFiles(path.join(clientRoot, 'src')),
];

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: { files: content },
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#05050a',
          900: '#090b14',
          850: '#0e111f',
          800: '#131728',
          700: '#1b2038',
          600: '#272e4d',
        },
        brand: {
          50: '#f4f0ff',
          100: '#ebe3ff',
          200: '#d7c8ff',
          300: '#b99dff',
          400: '#9b6bff',
          500: '#7c3aed',
          600: '#6824db',
          700: '#561ab8',
          800: '#451694',
          900: '#371373',
        },
        neon: {
          cyan: '#22d3ee',
          blue: '#3b82f6',
          violet: '#8b5cf6',
          lime: '#34d399',
          pink: '#ec4899',
          amber: '#f59e0b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Rajdhani', '"Space Grotesk"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        hud: ['Orbitron', 'Rajdhani', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 36px -10px rgba(124, 58, 237, 0.55)',
        'glow-cyan': '0 0 32px -10px rgba(34, 211, 238, 0.45)',
        'glow-blue': '0 0 32px -10px rgba(59, 130, 246, 0.45)',
        card: '0 24px 60px -30px rgba(0, 0, 0, 0.9)',
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(to right, rgba(148,163,184,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.045) 1px, transparent 1px)',
        'cyber-radial':
          'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(124, 58, 237, 0.22), transparent), radial-gradient(ellipse 60% 45% at 85% 15%, rgba(34, 211, 238, 0.12), transparent)',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'pulse-glow': {
          '0%,100%': { opacity: '0.45' },
          '50%': { opacity: '1' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(-10px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(400%)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        'fade-up': 'fade-up 0.4s cubic-bezier(0.22,1,0.36,1) both',
        'slide-in': 'slide-in 0.3s cubic-bezier(0.22,1,0.36,1) both',
        shimmer: 'shimmer 1.6s infinite',
        scanline: 'scanline 7s linear infinite',
      },
    },
  },
  plugins: [],
};
