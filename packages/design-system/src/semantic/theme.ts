import { statusStyles } from './status';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { shadows } from '../tokens/shadows';
import { spacing } from '../tokens/spacing';
import { typography } from '../tokens/typography';

export const concertameTheme = {
  colors,
  radius,
  shadows,
  spacing,
  typography,
  statusStyles,
} as const;

export type ConcertameTheme = typeof concertameTheme;
