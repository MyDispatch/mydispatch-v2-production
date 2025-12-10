/**
 * SUPABASE JWT & API KEYS CONFIGURATION
 * =====================================
 * Dokumentation aller JWT & API Keys für MyDispatch
 *
 * ⚠️ NEVER commit this file with real secrets!
 * Use environment variables for all sensitive data
 * See: .env.local or GitHub Secrets
 */

export const SUPABASE_JWT_CONFIG = {
  project: {
    id: 'ykfufejycdgwonrlbhzn',
    region: 'eu-central-1',
    provider: 'AWS (Frankfurt)',
    url: 'https://ykfufejycdgwonrlbhzn.supabase.co',
  },

  // ==========================================
  // JWT SIGNING KEYS (ALWAYS use env variables!)
  // ==========================================
  jwtSigningKeys: {
    current: {
      id: 'd2e565e5-f70a-4236-aa76-0f9464c07972',
      type: 'Legacy HS256 (Shared Secret)',
      status: '⏳ Scheduled for retirement',
      algorithm: 'HS256',
      migratedAt: '2025-12-09',
      notes: 'Being phased out in favor of ECC P-256',
    },
    standby: {
      id: 'cfd5bd70-8dfa-4f30-ae4a-23f589124cfb',
      type: 'ECC (P-256)',
      status: '🟢 Ready for activation',
      algorithm: 'ES256',
      description: 'Modern asymmetric elliptic curve signing',
      nextSteps: [
        '1. Activate this key in Supabase Dashboard',
        '2. Wait 24-48h for old tokens to expire',
        '3. Revoke the legacy HS256 key',
      ],
    },
  },

  // ==========================================
  // ACCESS TOKEN CONFIGURATION
  // ==========================================
  accessToken: {
    expiryTime: 3600, // seconds (1 hour)
    recommendation: 'Keep at 3600s - balances security & UX',
    minValue: 600, // 10 minutes
    maxValue: 86400, // 24 hours
  },

  // ==========================================
  // API KEYS (Current)
  // ==========================================
  apiKeys: {
    anon: {
      type: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      basedOn: 'Legacy JWT (HS256)',
      scope: 'Client-side requests',
      security: 'Low privilege (anon role)',
      env: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      format: 'JWT (eyJhbGc...)',
      status: '✅ Currently in use',
      migration: 'Optional (use new publishable keys)',
    },
    serviceRole: {
      type: 'SUPABASE_SERVICE_ROLE_KEY',
      basedOn: 'Legacy JWT (HS256)',
      scope: 'Server-side requests (Admin)',
      security: 'High privilege (service_role)',
      env: 'SUPABASE_SERVICE_ROLE_KEY',
      format: 'JWT (eyJhbGc...)',
      status: '✅ Currently in use',
      warning: '⚠️ KEEP SECRET - Never expose to client',
      migration: 'Optional (use new secret keys)',
    },
  },

  // ==========================================
  // NEW API KEYS (Recommended)
  // ==========================================
  newApiKeys: {
    publishable: {
      type: 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
      format: 'sb_publishable_xxx',
      status: '🆕 Available (optional migration)',
      advantages: [
        '✅ Not JWT-based (more flexible)',
        '✅ Independent rotation from JWT keys',
        '✅ Recommended by Supabase for new projects',
        '✅ Better backward compatibility',
      ],
      usage: 'Client-side (public)',
      env: 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    },
    secret: {
      type: 'SUPABASE_SECRET_KEY',
      format: 'sb_secret_xxx',
      status: '🆕 Available (optional migration)',
      advantages: [
        '✅ Not JWT-based (more flexible)',
        '✅ Independent rotation from JWT keys',
        '✅ Recommended by Supabase for new projects',
      ],
      usage: 'Server-side (secret)',
      env: 'SUPABASE_SECRET_KEY',
      warning: '⚠️ KEEP SECRET - Never expose',
    },
  },

  // ==========================================
  // ENVIRONMENT VARIABLES
  // ==========================================
  environmentVariables: {
    publicVars: [
      'NEXT_PUBLIC_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      // Or new:
      // 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    ],
    secretVars: [
      'SUPABASE_SERVICE_ROLE_KEY',
      'DATABASE_URL',
      // Or new:
      // 'SUPABASE_SECRET_KEY',
    ],
  },

  // ==========================================
  // MIGRATION CHECKLIST
  // ==========================================
  migrationChecklist: {
    step1: {
      title: 'Standby ECC Key aktivieren',
      location: 'Auth → JWT Auth → Token Signing',
      action: 'Click "Activate" on ECC P-256 key',
      status: 'ℹ️ Pending manual action',
    },
    step2: {
      title: 'Warten auf Token-Ablauf',
      duration: '24-48 hours',
      reason: 'Ensure old JWT tokens expire',
      status: 'ℹ️ Pending after Step 1',
    },
    step3: {
      title: 'Legacy HS256 Key widerrufen',
      location: 'Auth → JWT Auth → Token Signing',
      action: 'Click "Revoke" on legacy HS256',
      status: 'ℹ️ Pending after Step 2',
    },
    step4: {
      title: 'Neue API Keys migrieren (Optional)',
      location: 'Settings → API → API Keys',
      action: 'Copy new publishable/secret keys',
      status: 'ℹ️ Optional for new projects',
      documentation: 'See JWT_KEYS_MIGRATION_GUIDE.md',
    },
  },

  // ==========================================
  // SECURITY BEST PRACTICES
  // ==========================================
  bestPractices: [
    '✅ Never hardcode secrets in code',
    '✅ Use environment variables for all keys',
    '✅ Rotate keys regularly (min. yearly)',
    '✅ Enable Row-Level Security (RLS) policies',
    '✅ Monitor auth logs for suspicious activity',
    '✅ Use service_role only on server-side',
    '✅ Implement rate limiting on auth endpoints',
    '✅ Keep Supabase client library updated',
    '✅ Test key rotation with dummy requests',
    '✅ Have rollback plan ready before migration',
  ],

  // ==========================================
  // RELATED DOCUMENTATION
  // ==========================================
  documentation: {
    supabase: 'https://supabase.com/docs/learn/auth-deep-dive/jwts',
    migration: './JWT_KEYS_MIGRATION_GUIDE.md',
    apiKeysSettings: 'https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/settings/api',
    tokenSigningSettings:
      'https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/auth/token-signing',
  },
}

// ==========================================
// USAGE EXAMPLES
// ==========================================

/**
 * Example: Get current JWT configuration
 *
 * const config = SUPABASE_JWT_CONFIG
 * console.log('Current Key ID:', config.jwtSigningKeys.current.id)
 * console.log('Access Token TTL:', config.accessToken.expiryTime, 'seconds')
 */

/**
 * Example: Check migration status
 *
 * const migration = SUPABASE_JWT_CONFIG.migrationChecklist
 * Object.entries(migration).forEach(([step, details]) => {
 *   console.log(`${step}: ${details.title} - ${details.status}`)
 * })
 */
