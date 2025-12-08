/**
 * MYDISPATCH UI UTILITIES
 * =======================
 * Zentrale UI-Hilfsfunktionen für konsistentes Erscheinungsbild
 *
 * @version 2.0.1
 * @updated 2025-12-07
 */

// import { DESIGN } from './app-config' - Reserved for future use

// =============================================================================
// CSS CLASS UTILITIES (cn helper)
// =============================================================================

type ClassValue = string | number | boolean | undefined | null | ClassValue[]
type ClassDictionary = Record<string, unknown>

/**
 * Kombiniert CSS-Klassen (wie clsx + tailwind-merge)
 */
export function cn(...inputs: (ClassValue | ClassDictionary)[]): string {
  const classes: string[] = []

  for (const input of inputs) {
    if (!input) continue

    if (typeof input === 'string') {
      classes.push(input)
    } else if (Array.isArray(input)) {
      classes.push(cn(...input))
    } else if (typeof input === 'object') {
      for (const [key, value] of Object.entries(input)) {
        if (value) classes.push(key)
      }
    }
  }

  return classes.filter(Boolean).join(' ')
}

// =============================================================================
// RESPONSIVE UTILITIES
// =============================================================================

/**
 * Generiert responsive Klassen
 */
export function responsive(
  base: string,
  options?: {
    sm?: string
    md?: string
    lg?: string
    xl?: string
    '2xl'?: string
  }
): string {
  const classes = [base]

  if (options?.sm) classes.push(`sm:${options.sm}`)
  if (options?.md) classes.push(`md:${options.md}`)
  if (options?.lg) classes.push(`lg:${options.lg}`)
  if (options?.xl) classes.push(`xl:${options.xl}`)
  if (options?.['2xl']) classes.push(`2xl:${options['2xl']}`)

  return classes.join(' ')
}

// =============================================================================
// SPACING UTILITIES
// =============================================================================

type SpacingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'

const SPACING_MAP: Record<SpacingSize, string> = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.5rem',
  '2xl': '2rem',
  '3xl': '3rem',
  '4xl': '4rem',
}

export function getSpacing(size: SpacingSize): string {
  return SPACING_MAP[size]
}

// =============================================================================
// COLOR UTILITIES
// =============================================================================

/**
 * Konvertiert HEX zu RGB
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null
}

/**
 * Konvertiert RGB zu HEX
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')
}

/**
 * Passt die Helligkeit einer Farbe an
 */
export function adjustBrightness(hex: string, percent: number): string {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex

  const adjust = (value: number) => {
    const adjusted = value + (255 * percent) / 100
    return Math.max(0, Math.min(255, Math.round(adjusted)))
  }

  return rgbToHex(adjust(rgb.r), adjust(rgb.g), adjust(rgb.b))
}

/**
 * Berechnet Kontrastfarbe (schwarz oder weiß)
 */
export function getContrastColor(hex: string): '#000000' | '#ffffff' {
  const rgb = hexToRgb(hex)
  if (!rgb) return '#000000'

  // Luminanz berechnen
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255
  return luminance > 0.5 ? '#000000' : '#ffffff'
}

/**
 * Generiert eine Farbpalette aus einer Basisfarbe
 */
export function generateColorPalette(baseHex: string): Record<number, string> {
  return {
    50: adjustBrightness(baseHex, 45),
    100: adjustBrightness(baseHex, 40),
    200: adjustBrightness(baseHex, 30),
    300: adjustBrightness(baseHex, 20),
    400: adjustBrightness(baseHex, 10),
    500: baseHex,
    600: adjustBrightness(baseHex, -10),
    700: adjustBrightness(baseHex, -20),
    800: adjustBrightness(baseHex, -30),
    900: adjustBrightness(baseHex, -40),
    950: adjustBrightness(baseHex, -45),
  }
}

// =============================================================================
// ANIMATION UTILITIES
// =============================================================================

