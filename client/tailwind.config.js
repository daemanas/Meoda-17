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
          950: '#07070d',
          900: '#0b0b14',
          850: '#10101c',
          800: '#141424',
          700: '#1b1b2e',
          600: '#26263d',
        },
        brand: {
          50: '#f2f0ff',
          100: '#e6e2ff',
          200: '#cfc7ff',
          300: '#ab9bff',
          400: '#8a72ff',
          500: '#6e4dff',
          600: '#5b34f0',
          700: '#4a26d4',
          800: '#3d21ab',
          900: '#331d86',
        },
        neon: {
          cyan: '#32e6ff',
          lime: '#a8ff3e',
          pink: '#ff4d9d',
          violet: '#8a72ff',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -12px rgba(110, 77, 255, 0.65)',
        'glow-cyan': '0 0 40px -12px rgba(50, 230, 255, 0.55)',
        card: '0 24px 60px -30px rgba(0, 0, 0, 0.8)',
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-glow': {
          '0%,100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(-10px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        'fade-up': 'fade-up 0.5s ease-out both',
        'slide-in': 'slide-in 0.35s ease-out both',
        marquee: 'marquee 26s linear infinite',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
