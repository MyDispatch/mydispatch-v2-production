export const ERROR_MESSAGES_DE = {
  // Auth
  INVALID_EMAIL: 'Ungültige E-Mail-Adresse',
  INVALID_PASSWORD: 'Ungültiges Passwort',
  USER_NOT_FOUND: 'Benutzer nicht gefunden',
  USER_ALREADY_EXISTS: 'Benutzer existiert bereits',
  AUTHENTICATION_FAILED: 'Authentifizierung fehlgeschlagen',

  // Validation
  FIELD_REQUIRED: 'Dieses Feld ist erforderlich',
  INVALID_FORMAT: 'Ungültiges Format',
  PASSWORD_TOO_WEAK: 'Passwort ist zu schwach',

  // Network
  NETWORK_ERROR: 'Netzwerkfehler',
  REQUEST_TIMEOUT: 'Anfrage-Zeitüberschreitung',
  SERVER_ERROR: 'Serverfehler',

  // Business
  INSUFFICIENT_PERMISSIONS: 'Unzureichende Berechtigungen',
  RESOURCE_NOT_FOUND: 'Ressource nicht gefunden',
  OPERATION_NOT_ALLOWED: 'Operation nicht erlaubt',

  // Generic
  UNKNOWN_ERROR: 'Ein unbekannter Fehler ist aufgetreten',
  PLEASE_TRY_AGAIN: 'Bitte versuchen Sie es später erneut',
} as const

export type ErrorMessage = typeof ERROR_MESSAGES_DE[keyof typeof ERROR_MESSAGES_DE]
