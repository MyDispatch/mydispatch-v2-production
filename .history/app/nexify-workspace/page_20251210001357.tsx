'use client'

/**
 * NeXify Workspace - Main Page
 *
 * Persönlicher Arbeitsplatz für NeXify Unternehmensführung.
 * VS Code-inspiriertes Design mit dezenten, professionellen Farben.
 */

import { useState, useEffect } from 'react'
import {
  Folder,
  FileText,
  Bot,
  Users,
  CreditCard,
  BarChart3,
  Settings,
  Search,
  Bell,
  Terminal,
  ChevronRight,
  ChevronDown,
  Play,
  RefreshCw,
  Plus,
  MoreHorizontal,
  X,
  Maximize2,
  Minus,
  GitBranch,
  Cloud,
  CheckCircle2,
  AlertCircle,
  Building2,
  Briefcase,
  Receipt,
  Package,
  Zap,
  Eye,
} from 'lucide-react'

// ==========================================
// VS Code Design Tokens
// ==========================================
const vscodeColors = {
  // Background colors
  bgEditor: '#1e1e1e',
  bgSidebar: '#252526',
  bgActivityBar: '#333333',
  bgTab: '#2d2d2d',
  bgTabActive: '#1e1e1e',
  bgTitleBar: '#3c3c3c',
  bgPanel: '#1e1e1e',
  bgInput: '#3c3c3c',
  bgHover: '#2a2d2e',
  bgSelected: '#094771',

  // Text colors
  textPrimary: '#cccccc',
  textSecondary: '#858585',
  textMuted: '#6e6e6e',
  textBright: '#ffffff',

  // Accent colors
  accentBlue: '#007acc',
  accentGreen: '#4ec9b0',
  accentYellow: '#dcdcaa',
  accentOrange: '#ce9178',
  accentPurple: '#c586c0',
  accentRed: '#f14c4c',

  // Border colors
  border: '#3c3c3c',
  borderActive: '#007acc',
}

// ==========================================
// Types
// ==========================================
interface SidebarItem {
  id: string
  label: string
  icon: React.ReactNode
  badge?: number
  children?: SidebarItem[]
  active?: boolean
}

interface TabItem {
  id: string
  label: string
  icon: React.ReactNode
  closeable?: boolean
}

interface AgentStatus {
  name: string
  status: 'online' | 'busy' | 'offline' | 'error'
  lastActivity: string
  tasks: number
}

interface Project {
  id: string
  name: string
  client: string
  status: 'active' | 'completed' | 'paused'
  progress: number
  dueDate: string
}

// ==========================================
// Activity Bar Component
// ==========================================
function ActivityBar({
  activeItem,
  onSelect,
}: {
  activeItem: string
  onSelect: (id: string) => void
}) {
  const items = [
    { id: 'explorer', icon: <FileText size={24} />, label: 'Explorer' },
    { id: 'search', icon: <Search size={24} />, label: 'Suche' },
    { id: 'agents', icon: <Bot size={24} />, label: 'AI Agenten' },
    { id: 'projects', icon: <Briefcase size={24} />, label: 'Projekte' },
    { id: 'customers', icon: <Users size={24} />, label: 'Kunden' },
    { id: 'offers', icon: <Receipt size={24} />, label: 'Angebote' },
    { id: 'accounting', icon: <CreditCard size={24} />, label: 'Buchhaltung' },
    { id: 'analytics', icon: <BarChart3 size={24} />, label: 'Analytics' },
  ]

  return (
    <div
      className="w-12 flex flex-col items-center py-2 border-r"
      style={{ backgroundColor: vscodeColors.bgActivityBar, borderColor: vscodeColors.border }}
    >
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item.id)}
          className="w-12 h-12 flex items-center justify-center relative group transition-colors"
          style={{
            color: activeItem === item.id ? vscodeColors.textBright : vscodeColors.textSecondary,
            borderLeft:
              activeItem === item.id
                ? `2px solid ${vscodeColors.accentBlue}`
                : '2px solid transparent',
          }}
          title={item.label}
        >
          {item.icon}
          <span
            className="absolute left-14 px-2 py-1 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap"
            style={{ backgroundColor: vscodeColors.bgInput, color: vscodeColors.textPrimary }}
          >
            {item.label}
          </span>
        </button>
      ))}
      <div className="flex-1" />
      <button
        className="w-12 h-12 flex items-center justify-center"
        style={{ color: vscodeColors.textSecondary }}
        title="Einstellungen"
      >
        <Settings size={24} />
      </button>
    </div>
  )
}

