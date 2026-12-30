export interface Theme {
  id: string
  name: string
  description: string
  emoji: string
  primary: string
  primaryDark: string
  primaryLight: string
  primaryText: string
  accent: string
  badge: string
  badgeText: string
  heroFrom: string
  heroTo: string
  heroPattern: string
  navBg: string
  preview: string[]
}

export const THEMES: Theme[] = [
  {
    id: 'teal',
    name: 'Teal',
    description: 'Clean healthcare green — the default',
    emoji: '🩺',
    primary: '#0d9488',
    primaryDark: '#0f766e',
    primaryLight: '#f0fdfa',
    primaryText: '#0d9488',
    accent: '#14b8a6',
    badge: '#ccfbf1',
    badgeText: '#0d9488',
    heroFrom: '#0f766e',
    heroTo: '#134e4a',
    heroPattern: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 40%)',
    navBg: '#ffffff',
    preview: ['#0d9488', '#14b8a6', '#f0fdfa'],
  },
  {
    id: 'blue',
    name: 'Ocean Blue',
    description: 'Professional and trustworthy',
    emoji: '🌊',
    primary: '#2563eb',
    primaryDark: '#1d4ed8',
    primaryLight: '#eff6ff',
    primaryText: '#2563eb',
    accent: '#3b82f6',
    badge: '#dbeafe',
    badgeText: '#1d4ed8',
    heroFrom: '#1d4ed8',
    heroTo: '#1e3a8a',
    heroPattern: 'radial-gradient(ellipse at 30% 70%, rgba(255,255,255,0.1) 0%, transparent 60%), radial-gradient(ellipse at 70% 10%, rgba(255,255,255,0.06) 0%, transparent 50%)',
    navBg: '#ffffff',
    preview: ['#2563eb', '#3b82f6', '#eff6ff'],
  },
  {
    id: 'purple',
    name: 'Royal Purple',
    description: 'Premium and sophisticated',
    emoji: '👑',
    primary: '#7c3aed',
    primaryDark: '#6d28d9',
    primaryLight: '#f5f3ff',
    primaryText: '#7c3aed',
    accent: '#8b5cf6',
    badge: '#ede9fe',
    badgeText: '#6d28d9',
    heroFrom: '#6d28d9',
    heroTo: '#4c1d95',
    heroPattern: 'radial-gradient(circle at 10% 80%, rgba(255,255,255,0.08) 0%, transparent 50%), radial-gradient(circle at 90% 20%, rgba(255,255,255,0.06) 0%, transparent 40%)',
    navBg: '#ffffff',
    preview: ['#7c3aed', '#8b5cf6', '#f5f3ff'],
  },
  {
    id: 'rose',
    name: 'Rose',
    description: 'Warm and welcoming',
    emoji: '🌹',
    primary: '#e11d48',
    primaryDark: '#be123c',
    primaryLight: '#fff1f2',
    primaryText: '#e11d48',
    accent: '#f43f5e',
    badge: '#ffe4e6',
    badgeText: '#be123c',
    heroFrom: '#be123c',
    heroTo: '#881337',
    heroPattern: 'radial-gradient(circle at 25% 60%, rgba(255,255,255,0.09) 0%, transparent 55%), radial-gradient(circle at 75% 15%, rgba(255,255,255,0.05) 0%, transparent 45%)',
    navBg: '#ffffff',
    preview: ['#e11d48', '#f43f5e', '#fff1f2'],
  },
  {
    id: 'amber',
    name: 'Amber',
    description: 'Energetic and approachable',
    emoji: '✨',
    primary: '#d97706',
    primaryDark: '#b45309',
    primaryLight: '#fffbeb',
    primaryText: '#d97706',
    accent: '#f59e0b',
    badge: '#fef3c7',
    badgeText: '#b45309',
    heroFrom: '#b45309',
    heroTo: '#78350f',
    heroPattern: 'radial-gradient(circle at 15% 55%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 85% 25%, rgba(255,255,255,0.07) 0%, transparent 45%)',
    navBg: '#ffffff',
    preview: ['#d97706', '#f59e0b', '#fffbeb'],
  },
  {
    id: 'dark',
    name: 'Midnight',
    description: 'Bold and modern dark theme',
    emoji: '🌙',
    primary: '#6366f1',
    primaryDark: '#4f46e5',
    primaryLight: '#eef2ff',
    primaryText: '#6366f1',
    accent: '#818cf8',
    badge: '#e0e7ff',
    badgeText: '#4f46e5',
    heroFrom: '#1e1b4b',
    heroTo: '#0f0f23',
    heroPattern: 'radial-gradient(circle at 20% 50%, rgba(99,102,241,0.2) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(129,140,248,0.1) 0%, transparent 40%)',
    navBg: '#1e1b4b',
    preview: ['#6366f1', '#818cf8', '#1e1b4b'],
  },
]

export function getTheme(id: string): Theme {
  return THEMES.find(t => t.id === id) ?? THEMES[0]
}
