/**
 * MYDISPATCH CORE MODULE
 * ======================
 * Zentraler Export aller Core-Funktionalitäten
 *
 * @example
 * import { APP, DESIGN, createLogger, cn } from '@/lib/core'
 *
 * @version 2.0.1
 * @updated 2025-12-07
 */

// App Configuration
export {
  ENV,
  APP,
  COMPANY,
  SUPABASE,
  TARIFFS,
  DESIGN,
  FEATURES,
  API,
  VALIDATION,
  formatCurrency,
  formatDate,
  formatPhone,
  isFeatureEnabled,
  getTariffLimits,
  isLimitReached,
} from './app-config'

// Developer Tools
export {
  createLogger,
  perf,
  errorTracker,
  tryCatch,
  tryCatchSync,
  debounce,
  throttle,
  retry,
  deepClone,
  deepMerge,
} from './dev-tools'

// UI Utilities
export {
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
} from './ui-utils'

// Documentation Loader (für AI-Agenten)
export {
  loadAgentDocumentation,
  validateDocumentation,
  ensureRepomixOutput,
  initializeAgent,
} from './documentation-loader'

// Type exports
export type {
  DocumentationContext,
  MandatoryContext,
  SecretsContext,
  ProjectStatus,
} from './documentation-loader'
