import { defineTheme } from '@astryxdesign/core/theme';

// Astryx components read the page's own tokens (tokens.css), which hold the banner's palette
// for light and dark. Nothing here names a colour of its own.
export const stoneTheme = defineTheme({
  name: 'god-stack',
  tokens: {
    '--color-background-body': 'var(--color-paper)',
    '--color-background-surface': 'var(--color-slab)',
    '--color-background-card': 'var(--color-slab)',
    '--color-background-muted': 'var(--color-slab)',
    '--color-text-primary': 'var(--color-ink)',
    '--color-text-secondary': 'var(--color-ink-2)',
    '--color-icon-primary': 'var(--color-ink)',
    '--color-icon-secondary': 'var(--color-ink-2)',
    '--color-border': 'var(--color-rule)',
    '--color-border-emphasized': 'var(--color-ink)',
    '--color-accent': 'var(--color-cobalt)',
    '--color-on-accent': 'var(--color-on-cobalt)',
    '--color-text-accent': 'var(--color-cobalt-text)',
    '--radius-element': '2px',
    '--radius-container': '2px',
    '--radius-inner': '2px',
    '--font-family-body': 'var(--font-body)',
    '--font-family-heading': 'var(--font-display)',
    '--font-family-code': 'var(--font-code)',
  },
});
