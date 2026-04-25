export const colors = {
  background: {
    primary: '#08080D',
    secondary: '#12080F',
    tertiary: '#1C0E18',
    elevated: '#2A1020',
    modal: 'rgba(8,8,13,0.96)',
  },
  brand: {
    ember: '#C41E3A',
    flame: '#E63030',
    hellfire: '#FF4500',
    lava: '#8B0000',
    crimson: '#DC143C',
    ash: '#3D1515',
    glow: 'rgba(196,30,58,0.3)',
  },
  text: {
    primary: '#F5E6E6',
    secondary: '#B08080',
    muted: '#6B4040',
    inverse: '#08080D',
    link: '#FF6B6B',
  },
  status: {
    online: '#4DFF91',
    delivered: '#C41E3A',
    read: '#FF4500',
    error: '#FF3333',
    warning: '#FF8C00',
    success: '#4DFF91',
  },
  message: {
    outgoing: '#3D0000',
    outgoingBorder: 'rgba(139,0,0,0.6)',
    outgoingGradient: ['#3D0000', '#5A0A0A'] as const,
    incoming: '#1A0A0A',
    incomingBorder: 'rgba(58,20,40,0.8)',
  },
  premium: {
    gold: '#FFD700',
    goldMuted: '#B8960C',
    shimmer: '#FFF3B0',
    goldBg: 'rgba(255,215,0,0.08)',
  },
  border: {
    default: '#3A1428',
    focus: '#C41E3A',
    glass: 'rgba(196,30,58,0.2)',
  },
  overlay: 'rgba(8,8,13,0.85)',
  scrim: 'rgba(0,0,0,0.75)',
  transparent: 'transparent',
} as const;

export type Colors = typeof colors;
