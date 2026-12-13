import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

export const colorModes = ['light'];

export const skyTheme = defineTheme({
  name: 'sky',
  extends: neutralTheme,
  typography: {
    scale: {base: 16, ratio: 1.2},
    body: {family: 'Manrope', fallbacks: 'system-ui, sans-serif'},
    heading: {family: 'Manrope', fallbacks: 'system-ui, sans-serif'},
  },
  tokens: {
    '--color-accent': '#1f6bff',
    '--color-accent-muted': '#d9e8ff',
    '--color-on-accent': '#ffffff',
    '--color-text-accent': '#1356f0',
    '--color-icon-accent': '#1f6bff',
    '--color-text-primary': '#0f2c4a',
    '--color-text-secondary': '#4c6782',
    '--color-icon-primary': '#0f2c4a',
    '--color-icon-secondary': '#4c6782',
    '--color-background-body': '#e3f0fb',
    '--color-background-surface': '#ffffff',
    '--color-background-card': '#ffffff',
    '--color-background-popover': '#ffffff',
    '--color-background-muted': '#eef6fe',
    '--color-border': '#cfe0f0',
    '--color-border-emphasized': '#7f9ab5',
    '--size-element-lg': '56px',
    '--radius-element': '16px',
    '--radius-container': '24px',
  },
  components: {
    button: {
      base: {borderRadius: '9999px', fontWeight: '600'},
      'size:lg': {paddingInline: '32px'},
      'variant:primary': {
        backgroundImage: 'linear-gradient(135deg, #1356f0, #2f7dff)',
        boxShadow: '0 16px 32px -16px rgba(31, 107, 255, 0.8)',
      },
    },
  },
});
