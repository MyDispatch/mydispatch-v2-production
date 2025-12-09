'use client'

/**
 * NeXify Workspace Einstellungen
 *
 * Zentrale Konfiguration für den Workspace im VS Code-Stil.
 */

import { useState } from 'react'
import {
  Settings,
  User,
  Bell,
  Shield,
  Palette,
  Globe,
  Database,
  Key,
  Mail,
  Smartphone,
  Monitor,
  Moon,
  Sun,
  Save,
  RefreshCw,
  ChevronRight,
  Check,
  AlertTriangle,
  Info,
  Zap,
  Bot,
} from 'lucide-react'

const colors = {
  bgEditor: '#1e1e1e',
  bgSidebar: '#252526',
  bgInput: '#3c3c3c',
  textPrimary: '#cccccc',
  textSecondary: '#858585',
  textMuted: '#6e6e6e',
  textBright: '#ffffff',
  accentBlue: '#007acc',
  accentGreen: '#4ec9b0',
  accentYellow: '#dcdcaa',
  accentOrange: '#ce9178',
  accentPurple: '#c586c0',
  accentRed: '#f14c4c',
  border: '#3c3c3c',
}

interface SettingsSection {
  id: string
  label: string
  icon: React.ReactNode
  description: string
}

const settingsSections: SettingsSection[] = [
  {
    id: 'profile',
    label: 'Profil',
    icon: <User size={18} />,
    description: 'Persönliche Informationen',
  },
  {
    id: 'appearance',
    label: 'Darstellung',
    icon: <Palette size={18} />,
    description: 'Theme & Layout',
  },
  {
    id: 'notifications',
    label: 'Benachrichtigungen',
    icon: <Bell size={18} />,
    description: 'Email & Push',
  },
  {
    id: 'security',
    label: 'Sicherheit',
    icon: <Shield size={18} />,
    description: 'Passwort & 2FA',
  },
  {
    id: 'api',
    label: 'API & Integrationen',
    icon: <Key size={18} />,
    description: 'API Keys & Webhooks',
  },
  { id: 'ai', label: 'KI-Einstellungen', icon: <Bot size={18} />, description: 'Modelle & Limits' },
  {
    id: 'database',
    label: 'Datenbank',
    icon: <Database size={18} />,
    description: 'Supabase Config',
  },
]

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('profile')
  const [hasChanges, setHasChanges] = useState(false)
  const [saving, setSaving] = useState(false)

  // Mock settings state
  const [settings, setSettings] = useState({
    // Profile
    displayName: 'Philip Courtidis',
    email: 'nexify.login@gmail.com',
    company: 'NeXifyAI',
    role: 'Geschäftsführer',
    // Appearance
    theme: 'dark',
    fontSize: 14,
    sidebarPosition: 'left',
    // Notifications
    emailNotifications: true,
    pushNotifications: true,
    agentAlerts: true,
    weeklyReport: true,
    // Security
    twoFactorEnabled: false,
    sessionTimeout: 30,
    // AI
    defaultModel: 'gpt-4o',
    maxTokensPerRequest: 4096,
    temperature: 0.7,
    // Database
    supabaseProjectId: 'ykfufejycdgwonrlbhzn',
    region: 'eu-central-1',
  })

  const updateSetting = <K extends keyof typeof settings>(key: K, value: (typeof settings)[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const handleSave = async () => {
    setSaving(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setSaving(false)
    setHasChanges(false)
  }

  const renderProfileSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textBright }}>
          Profil Einstellungen
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Anzeigename
            </label>
            <input
              type="text"
              value={settings.displayName}
              onChange={(e) => updateSetting('displayName', e.target.value)}
              className="w-full px-3 py-2 rounded outline-none text-sm"
              style={{
                backgroundColor: colors.bgInput,
                color: colors.textPrimary,
                border: `1px solid ${colors.border}`,
              }}
            />
          </div>
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              E-Mail
            </label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => updateSetting('email', e.target.value)}
              className="w-full px-3 py-2 rounded outline-none text-sm"
              style={{
                backgroundColor: colors.bgInput,
                color: colors.textPrimary,
                border: `1px solid ${colors.border}`,
              }}
            />
          </div>
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Unternehmen
            </label>
            <input
              type="text"
              value={settings.company}
              onChange={(e) => updateSetting('company', e.target.value)}
              className="w-full px-3 py-2 rounded outline-none text-sm"
              style={{
                backgroundColor: colors.bgInput,
                color: colors.textPrimary,
                border: `1px solid ${colors.border}`,
              }}
            />
          </div>
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Rolle
            </label>
            <input
              type="text"
              value={settings.role}
              onChange={(e) => updateSetting('role', e.target.value)}
              className="w-full px-3 py-2 rounded outline-none text-sm"
              style={{
                backgroundColor: colors.bgInput,
                color: colors.textPrimary,
                border: `1px solid ${colors.border}`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )

  const renderAppearanceSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textBright }}>
          Darstellung
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Theme
            </label>
            <div className="flex gap-2">
              {['dark', 'light', 'system'].map((theme) => (
                <button
                  key={theme}
                  onClick={() => updateSetting('theme', theme)}
                  className="flex items-center gap-2 px-4 py-2 rounded transition-colors"
                  style={{
                    backgroundColor: settings.theme === theme ? colors.accentBlue : colors.bgInput,
                    color: colors.textBright,
                  }}
                >
                  {theme === 'dark' && <Moon size={16} />}
                  {theme === 'light' && <Sun size={16} />}
                  {theme === 'system' && <Monitor size={16} />}
                  {theme === 'dark' ? 'Dunkel' : theme === 'light' ? 'Hell' : 'System'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Schriftgröße: {settings.fontSize}px
            </label>
            <input
              type="range"
              min="12"
              max="20"
              value={settings.fontSize}
              onChange={(e) => updateSetting('fontSize', parseInt(e.target.value))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Sidebar Position
            </label>
            <div className="flex gap-2">
              {['left', 'right'].map((pos) => (
                <button
                  key={pos}
                  onClick={() => updateSetting('sidebarPosition', pos)}
                  className="px-4 py-2 rounded transition-colors"
                  style={{
                    backgroundColor:
                      settings.sidebarPosition === pos ? colors.accentBlue : colors.bgInput,
                    color: colors.textBright,
                  }}
                >
                  {pos === 'left' ? 'Links' : 'Rechts'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderNotificationsSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textBright }}>
          Benachrichtigungen
        </h3>
        <div className="space-y-4">
          {[
            {
              key: 'emailNotifications' as const,
              label: 'E-Mail Benachrichtigungen',
              desc: 'Wichtige Updates per E-Mail',
            },
            {
              key: 'pushNotifications' as const,
              label: 'Push Benachrichtigungen',
              desc: 'Browser-Benachrichtigungen',
            },
            {
              key: 'agentAlerts' as const,
              label: 'Agenten-Alerts',
              desc: 'Fehler und Status-Änderungen',
            },
            {
              key: 'weeklyReport' as const,
              label: 'Wöchentlicher Report',
              desc: 'Zusammenfassung per E-Mail',
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between p-4 rounded"
              style={{ backgroundColor: colors.bgInput }}
            >
              <div>
                <div className="text-sm font-medium" style={{ color: colors.textBright }}>
                  {item.label}
                </div>
                <div className="text-xs" style={{ color: colors.textSecondary }}>
                  {item.desc}
                </div>
              </div>
              <button
                onClick={() => updateSetting(item.key, !settings[item.key])}
                className="w-12 h-6 rounded-full transition-colors relative"
                style={{ backgroundColor: settings[item.key] ? colors.accentGreen : colors.border }}
              >
                <div
                  className="w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all"
                  style={{ left: settings[item.key] ? '26px' : '2px' }}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderSecuritySection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textBright }}>
          Sicherheit
        </h3>
        <div className="space-y-4">
          <div
            className="p-4 rounded flex items-center justify-between"
            style={{ backgroundColor: colors.bgInput }}
          >
            <div className="flex items-center gap-3">
              <Shield
                size={20}
                style={{
                  color: settings.twoFactorEnabled ? colors.accentGreen : colors.textSecondary,
                }}
              />
              <div>
                <div className="text-sm font-medium" style={{ color: colors.textBright }}>
                  Zwei-Faktor-Authentifizierung
                </div>
                <div className="text-xs" style={{ color: colors.textSecondary }}>
                  {settings.twoFactorEnabled ? 'Aktiviert' : 'Nicht aktiviert'}
                </div>
              </div>
            </div>
            <button
              onClick={() => updateSetting('twoFactorEnabled', !settings.twoFactorEnabled)}
              className="px-3 py-1.5 rounded text-sm"
              style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
            >
              {settings.twoFactorEnabled ? 'Deaktivieren' : 'Aktivieren'}
            </button>
          </div>

          <div className="p-4 rounded" style={{ backgroundColor: colors.bgInput }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-medium" style={{ color: colors.textBright }}>
                Session Timeout
              </div>
              <span className="text-sm" style={{ color: colors.accentBlue }}>
                {settings.sessionTimeout} Minuten
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="120"
              step="5"
              value={settings.sessionTimeout}
              onChange={(e) => updateSetting('sessionTimeout', parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          <button
            className="w-full p-4 rounded flex items-center justify-between transition-colors"
            style={{ backgroundColor: colors.bgInput }}
          >
            <div className="flex items-center gap-3">
              <Key size={20} style={{ color: colors.textSecondary }} />
              <div className="text-left">
                <div className="text-sm font-medium" style={{ color: colors.textBright }}>
                  Passwort ändern
                </div>
                <div className="text-xs" style={{ color: colors.textSecondary }}>
                  Zuletzt geändert vor 30 Tagen
                </div>
              </div>
            </div>
            <ChevronRight size={16} style={{ color: colors.textSecondary }} />
          </button>
        </div>
      </div>
    </div>
  )

  const renderApiSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textBright }}>
          API & Integrationen
        </h3>

        <div
          className="p-4 rounded mb-4 flex items-start gap-3"
          style={{ backgroundColor: colors.accentYellow + '20' }}
        >
          <AlertTriangle
            size={20}
            style={{ color: colors.accentYellow }}
            className="shrink-0 mt-0.5"
          />
          <div className="text-sm" style={{ color: colors.accentYellow }}>
            API Keys sind sensible Daten. Teilen Sie diese niemals öffentlich.
          </div>
        </div>

        <div className="space-y-3">
          {[
            { name: 'OpenAI API Key', key: 'sk-proj-_NuZ...', status: 'active' },
            { name: 'Supabase Anon Key', key: 'eyJhbGci...', status: 'active' },
            { name: 'Stripe Secret Key', key: 'sk_live_...', status: 'active' },
          ].map((apiKey, idx) => (
            <div
              key={idx}
              className="p-4 rounded flex items-center justify-between"
              style={{ backgroundColor: colors.bgInput }}
            >
              <div className="flex items-center gap-3">
                <Key size={18} style={{ color: colors.accentPurple }} />
                <div>
                  <div className="text-sm font-medium" style={{ color: colors.textBright }}>
                    {apiKey.name}
                  </div>
                  <div className="text-xs font-mono" style={{ color: colors.textSecondary }}>
                    {apiKey.key}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="text-xs px-2 py-1 rounded"
                  style={{ backgroundColor: colors.accentGreen + '20', color: colors.accentGreen }}
                >
                  Aktiv
                </span>
                <button className="p-1.5 rounded" style={{ backgroundColor: colors.bgSidebar }}>
                  <RefreshCw size={14} style={{ color: colors.textSecondary }} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          className="mt-4 flex items-center gap-2 px-4 py-2 rounded transition-colors"
          style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
        >
          <Zap size={16} />
          Neue Integration hinzufügen
        </button>
      </div>
    </div>
  )

  const renderAiSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textBright }}>
          KI-Einstellungen
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Standard-Modell
            </label>
            <select
              value={settings.defaultModel}
              onChange={(e) => updateSetting('defaultModel', e.target.value)}
              className="w-full px-3 py-2 rounded outline-none text-sm"
              style={{
                backgroundColor: colors.bgInput,
                color: colors.textPrimary,
                border: `1px solid ${colors.border}`,
              }}
            >
              <option value="gpt-4o">GPT-4o (Empfohlen)</option>
              <option value="gpt-4o-mini">GPT-4o Mini (Schneller)</option>
              <option value="gpt-4-turbo">GPT-4 Turbo (Legacy)</option>
              <option value="o1-preview">o1-preview (Reasoning)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Max Tokens pro Anfrage: {settings.maxTokensPerRequest.toLocaleString()}
            </label>
            <input
              type="range"
              min="1024"
              max="16384"
              step="1024"
              value={settings.maxTokensPerRequest}
              onChange={(e) => updateSetting('maxTokensPerRequest', parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
              Temperature: {settings.temperature}
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.temperature}
              onChange={(e) => updateSetting('temperature', parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs mt-1" style={{ color: colors.textMuted }}>
              <span>Präzise</span>
              <span>Kreativ</span>
            </div>
          </div>

          <div
            className="p-4 rounded flex items-start gap-3"
            style={{ backgroundColor: colors.accentBlue + '20' }}
          >
            <Info size={20} style={{ color: colors.accentBlue }} className="shrink-0 mt-0.5" />
            <div className="text-sm" style={{ color: colors.textPrimary }}>
              <strong>Aktive Konfiguration:</strong>
              <br />
              Assistant ID: <code className="text-xs">asst_q9v3fPTIvfACHNx04aJDS2PB</code>
              <br />
              Vector Store: <code className="text-xs">vs_69382330fae481919429750c2fa90e4c</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const renderDatabaseSection = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textBright }}>
          Datenbank
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded" style={{ backgroundColor: colors.bgInput }}>
            <div className="text-xs mb-1" style={{ color: colors.textSecondary }}>
              Supabase Projekt ID
            </div>
            <div className="font-mono text-sm" style={{ color: colors.textBright }}>
              {settings.supabaseProjectId}
            </div>
          </div>
          <div className="p-4 rounded" style={{ backgroundColor: colors.bgInput }}>
            <div className="text-xs mb-1" style={{ color: colors.textSecondary }}>
              Region
            </div>
            <div className="flex items-center gap-2">
              <Globe size={14} style={{ color: colors.accentGreen }} />
              <span className="text-sm" style={{ color: colors.textBright }}>
                {settings.region}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {[
            { label: 'Datenbank-Status', value: 'Online', color: colors.accentGreen },
            { label: 'Letzte Migration', value: '08.12.2025 14:23', color: colors.textPrimary },
            { label: 'RLS aktiviert', value: 'Ja (13 Tabellen)', color: colors.accentGreen },
            { label: 'Verbindungs-Pool', value: '15/100 aktiv', color: colors.textPrimary },
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded flex items-center justify-between"
              style={{ backgroundColor: colors.bgInput }}
            >
              <span className="text-sm" style={{ color: colors.textSecondary }}>
                {item.label}
              </span>
              <span className="text-sm font-medium" style={{ color: item.color }}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderContent = () => {
    switch (activeSection) {
      case 'profile':
        return renderProfileSection()
      case 'appearance':
        return renderAppearanceSection()
      case 'notifications':
        return renderNotificationsSection()
      case 'security':
        return renderSecuritySection()
      case 'api':
        return renderApiSection()
      case 'ai':
        return renderAiSection()
      case 'database':
        return renderDatabaseSection()
      default:
        return renderProfileSection()
    }
  }

  return (
    <div className="h-full flex" style={{ backgroundColor: colors.bgEditor }}>
      {/* Sidebar */}
      <div
        className="w-64 flex flex-col border-r"
        style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
      >
        <div className="p-4 border-b" style={{ borderColor: colors.border }}>
          <div className="flex items-center gap-2">
            <Settings size={20} style={{ color: colors.accentBlue }} />
            <h2 className="text-lg font-semibold" style={{ color: colors.textBright }}>
              Einstellungen
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {settingsSections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className="w-full flex items-center gap-3 px-4 py-3 transition-colors text-left"
              style={{
                backgroundColor: activeSection === section.id ? colors.bgInput : 'transparent',
                borderLeft:
                  activeSection === section.id
                    ? `2px solid ${colors.accentBlue}`
                    : '2px solid transparent',
              }}
            >
              <span
                style={{
                  color: activeSection === section.id ? colors.accentBlue : colors.textSecondary,
                }}
              >
                {section.icon}
              </span>
              <div>
                <div className="text-sm" style={{ color: colors.textBright }}>
                  {section.label}
                </div>
                <div className="text-xs" style={{ color: colors.textMuted }}>
                  {section.description}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header with Save Button */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: colors.border }}
        >
          <div>
            <h1 className="text-xl font-semibold" style={{ color: colors.textBright }}>
              {settingsSections.find((s) => s.id === activeSection)?.label}
            </h1>
            <p className="text-sm" style={{ color: colors.textSecondary }}>
              {settingsSections.find((s) => s.id === activeSection)?.description}
            </p>
          </div>
          {hasChanges && (
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 rounded transition-colors"
              style={{ backgroundColor: colors.accentGreen, color: colors.bgEditor }}
            >
              {saving ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Speichern...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Änderungen speichern
                </>
              )}
            </button>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">{renderContent()}</div>
      </div>
    </div>
  )
}
