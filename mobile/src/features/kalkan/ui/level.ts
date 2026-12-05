import type { Level } from '../types'

export const LEVEL = {
  green: { bg: '#E7F7F1', fg: '#047857', dot: '#10B981', emoji: '🟢' },
  yellow: { bg: '#FDF3E3', fg: '#92400E', dot: '#F59E0B', emoji: '🟡' },
  red: { bg: '#FDECEC', fg: '#991B1B', dot: '#EF4444', emoji: '🔴' },
} satisfies Record<Level, { bg: string; fg: string; dot: string; emoji: string }>
