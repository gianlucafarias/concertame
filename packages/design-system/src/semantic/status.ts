import { colors } from '../tokens/colors';

export const statusStyles = {
  urgent: {
    background: '#fdecec',
    border: '#f8c3c3',
    foreground: colors.destructive,
  },
  soon: {
    background: '#fff5df',
    border: '#f8d89a',
    foreground: colors.warning,
  },
  flexible: {
    background: '#e9f8ef',
    border: '#b7e7c8',
    foreground: colors.success,
  },
  active: {
    background: '#e7f0fb',
    border: '#bfd4f0',
    foreground: colors.primary,
  },
  completed: {
    background: colors.muted,
    border: colors.border,
    foreground: colors.mutedForeground,
  },
} as const;

export type StatusToken = keyof typeof statusStyles;