// ==========================================
// Sidebar Panel Component
// ==========================================
function SidebarPanel({ activeSection }: { activeSection: string }) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(['agents', 'projects']))

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedItems)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedItems(newExpanded)
  }

  const getSectionTitle = () => {
    const titles: Record<string, string> = {
      explorer: 'EXPLORER',
      search: 'SUCHE',
      agents: 'AI AGENTEN',
      projects: 'PROJEKTE',
      customers: 'KUNDEN',
      offers: 'ANGEBOTE',
      accounting: 'BUCHHALTUNG',
      analytics: 'ANALYTICS',
    }
    return titles[activeSection] || 'EXPLORER'
  }

  const renderAgentsSection = () => (
    <div className="p-2">
      <div
        className="flex items-center gap-2 px-2 py-1 cursor-pointer hover:bg-[#2a2d2e] rounded"
        onClick={() => toggleExpand('master')}
      >
        {expandedItems.has('master') ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        <Bot size={16} style={{ color: vscodeColors.accentBlue }} />
        <span className="text-sm">Master IQ (L0)</span>
        <span className="ml-auto w-2 h-2 rounded-full bg-green-500" title="Online" />
      </div>
      {expandedItems.has('master') && (
        <div className="ml-6 border-l" style={{ borderColor: vscodeColors.border }}>
          {[
            { name: 'nexifyai-agent', level: 'L1', status: 'online' },
            { name: 'master-bot', level: 'L1', status: 'busy' },
            { name: 'quality-bot', level: 'L2', status: 'online' },
            { name: 'system-bot', level: 'L2', status: 'online' },
            { name: 'prompt-optimization-bot', level: 'L3', status: 'offline' },
          ].map((agent) => (
            <div
              key={agent.name}
              className="flex items-center gap-2 px-2 py-1 ml-2 hover:bg-[#2a2d2e] rounded cursor-pointer"
            >
              <Bot size={14} style={{ color: vscodeColors.textSecondary }} />
              <span className="text-xs">{agent.name}</span>
              <span className="text-xs ml-auto" style={{ color: vscodeColors.textMuted }}>
                {agent.level}
              </span>
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    agent.status === 'online'
                      ? '#4ec9b0'
                      : agent.status === 'busy'
                      ? '#dcdcaa'
                      : '#6e6e6e',
                }}
              />
            </div>
          ))}
        </div>
      )}

      <div
        className="flex items-center gap-2 px-2 py-1 mt-2 cursor-pointer hover:bg-[#2a2d2e] rounded"
        onClick={() => toggleExpand('chatbots')}
      >
        {expandedItems.has('chatbots') ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        <Users size={16} style={{ color: vscodeColors.accentGreen }} />
        <span className="text-sm">Chatbots (L3)</span>
      </div>
      {expandedItems.has('chatbots') && (
        <div className="ml-6 border-l" style={{ borderColor: vscodeColors.border }}>
          {[
            'IntelligentChatbot',
            'CustomerHelpBot',
            'DriverHelpBot',
            'DashboardHelpBot',
            'LeadChatWidget',
          ].map((bot) => (
            <div
              key={bot}
              className="flex items-center gap-2 px-2 py-1 ml-2 hover:bg-[#2a2d2e] rounded cursor-pointer"
            >
              <Bot size={14} style={{ color: vscodeColors.textSecondary }} />
              <span className="text-xs">{bot}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  const renderProjectsSection = () => (
    <div className="p-2">
      <div className="flex items-center justify-between px-2 mb-2">
        <span className="text-xs" style={{ color: vscodeColors.textMuted }}>
          Aktive Projekte
        </span>
        <button className="p-1 hover:bg-[#2a2d2e] rounded">
          <Plus size={14} />
        </button>
      </div>
      {[
        { name: 'MyDispatch v2.0', client: 'Intern', status: 'active', progress: 85 },
        { name: 'AI Agent Integration', client: 'Intern', status: 'active', progress: 60 },
        { name: 'Kundenportal Redesign', client: 'TaxiMünchen', status: 'paused', progress: 30 },
      ].map((project) => (
        <div
          key={project.name}
          className="px-2 py-2 hover:bg-[#2a2d2e] rounded cursor-pointer mb-1"
        >
          <div className="flex items-center gap-2">
            <Folder size={14} style={{ color: vscodeColors.accentYellow }} />
            <span className="text-sm">{project.name}</span>
          </div>
          <div className="flex items-center gap-2 mt-1 ml-5">
            <span className="text-xs" style={{ color: vscodeColors.textMuted }}>
              {project.client}
            </span>
            <div
              className="flex-1 h-1 rounded-full ml-2"
              style={{ backgroundColor: vscodeColors.bgInput }}
            >
              <div
                className="h-1 rounded-full transition-all"
                style={{
                  width: `${project.progress}%`,
                  backgroundColor:
                    project.status === 'active' ? vscodeColors.accentBlue : vscodeColors.textMuted,
                }}
              />
            </div>
            <span className="text-xs" style={{ color: vscodeColors.textMuted }}>
              {project.progress}%
            </span>
          </div>
        </div>
      ))}
    </div>
  )

  const renderOffersSection = () => (
    <div className="p-2">
      <div className="flex items-center justify-between px-2 mb-2">
        <span className="text-xs" style={{ color: vscodeColors.textMuted }}>
          Offene Angebote
        </span>
        <button className="p-1 hover:bg-[#2a2d2e] rounded">
          <Plus size={14} />
        </button>
      </div>
      {[
        { id: 'ANG-2025-001', client: 'TaxiBerlin GmbH', amount: '4.500€', status: 'pending' },
        { id: 'ANG-2025-002', client: 'Chauffeur Express', amount: '12.000€', status: 'sent' },
        { id: 'ANG-2025-003', client: 'MietwagenPlus', amount: '8.750€', status: 'draft' },
      ].map((offer) => (
        <div key={offer.id} className="px-2 py-2 hover:bg-[#2a2d2e] rounded cursor-pointer mb-1">
          <div className="flex items-center gap-2">
            <Receipt size={14} style={{ color: vscodeColors.accentOrange }} />
            <span className="text-sm">{offer.id}</span>
            <span className="ml-auto text-sm font-medium">{offer.amount}</span>
          </div>
          <div className="flex items-center gap-2 mt-1 ml-5">
            <span className="text-xs" style={{ color: vscodeColors.textMuted }}>
              {offer.client}
            </span>
            <span
              className="ml-auto text-xs px-1.5 py-0.5 rounded"
              style={{
                backgroundColor:
                  offer.status === 'sent'
                    ? '#094771'
                    : offer.status === 'pending'
                    ? '#5a3d00'
                    : vscodeColors.bgInput,
                color: vscodeColors.textPrimary,
              }}
            >
              {offer.status === 'sent'
                ? 'Gesendet'
                : offer.status === 'pending'
                ? 'Ausstehend'
                : 'Entwurf'}
            </span>
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div
      className="w-60 flex flex-col border-r overflow-hidden"
      style={{ backgroundColor: vscodeColors.bgSidebar, borderColor: vscodeColors.border }}
    >
      {/* Section Header */}
      <div
        className="h-8 flex items-center px-4 text-xs font-medium border-b"
        style={{ color: vscodeColors.textSecondary, borderColor: vscodeColors.border }}
      >
        {getSectionTitle()}
      </div>

      {/* Section Content */}
      <div className="flex-1 overflow-auto">
        {activeSection === 'agents' && renderAgentsSection()}
        {activeSection === 'projects' && renderProjectsSection()}
        {activeSection === 'offers' && renderOffersSection()}
        {activeSection === 'explorer' && (
          <div className="p-2">
            <div className="flex items-center gap-2 px-2 py-1 cursor-pointer hover:bg-[#2a2d2e] rounded">
              <ChevronDown size={16} />
              <Folder size={16} style={{ color: vscodeColors.accentYellow }} />
              <span className="text-sm">nexify-workspace</span>
            </div>
            <div className="ml-4">
              {['agents/', 'projects/', 'offers/', 'customers/', 'accounting/', 'config/'].map(
                (folder) => (
                  <div
                    key={folder}
                    className="flex items-center gap-2 px-2 py-1 hover:bg-[#2a2d2e] rounded cursor-pointer"
                  >
                    <ChevronRight size={14} />
                    <Folder size={14} style={{ color: vscodeColors.accentYellow }} />
                    <span className="text-xs">{folder}</span>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ==========================================
// Tab Bar Component
// ==========================================
function TabBar({
  tabs,
  activeTab,
  onSelect,
  onClose,
}: {
  tabs: TabItem[]
  activeTab: string
  onSelect: (id: string) => void
  onClose: (id: string) => void
}) {
  return (
    <div
      className="h-9 flex items-center border-b overflow-x-auto"
      style={{ backgroundColor: vscodeColors.bgTab, borderColor: vscodeColors.border }}
    >
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className="h-full flex items-center gap-2 px-3 cursor-pointer group border-r"
          style={{
            backgroundColor: activeTab === tab.id ? vscodeColors.bgTabActive : 'transparent',
            borderColor: vscodeColors.border,
            borderTop:
              activeTab === tab.id
                ? `1px solid ${vscodeColors.accentBlue}`
                : '1px solid transparent',
          }}
          onClick={() => onSelect(tab.id)}
        >
          {tab.icon}
          <span
            className="text-sm"
            style={{
              color: activeTab === tab.id ? vscodeColors.textPrimary : vscodeColors.textSecondary,
            }}
          >
            {tab.label}
          </span>
          {tab.closeable !== false && (
            <button
              className="p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-[#3c3c3c]"
              onClick={(e) => {
                e.stopPropagation()
                onClose(tab.id)
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      ))}
    </div>
  )
}

// ==========================================
// Main Editor Area Component
// ==========================================
function EditorArea({ activeTab }: { activeTab: string }) {
  if (activeTab === 'dashboard') {
    return <DashboardContent />
  }
  if (activeTab === 'agents') {
    return <AgentsContent />
  }
  if (activeTab === 'terminal') {
    return <TerminalContent />
  }
  return <WelcomeContent />
}

// ==========================================
// Dashboard Content
// ==========================================
function DashboardContent() {
  return (
    <div className="flex-1 p-6 overflow-auto">
      <h1 className="text-2xl font-semibold mb-6" style={{ color: vscodeColors.textBright }}>
        NeXify Workspace Dashboard
      </h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          {
            label: 'Aktive Agenten',
            value: '14/14',
            icon: <Bot size={20} />,
            color: vscodeColors.accentGreen,
          },
          {
            label: 'Offene Tasks',
            value: '23',
            icon: <Package size={20} />,
            color: vscodeColors.accentBlue,
          },
          {
            label: 'Offene Angebote',
            value: '8',
            icon: <Receipt size={20} />,
            color: vscodeColors.accentOrange,
          },
          {
            label: 'Monats-Umsatz',
            value: '45.230€',
            icon: <CreditCard size={20} />,
            color: vscodeColors.accentPurple,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="p-4 rounded-lg border"
            style={{ backgroundColor: vscodeColors.bgSidebar, borderColor: vscodeColors.border }}
          >
            <div className="flex items-center justify-between mb-2">
              <span style={{ color: stat.color }}>{stat.icon}</span>
              <span className="text-2xl font-bold" style={{ color: vscodeColors.textBright }}>
                {stat.value}
              </span>
            </div>
            <span className="text-sm" style={{ color: vscodeColors.textSecondary }}>
              {stat.label}
            </span>
          </div>
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div
          className="rounded-lg border p-4"
          style={{ backgroundColor: vscodeColors.bgSidebar, borderColor: vscodeColors.border }}
        >
          <h2 className="text-lg font-medium mb-4" style={{ color: vscodeColors.textBright }}>
            Letzte Aktivitäten
          </h2>
          <div className="space-y-3">
            {[
              {
                time: '12:45',
                agent: 'quality-bot',
                action: 'Code Review abgeschlossen',
                status: 'success',
              },
              {
                time: '12:32',
                agent: 'nexifyai-agent',
                action: 'Feature implementiert',
                status: 'success',
              },
              { time: '12:15', agent: 'master-bot', action: 'Task zugewiesen', status: 'info' },
              { time: '11:58', agent: 'system-bot', action: 'Bug Fix deployed', status: 'success' },
              {
                time: '11:30',
                agent: 'lead-chatbot',
                action: 'Neuer Lead erfasst',
                status: 'info',
              },
            ].map((activity, i) => (
              <div
                key={i}
                className="flex items-center gap-3 py-2 border-b"
                style={{ borderColor: vscodeColors.border }}
              >
                <span className="text-xs w-12" style={{ color: vscodeColors.textMuted }}>
                  {activity.time}
                </span>
                <Bot size={14} style={{ color: vscodeColors.accentGreen }} />
                <span className="text-sm flex-1">{activity.agent}</span>
                <span className="text-xs" style={{ color: vscodeColors.textSecondary }}>
                  {activity.action}
                </span>
                {activity.status === 'success' && (
                  <CheckCircle2 size={14} style={{ color: vscodeColors.accentGreen }} />
                )}
                {activity.status === 'info' && (
                  <Zap size={14} style={{ color: vscodeColors.accentBlue }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div
          className="rounded-lg border p-4"
          style={{ backgroundColor: vscodeColors.bgSidebar, borderColor: vscodeColors.border }}
        >
          <h2 className="text-lg font-medium mb-4" style={{ color: vscodeColors.textBright }}>
            Schnellaktionen
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Neuer Task', icon: <Plus size={18} />, color: vscodeColors.accentBlue },
              {
                label: 'Neues Angebot',
                icon: <Receipt size={18} />,
                color: vscodeColors.accentOrange,
              },
              { label: 'Agent starten', icon: <Play size={18} />, color: vscodeColors.accentGreen },
              {
                label: 'Sync Vector Store',
                icon: <RefreshCw size={18} />,
                color: vscodeColors.accentPurple,
              },
              {
                label: 'Health Check',
                icon: <CheckCircle2 size={18} />,
                color: vscodeColors.accentGreen,
              },
              {
                label: 'Analytics öffnen',
                icon: <BarChart3 size={18} />,
                color: vscodeColors.accentYellow,
              },
            ].map((action) => (
              <button
                key={action.label}
                className="flex items-center gap-3 p-3 rounded border transition-colors hover:bg-[#2a2d2e]"
                style={{ borderColor: vscodeColors.border }}
              >
                <span style={{ color: action.color }}>{action.icon}</span>
                <span className="text-sm">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// Agents Content
// ==========================================
function AgentsContent() {
  const agents: AgentStatus[] = [
    { name: 'Master IQ', status: 'online', lastActivity: 'vor 2 Min', tasks: 12 },
    { name: 'NeXifyAI Agent', status: 'busy', lastActivity: 'aktiv', tasks: 3 },
    { name: 'Quality Bot', status: 'online', lastActivity: 'vor 5 Min', tasks: 5 },
    { name: 'System Bot', status: 'online', lastActivity: 'vor 10 Min', tasks: 2 },
    { name: 'Prompt Optimization Bot', status: 'offline', lastActivity: 'vor 2 Std', tasks: 0 },
  ]

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold" style={{ color: vscodeColors.textBright }}>
          AI Agenten Übersicht
        </h1>
        <div className="flex gap-2">
          <button
            className="px-3 py-1.5 rounded text-sm flex items-center gap-2"
            style={{ backgroundColor: vscodeColors.accentBlue, color: vscodeColors.textBright }}
          >
            <RefreshCw size={14} /> Health Check
          </button>
          <button
            className="px-3 py-1.5 rounded text-sm flex items-center gap-2 border"
            style={{ borderColor: vscodeColors.border }}
          >
            <Settings size={14} /> Konfiguration
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {agents.map((agent) => (
          <div
            key={agent.name}
            className="p-4 rounded-lg border flex items-center gap-4"
            style={{ backgroundColor: vscodeColors.bgSidebar, borderColor: vscodeColors.border }}
          >
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: vscodeColors.bgInput }}
            >
              <Bot size={20} style={{ color: vscodeColors.accentBlue }} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium" style={{ color: vscodeColors.textBright }}>
                  {agent.name}
                </span>
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor:
                      agent.status === 'online'
                        ? vscodeColors.accentGreen
                        : agent.status === 'busy'
                        ? vscodeColors.accentYellow
                        : vscodeColors.textMuted,
                  }}
                />
                <span className="text-xs" style={{ color: vscodeColors.textMuted }}>
                  {agent.status === 'online'
                    ? 'Bereit'
                    : agent.status === 'busy'
                    ? 'Beschäftigt'
                    : 'Offline'}
                </span>
              </div>
              <span className="text-sm" style={{ color: vscodeColors.textSecondary }}>
                Letzte Aktivität: {agent.lastActivity} · {agent.tasks} aktive Tasks
              </span>
            </div>
            <div className="flex gap-2">
              <button className="p-2 rounded hover:bg-[#2a2d2e]" title="Details anzeigen">
                <Eye size={16} />
              </button>
              <button className="p-2 rounded hover:bg-[#2a2d2e]" title="Konfigurieren">
                <Settings size={16} />
              </button>
              <button className="p-2 rounded hover:bg-[#2a2d2e]" title="Starten/Stoppen">
                <Play size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ==========================================
// Terminal Content
// ==========================================
function TerminalContent() {
  return (
    <div className="flex-1 flex flex-col" style={{ backgroundColor: vscodeColors.bgPanel }}>
      <div
        className="h-8 flex items-center px-4 border-b"
        style={{ borderColor: vscodeColors.border }}
      >
        <span className="text-xs" style={{ color: vscodeColors.textSecondary }}>
          TERMINAL
        </span>
        <span
          className="ml-4 text-xs px-2 py-0.5 rounded"
          style={{ backgroundColor: vscodeColors.bgInput }}
        >
          NeXifyAI Shell
        </span>
      </div>
      <div className="flex-1 p-4 font-mono text-sm overflow-auto">
        <div style={{ color: vscodeColors.accentGreen }}>nexify@master-iq:~$</div>
        <div className="mt-2">
          <span style={{ color: vscodeColors.textSecondary }}>NeXifyAI Master IQ v1.0.0</span>
        </div>
        <div className="mt-1">
          <span style={{ color: vscodeColors.textSecondary }}>
            Agenten: 14 registriert · 13 online · 1 offline
          </span>
        </div>
        <div className="mt-1">
          <span style={{ color: vscodeColors.textSecondary }}>
            Tasks: 23 pending · 156 completed heute
          </span>
        </div>
        <div className="mt-4" style={{ color: vscodeColors.accentGreen }}>
          nexify@master-iq:~$ <span className="animate-pulse">_</span>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// Welcome Content
// ==========================================
function WelcomeContent() {
  return (
    <div
      className="flex-1 flex items-center justify-center"
      style={{ backgroundColor: vscodeColors.bgEditor }}
    >
      <div className="text-center max-w-lg">
        <div
          className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center"
          style={{ backgroundColor: vscodeColors.bgSidebar }}
        >
          <Zap size={32} style={{ color: vscodeColors.accentBlue }} />
        </div>
        <h1 className="text-3xl font-semibold mb-2" style={{ color: vscodeColors.textBright }}>
          NeXify Workspace
        </h1>
        <p className="text-lg mb-6" style={{ color: vscodeColors.textSecondary }}>
          Ihr persönlicher Arbeitsplatz für AI-Agenten, Projekte und Unternehmensverwaltung
        </p>
        <div className="flex justify-center gap-3">
          <button
            className="px-4 py-2 rounded text-sm flex items-center gap-2"
            style={{ backgroundColor: vscodeColors.accentBlue, color: vscodeColors.textBright }}
          >
            <Play size={16} /> Dashboard öffnen
          </button>
          <button
            className="px-4 py-2 rounded text-sm flex items-center gap-2 border"
            style={{ borderColor: vscodeColors.border }}
          >
            <FileText size={16} /> Dokumentation
          </button>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// Status Bar Component
// ==========================================
function StatusBar() {
  return (
    <div
      className="h-6 flex items-center px-2 text-xs border-t"
      style={{ backgroundColor: vscodeColors.accentBlue, borderColor: vscodeColors.border }}
    >
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1">
          <GitBranch size={12} /> main
        </span>
        <span className="flex items-center gap-1">
          <Cloud size={12} /> Verbunden
        </span>
        <span className="flex items-center gap-1">
          <CheckCircle2 size={12} /> 14 Agenten online
        </span>
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-4">
        <span>UTF-8</span>
        <span>NeXifyAI v1.0.0</span>
        <span className="flex items-center gap-1">
          <Bell size={12} /> 3
        </span>
      </div>
    </div>
  )
}

// ==========================================
// Main Component
// ==========================================
export default function NexifyWorkspacePage() {
  const [activeSection, setActiveSection] = useState('agents')
  const [activeTab, setActiveTab] = useState('dashboard')
  const [tabs, setTabs] = useState<TabItem[]>([
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 size={14} />, closeable: false },
    { id: 'agents', label: 'AI Agenten', icon: <Bot size={14} /> },
    { id: 'terminal', label: 'Terminal', icon: <Terminal size={14} /> },
  ])

  const handleCloseTab = (id: string) => {
    setTabs(tabs.filter((t) => t.id !== id))
    if (activeTab === id && tabs.length > 1) {
      setActiveTab(tabs[0].id)
    }
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Title Bar */}
      <div
        className="h-8 flex items-center px-4 border-b"
        style={{ backgroundColor: vscodeColors.bgTitleBar, borderColor: vscodeColors.border }}
      >
        <div className="flex items-center gap-2">
          <Zap size={14} style={{ color: vscodeColors.accentBlue }} />
          <span className="text-sm font-medium">NeXify Workspace</span>
        </div>
        <div className="flex-1 flex justify-center">
          <div
            className="px-3 py-1 rounded flex items-center gap-2 text-sm"
            style={{ backgroundColor: vscodeColors.bgInput }}
          >
            <Search size={12} />
            <span style={{ color: vscodeColors.textMuted }}>Suche... (Strg+P)</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1 hover:bg-[#3c3c3c] rounded">
            <Minus size={14} />
          </button>
          <button className="p-1 hover:bg-[#3c3c3c] rounded">
            <Maximize2 size={14} />
          </button>
          <button className="p-1 hover:bg-red-600 rounded">
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Activity Bar */}
        <ActivityBar activeItem={activeSection} onSelect={setActiveSection} />

        {/* Sidebar Panel */}
        <SidebarPanel activeSection={activeSection} />

        {/* Editor Area */}
        <div className="flex-1 flex flex-col">
          <TabBar
            tabs={tabs}
            activeTab={activeTab}
            onSelect={setActiveTab}
            onClose={handleCloseTab}
          />
          <EditorArea activeTab={activeTab} />
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  )
}
