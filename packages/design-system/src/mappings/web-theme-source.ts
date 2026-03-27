export const webThemeSource = {
  files: [
    'apps/web/src/index.css',
    'apps/web/tailwind.config.ts',
    'apps/web/src/components/ui/button.tsx',
    'apps/web/src/components/ui/input.tsx',
    'apps/web/src/components/ui/card.tsx',
    'apps/web/src/components/ui/badge.tsx',
  ],
  typography: {
    heading: 'Space Grotesk',
    body: 'Inter',
  },
  notes: [
    'Los nombres semánticos deben mantenerse idénticos a la web.',
    'Los valores se normalizan a formatos seguros para React Native.',
  ],
} as const;
