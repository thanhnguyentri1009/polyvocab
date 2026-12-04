import { createContext, useContext } from 'react'
import { theme, type ThemeConfig } from 'antd'
import type { ThemeMode } from './utils/themeMode'

// Raw palettes. Keep in sync with the CSS variables in index.css
// (:root for light, [data-theme='dark'] for dark).
const LIGHT = {
  ink: '#1c1d1f',
  ink2: '#3d4046',
  muted: '#5f636b',
  subtle: '#8b8f96',
  line: '#e4e2dc',
  lineStrong: '#cfccc4',
  bg: '#f6f5f1',
  bgSunk: '#efede7',
  surface: '#ffffff',
  accent: '#2c4d86',
  accentSoft: '#eaeff7',
  highlight: '#c85a26',
  success: '#1f7a46',
  successSoft: '#e9f4ec',
  danger: '#b8352b',
  dangerSoft: '#f9ebe9',
  warning: '#946200',
  warningSoft: '#f8f1e1',
}

const DARK: typeof LIGHT = {
  ink: '#ecebe7',
  ink2: '#cbcac5',
  muted: '#a2a19b',
  subtle: '#7c7b76',
  line: '#2e2f33',
  lineStrong: '#404146',
  bg: '#151618',
  bgSunk: '#1d1e21',
  surface: '#202124',
  accent: '#6b93d6',
  accentSoft: '#1e283a',
  highlight: '#e07a45',
  success: '#4fb57a',
  successSoft: '#16281e',
  danger: '#e5675c',
  dangerSoft: '#341f1d',
  warning: '#d9a640',
  warningSoft: '#2e2614',
}

export const PALETTES: Record<ThemeMode, typeof LIGHT> = { light: LIGHT, dark: DARK }

// Theme-aware colors for inline styles — they resolve through CSS variables,
// so they follow the active theme without re-rendering. Where a real color
// value is required (e.g. SVG attributes), use useThemeColors() instead.
export const COLORS = {
  ink: 'var(--ink)',
  ink2: 'var(--ink-2)',
  muted: 'var(--muted)',
  subtle: 'var(--subtle)',
  line: 'var(--line)',
  lineStrong: 'var(--line-strong)',
  bg: 'var(--bg)',
  surface: 'var(--surface)',
  accent: 'var(--accent)',
  accentSoft: 'var(--accent-soft)',
  highlight: 'var(--highlight)',
  success: 'var(--success)',
  successSoft: 'var(--success-soft)',
  danger: 'var(--danger)',
  dangerSoft: 'var(--danger-soft)',
  warning: 'var(--warning)',
  warningSoft: 'var(--warning-soft)',
} as const

export const ThemeModeContext = createContext<ThemeMode>('light')

export function useThemeColors() {
  return PALETTES[useContext(ThemeModeContext)]
}

export const FONT_SANS =
  "'Be Vietnam Pro', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', sans-serif"
export const FONT_SERIF =
  "Newsreader, 'Noto Serif JP', 'Noto Serif SC', Georgia, 'Times New Roman', serif"

export function getAppTheme(mode: ThemeMode): ThemeConfig {
  const c = PALETTES[mode]
  return {
    algorithm: mode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: c.accent,
      colorInfo: c.accent,
      colorSuccess: c.success,
      colorError: c.danger,
      colorWarning: c.warning,
      colorText: c.ink,
      colorTextSecondary: c.muted,
      colorTextTertiary: c.subtle,
      colorBorder: c.lineStrong,
      colorBorderSecondary: c.line,
      colorBgLayout: c.bg,
      colorBgContainer: c.surface,
      colorBgElevated: c.surface,
      fontFamily: FONT_SANS,
      fontSize: 15,
      borderRadius: 10,
      borderRadiusLG: 14,
      borderRadiusSM: 6,
      controlHeight: 38,
      controlHeightLG: 46,
      boxShadow: 'none',
      boxShadowSecondary:
        mode === 'dark'
          ? '0 12px 32px -8px rgba(0, 0, 0, 0.6), 0 2px 6px rgba(0, 0, 0, 0.3)'
          : '0 12px 32px -8px rgba(28, 29, 31, 0.18), 0 2px 6px rgba(28, 29, 31, 0.06)',
      motionDurationMid: '0.16s',
    },
    components: {
      Card: { boxShadowTertiary: 'none' },
      Button: {
        primaryShadow: 'none',
        defaultShadow: 'none',
        dangerShadow: 'none',
        fontWeight: 500,
        paddingInlineLG: 22,
      },
      Progress: { remainingColor: c.line },
      Segmented: mode === 'dark'
        ? { trackBg: c.bgSunk, itemSelectedBg: c.lineStrong, trackPadding: 3 }
        : { trackBg: '#ebe9e3', itemSelectedBg: c.surface, trackPadding: 3 },
      Typography: { titleMarginBottom: 0, titleMarginTop: 0 },
      Dropdown: { paddingBlock: 8 },
      Modal: { borderRadiusLG: 16 },
    },
  }
}
