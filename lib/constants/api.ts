export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    CREATE_DRIVER: '/api/auth/create-driver',
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
  },
  // Chat
  CHAT: {
    MESSAGE: '/api/ai/chat',
    HISTORY: '/api/ai/chat/history',
  },
  // Team
  TEAM: {
    INVITE: '/api/team/invite',
    MEMBERS: '/api/team/members',
    CREATE: '/api/team/create',
  },
  // Webhooks
  WEBHOOKS: {
    STRIPE: '/api/webhooks/stripe',
  },
} as const

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  DRIVER_PORTAL: '/fahrer-portal',
  CUSTOMER_PORTAL: '/kunden-portal',
  ADMIN_PORTAL: '/admin',
  PARTNER_PORTAL: '/partner',
} as const
