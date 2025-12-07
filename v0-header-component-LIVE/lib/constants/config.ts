export const APP_CONFIG = {
  name: 'MyDispatch',
  version: '2.0.0',
  author: 'MyDispatch Team',
  description: 'Professional Dispatch Management System',
  
  // Supabase
  supabase: {
    projectId: 'ykfufejycdgwonrlbhzn',
    region: 'eu-west-1',
  },

  // Features
  features: {
    enableChat: true,
    enableRealtime: true,
    enableAuditLog: true,
    enableNotifications: true,
  },

  // Limits
  limits: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    maxRequestTimeout: 30000, // 30s
    rateLimitPerMinute: 60,
  },

  // Security
  security: {
    enableRLS: true,
    enableAuditLogging: true,
    enableIPWhitelist: false,
    sessionTimeout: 24 * 60 * 60 * 1000, // 24h
  },
} as const

export type AppConfig = typeof APP_CONFIG
