import React, { createContext, useContext } from 'react';

export const DARK_COLORS = {
  background: '#030712',
  backgroundSecondary: '#0b1120',
  surface: 'rgba(15, 23, 42, 0.85)',
  surfaceSolid: '#0f172a',
  surfaceLight: '#1e293b',
  surfaceBorder: 'rgba(255, 255, 255, 0.08)',
  surfaceBorderActive: 'rgba(16, 185, 129, 0.35)',

  text: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',

  primary: '#10b981', // emerald
  primaryGlow: 'rgba(16, 185, 129, 0.15)',
  primaryDark: '#059669',

  secondary: '#06b6d4', // cyan
  secondaryGlow: 'rgba(6, 182, 212, 0.15)',

  accent: '#8b5cf6', // purple
  accentGlow: 'rgba(139, 92, 246, 0.15)',

  rose: '#f43f5e',
  roseGlow: 'rgba(244, 63, 94, 0.15)',

  amber: '#f59e0b',
  amberGlow: 'rgba(245, 158, 11, 0.15)',

  cardBg: 'rgba(15, 23, 42, 0.75)',
};

export const LIGHT_COLORS = {
  background: '#f8fafc',
  backgroundSecondary: '#f1f5f9',
  surface: '#ffffff',
  surfaceSolid: '#ffffff',
  surfaceLight: '#f1f5f9',
  surfaceBorder: 'rgba(15, 23, 42, 0.1)',
  surfaceBorderActive: 'rgba(16, 185, 129, 0.45)',

  text: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#64748b',

  primary: '#10b981',
  primaryGlow: 'rgba(16, 185, 129, 0.12)',
  primaryDark: '#047857',

  secondary: '#0891b2',
  secondaryGlow: 'rgba(8, 145, 178, 0.12)',

  accent: '#7c3aed',
  accentGlow: 'rgba(124, 58, 237, 0.12)',

  rose: '#e11d48',
  roseGlow: 'rgba(225, 29, 72, 0.12)',

  amber: '#d97706',
  amberGlow: 'rgba(217, 119, 6, 0.14)',

  cardBg: '#ffffff',
};

export const COLORS = DARK_COLORS;

export const getThemeColors = (mode = 'dark') =>
  mode === 'light' ? LIGHT_COLORS : DARK_COLORS;

export const AppThemeContext = createContext({
  themeMode: 'dark',
  isLight: false,
  colors: DARK_COLORS,
  toggleTheme: () => {},
  setThemeMode: () => {},
});

export const useAppTheme = () => useContext(AppThemeContext);

export const THEME_ACCENTS = {
  'default': {
    primary: '#10b981',
    glow: 'rgba(16, 185, 129, 0.2)',
    badgeBg: 'rgba(16, 185, 129, 0.12)',
    badgeBorder: 'rgba(16, 185, 129, 0.3)',
    text: '#34d399',
    lightText: '#047857',
    name: 'Emerald Classic',
  },
  'clean-light': {
    primary: '#10b981',
    glow: 'rgba(16, 185, 129, 0.18)',
    badgeBg: 'rgba(16, 185, 129, 0.12)',
    badgeBorder: 'rgba(16, 185, 129, 0.3)',
    text: '#34d399',
    lightText: '#047857',
    name: 'Clean Light',
  },
  'dark-neon': {
    primary: '#d946ef',
    glow: 'rgba(217, 70, 239, 0.25)',
    badgeBg: 'rgba(217, 70, 239, 0.12)',
    badgeBorder: 'rgba(217, 70, 239, 0.3)',
    text: '#e879f9',
    lightText: '#a21caf',
    name: 'Cyberpunk Neon',
  },
  'minimalist-luxe': {
    primary: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.2)',
    badgeBg: 'rgba(245, 158, 11, 0.12)',
    badgeBorder: 'rgba(245, 158, 11, 0.3)',
    text: '#fbbf24',
    lightText: '#b45309',
    name: 'Gold Luxe',
  },
  'cyberpunk-emerald': {
    primary: '#06b6d4',
    glow: 'rgba(6, 182, 212, 0.25)',
    badgeBg: 'rgba(6, 182, 212, 0.12)',
    badgeBorder: 'rgba(6, 182, 212, 0.3)',
    text: '#22d3ee',
    lightText: '#0e7490',
    name: 'Neon Cyan',
  },
  'sunset-gradient': {
    primary: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.25)',
    badgeBg: 'rgba(244, 63, 94, 0.12)',
    badgeBorder: 'rgba(244, 63, 94, 0.3)',
    text: '#fb7185',
    lightText: '#be123c',
    name: 'Sunset Rose',
  },
};
