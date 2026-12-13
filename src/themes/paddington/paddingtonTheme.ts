import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

export const colorModes = ['light'];

export const paddingtonTheme = defineTheme({
  name: 'paddington',
  extends: neutralTheme,
  typography: {
    scale: {base: 16, ratio: 1.2},
    body: {family: 'Manrope', fallbacks: 'system-ui, sans-serif'},
    heading: {family: 'Manrope', fallbacks: 'system-ui, sans-serif'},
  },
  tokens: {
    '--color-accent': '#d7263d',
    '--color-accent-muted': '#fbe0e3',
    '--color-on-accent': '#ffffff',
    '--color-text-accent': '#b81d33',
    '--color-icon-accent': '#d7263d',
    '--color-text-primary': '#14244a',
    '--color-text-secondary': '#4d5a7a',
    '--color-icon-primary': '#14244a',
    '--color-icon-secondary': '#4d5a7a',
    '--color-background-body': '#fdf6e9',
    '--color-background-surface': '#ffffff',
    '--color-background-card': '#ffffff',
    '--color-background-popover': '#ffffff',
    '--color-background-muted': '#fdf6e9',
    '--color-border': '#ddd6c8',
    '--color-border-emphasized': '#8a8577',
    '--size-element-lg': '56px',
    '--radius-element': '16px',
    '--radius-container': '24px',
  },
  components: {
    button: {
      base: {borderRadius: '9999px', fontWeight: '600'},
      'size:lg': {paddingInline: '32px'},
      'variant:primary': {
        backgroundImage: 'linear-gradient(135deg, #b81d33, #e8394f)',
        boxShadow: '0 16px 32px -16px rgba(215, 38, 61, 0.8)',
      },
    },
  },
});
