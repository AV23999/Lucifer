export * from './colors';
export * from './typography';
export * from './spacing';

export const shadows = {
  emberGlow: {
    shadowColor: '#C41E3A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  subtle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
} as const;

export const themes = {
  default: {
    name: 'Hellfire',
    primary: '#C41E3A',
    accent: '#FF4500',
    bg: '#08080D',
    surface: '#12080F',
    free: true,
  },
  void: {
    name: 'Midnight Void',
    primary: '#6B00CC',
    accent: '#9B4DFF',
    bg: '#05050F',
    surface: '#0A0A1A',
    free: false,
  },
  bloodMoon: {
    name: 'Blood Moon',
    primary: '#CC0000',
    accent: '#FF6B00',
    bg: '#0A0000',
    surface: '#150000',
    free: false,
  },
  obsidian: {
    name: 'Obsidian',
    primary: '#4A4A4A',
    accent: '#A0A0A0',
    bg: '#0A0A0A',
    surface: '#111111',
    free: false,
  },
  ember: {
    name: 'Ember',
    primary: '#FF4500',
    accent: '#FFD700',
    bg: '#0F0800',
    surface: '#1A0E00',
    free: false,
  },
  abyss: {
    name: 'Abyss',
    primary: '#004466',
    accent: '#00AAFF',
    bg: '#00050A',
    surface: '#000F1A',
    free: false,
  },
} as const;
