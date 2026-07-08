/**
 * Design tokens cho Football App
 * Dark theme mặc định với accent xanh lá
 */
export const Colors = {
  // Backgrounds
  background: '#0f0f0f',
  surface: '#1a1a1a',
  surfaceElevated: '#242424',
  border: '#2a2a2a',

  // Text
  text: '#f0f0f0',
  textSecondary: '#888888',
  textMuted: '#555555',

  // Accent (xanh lá bóng đá)
  accent: '#4ade80',
  accentDim: 'rgba(74, 222, 128, 0.15)',
  accentDimBorder: 'rgba(74, 222, 128, 0.35)',

  // Status colors
  win: '#22c55e',
  winBg: 'rgba(34, 197, 94, 0.15)',
  draw: '#eab308',
  drawBg: 'rgba(234, 179, 8, 0.15)',
  lose: '#ef4444',
  loseBg: 'rgba(239, 68, 68, 0.15)',

  // Rating colors
  ratingExcellent: '#10b981',   // >= 8.5
  ratingGood: '#22c55e',        // >= 7.5
  ratingAverage: '#eab308',     // >= 6.5
  ratingPoor: '#ef4444',        // < 6.5

  // Team colors on pitch
  homeTeam: '#3b82f6',
  awayTeam: '#ef4444',

  // Pitch green gradient
  pitchDark: '#166534',
  pitchLight: '#15803d',

  // Position badge colors
  positionGK: '#ca8a04',
  positionDef: '#2563eb',
  positionMid: '#16a34a',
  positionMidCam: '#059669',
  positionWing: '#ea580c',
  positionST: '#dc2626',

  // Tab bar
  tabActive: '#4ade80',
  tabInactive: '#555555',
  tabBar: '#111111',
} as const;

export type ColorKey = keyof typeof Colors;