export const animations = {
  fadeIn: 'animate-in fade-in duration-200',
  fadeOut: 'animate-out fade-out duration-200',
  slideInFromTop: 'animate-in slide-in-from-top duration-200',
  slideInFromBottom: 'animate-in slide-in-from-bottom duration-200',
  slideInFromLeft: 'animate-in slide-in-from-left duration-200',
  slideInFromRight: 'animate-in slide-in-from-right duration-200',
  zoomIn: 'animate-in zoom-in-95 duration-200',
  zoomOut: 'animate-out zoom-out-95 duration-200',
  spin: 'animate-spin',
  pulse: 'animate-pulse',
  bounce: 'animate-bounce',
} as const

// =============================================================================
// TYPOGRAPHY UTILITIES
// =============================================================================

export const typography = {
  // Headings
  h1: 'scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl',
  h2: 'scroll-m-20 text-3xl font-semibold tracking-tight',
  h3: 'scroll-m-20 text-2xl font-semibold tracking-tight',
  h4: 'scroll-m-20 text-xl font-semibold tracking-tight',

  // Body
  p: 'leading-7 [&:not(:first-child)]:mt-6',
  lead: 'text-xl text-muted-foreground',
  large: 'text-lg font-semibold',
  small: 'text-sm font-medium leading-none',
  muted: 'text-sm text-muted-foreground',

  // Lists
  ul: 'my-6 ml-6 list-disc [&>li]:mt-2',
  ol: 'my-6 ml-6 list-decimal [&>li]:mt-2',

  // Code
  code: 'relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold',
  pre: 'mb-4 mt-6 overflow-x-auto rounded-lg border bg-black p-4',
} as const

// =============================================================================
// LAYOUT UTILITIES
// =============================================================================

export const layout = {
  // Container
  container: 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8',
  containerNarrow: 'mx-auto w-full max-w-3xl px-4 sm:px-6',
  containerWide: 'mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-8',

  // Flexbox
  flexCenter: 'flex items-center justify-center',
  flexBetween: 'flex items-center justify-between',
  flexStart: 'flex items-center justify-start',
  flexEnd: 'flex items-center justify-end',
  flexCol: 'flex flex-col',
  flexColCenter: 'flex flex-col items-center justify-center',

  // Grid
  gridCols2: 'grid grid-cols-1 gap-4 sm:grid-cols-2',
  gridCols3: 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3',
  gridCols4: 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4',

  // Stack
  stackY: 'flex flex-col space-y-4',
  stackX: 'flex flex-row space-x-4',
} as const

// =============================================================================
// COMPONENT VARIANTS
// =============================================================================

export const variants = {
  // Buttons
  button: {
    primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
    outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
    ghost: 'hover:bg-accent hover:text-accent-foreground',
    link: 'text-primary underline-offset-4 hover:underline',
  },

  // Sizes
  size: {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 px-4 py-2',
    lg: 'h-12 px-6 text-lg',
    xl: 'h-14 px-8 text-xl',
  },

  // Cards
  card: {
    default: 'rounded-lg border bg-card text-card-foreground shadow-sm',
    elevated:
      'rounded-lg border bg-card text-card-foreground shadow-md hover:shadow-lg transition-shadow',
    interactive:
      'rounded-lg border bg-card text-card-foreground shadow-sm hover:border-primary cursor-pointer transition-colors',
  },

  // Inputs
  input: {
    default:
      'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
    error: 'border-destructive focus-visible:ring-destructive',
  },

  // Badges
  badge: {
    default: 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
    success: 'bg-green-100 text-green-800 border-green-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    error: 'bg-red-100 text-red-800 border-red-200',
    info: 'bg-blue-100 text-blue-800 border-blue-200',
  },
} as const

// =============================================================================
// FOCUS & ACCESSIBILITY
// =============================================================================

export const a11y = {
  // Focus rings
  focusRing: 'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  focusVisible:
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',

  // Screen reader
  srOnly: 'sr-only',
  notSrOnly: 'not-sr-only',

  // Skip links
  skipLink:
    'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-background focus:text-foreground focus:border focus:rounded-md',
} as const

// =============================================================================
// EXPORTS
// =============================================================================

export default {
  cn,
  responsive,
  getSpacing,
  hexToRgb,
  rgbToHex,
  adjustBrightness,
  getContrastColor,
  generateColorPalette,
  animations,
  typography,
  layout,
  variants,
  a11y,
}
