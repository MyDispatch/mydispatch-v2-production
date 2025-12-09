'use client'

/**
 * NeXify AI Agenten Management
 *
 * Zentrale Verwaltung aller AI-Agenten im VS Code-Stil.
 * Hier können Agenten erstellt, konfiguriert und überwacht werden.
 */

import { useState } from 'react'
import {
  Bot,
  Plus,
  Search,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Trash2,
  Copy,
  Eye,
  Edit,
  Code,
  Zap,
  Brain,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Clock,
  MoreHorizontal,
  ChevronDown,
  Terminal,
  FileText,
  Database,
  Globe,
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

interface Agent {
  id: string
  name: string
  type: 'assistant' | 'analyst' | 'developer' | 'sales' | 'support' | 'custom'
  status: 'active' | 'paused' | 'error' | 'learning'
  model: string
  description: string
  tasksCompleted: number
  averageResponseTime: number
  successRate: number
  lastActive: string
  capabilities: string[]
  config: {
    temperature: number
    maxTokens: number
    vectorStore?: string
  }
}

const mockAgents: Agent[] = [
  {
    id: '1',
    name: 'Master IQ Orchestrator',
    type: 'assistant',
    status: 'active',
    model: 'gpt-4o',
    description: 'Zentrale KI-Intelligenz für Aufgabenverteilung und Orchestrierung',
    tasksCompleted: 1247,
    averageResponseTime: 2.3,
    successRate: 98.5,
    lastActive: 'vor 2 Minuten',
    capabilities: ['Task Routing', 'Agent Koordination', 'Workflow Management'],
    config: { temperature: 0.7, maxTokens: 4096, vectorStore: 'vs_693823...' },
  },
  {
    id: '2',
    name: 'Code Analyst',
    type: 'developer',
    status: 'active',
    model: 'gpt-4o',
    description: 'Analysiert und optimiert Quellcode',
    tasksCompleted: 532,
    averageResponseTime: 4.1,
    successRate: 95.2,
    lastActive: 'vor 5 Minuten',
    capabilities: ['Code Review', 'Refactoring', 'Bug Detection'],
    config: { temperature: 0.3, maxTokens: 8192 },
  },
  {
    id: '3',
    name: 'Sales Hunter',
    type: 'sales',
    status: 'active',
    model: 'gpt-4o-mini',
    description: 'Generiert und qualifiziert Leads automatisch',
    tasksCompleted: 892,
    averageResponseTime: 1.8,
    successRate: 87.3,
    lastActive: 'vor 1 Minute',
    capabilities: ['Lead Generation', 'Email Outreach', 'Qualification'],
    config: { temperature: 0.8, maxTokens: 2048 },
  },
  {
    id: '4',
    name: 'Support Bot',
    type: 'support',
    status: 'paused',
    model: 'gpt-4o-mini',
    description: 'Beantwortet Kundenanfragen automatisch',
    tasksCompleted: 2341,
    averageResponseTime: 0.9,
    successRate: 92.1,
    lastActive: 'vor 1 Stunde',
    capabilities: ['FAQ Handling', 'Ticket Triage', 'Escalation'],
    config: { temperature: 0.5, maxTokens: 1024 },
  },
  {
    id: '5',
    name: 'Data Analyst',
    type: 'analyst',
    status: 'learning',
    model: 'gpt-4o',
    description: 'Analysiert Geschäftsdaten und erstellt Reports',
    tasksCompleted: 156,
    averageResponseTime: 8.5,
    successRate: 94.8,
    lastActive: 'vor 15 Minuten',
    capabilities: ['Data Analysis', 'Report Generation', 'Insights'],
    config: { temperature: 0.2, maxTokens: 16384 },
  },
]

const agentTypes = [
  { id: 'assistant', label: 'Assistent', icon: <Bot size={16} />, color: colors.accentBlue },
  { id: 'analyst', label: 'Analyst', icon: <Brain size={16} />, color: colors.accentPurple },
  { id: 'developer', label: 'Entwickler', icon: <Code size={16} />, color: colors.accentGreen },
  { id: 'sales', label: 'Vertrieb', icon: <Zap size={16} />, color: colors.accentYellow },
  { id: 'support', label: 'Support', icon: <MessageSquare size={16} />, color: colors.accentOrange },
  { id: 'custom', label: 'Benutzerdefiniert', icon: <Settings size={16} />, color: colors.textSecondary },
]

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>(mockAgents)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  const filteredAgents = agents.filter((agent) => {
    const matchesSearch =
      agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = selectedType === 'all' || agent.type === selectedType
    return matchesSearch && matchesType
  })

  const getStatusColor = (status: Agent['status']) => {
    switch (status) {
      case 'active':
        return colors.accentGreen
      case 'paused':
        return colors.accentYellow
      case 'error':
        return colors.accentRed
      case 'learning':
        return colors.accentPurple
      default:
        return colors.textSecondary
    }
  }

  const getStatusLabel = (status: Agent['status']) => {
    switch (status) {
      case 'active':
        return 'Aktiv'
      case 'paused':
        return 'Pausiert'
      case 'error':
        return 'Fehler'
      case 'learning':
        return 'Lernt'
      default:
        return status
    }
  }

  const getTypeInfo = (type: Agent['type']) => {
    return agentTypes.find((t) => t.id === type) || agentTypes[5]
  }

  const toggleAgentStatus = (agentId: string) => {
    setAgents((prev) =>
      prev.map((agent) =>
        agent.id === agentId
          ? { ...agent, status: agent.status === 'active' ? 'paused' : 'active' }
          : agent
      )
    )
  }

  return (
    <div className="h-full flex" style={{ backgroundColor: colors.bgEditor }}>
      {/* Left Panel - Agent List */}
      <div
        className="w-80 flex flex-col border-r"
        style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
      >
        {/* Header */}
        <div className="p-4 border-b" style={{ borderColor: colors.border }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold" style={{ color: colors.textBright }}>
              AI Agenten
            </h2>
            <button
              onClick={() => setShowCreateModal(true)}
              className="p-2 rounded hover:bg-opacity-80 transition-colors"
              style={{ backgroundColor: colors.accentBlue }}
            >
              <Plus size={16} color={colors.textBright} />
            </button>
          </div>

          {/* Search */}
          <div
            className="flex items-center gap-2 px-3 py-2 rounded"
            style={{ backgroundColor: colors.bgInput }}
          >
            <Search size={14} style={{ color: colors.textSecondary }} />
            <input
              type="text"
              placeholder="Agent suchen..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-sm outline-none"
              style={{ color: colors.textPrimary }}
            />
          </div>

          {/* Type Filter */}
          <div className="flex flex-wrap gap-1 mt-3">
            <button
              onClick={() => setSelectedType('all')}
              className="px-2 py-1 text-xs rounded transition-colors"
              style={{
                backgroundColor: selectedType === 'all' ? colors.accentBlue : colors.bgInput,
                color: colors.textBright,
              }}
            >
              Alle
            </button>
            {agentTypes.slice(0, 4).map((type) => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className="px-2 py-1 text-xs rounded transition-colors flex items-center gap-1"
                style={{
                  backgroundColor: selectedType === type.id ? type.color : colors.bgInput,
                  color: colors.textBright,
                }}
              >
                {type.icon}
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Agent List */}
        <div className="flex-1 overflow-y-auto">
          {filteredAgents.map((agent) => {
            const typeInfo = getTypeInfo(agent.type)
            return (
              <div
                key={agent.id}
                onClick={() => setSelectedAgent(agent)}
                className="p-3 border-b cursor-pointer transition-colors"
                style={{
                  borderColor: colors.border,
                  backgroundColor:
                    selectedAgent?.id === agent.id ? colors.bgInput : 'transparent',
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: typeInfo.color + '20' }}
                  >
                    <Bot size={20} style={{ color: typeInfo.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-medium text-sm truncate"
                        style={{ color: colors.textBright }}
                      >
                        {agent.name}
                      </span>
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: getStatusColor(agent.status) }}
                      />
                    </div>
                    <p
                      className="text-xs mt-1 line-clamp-2"
                      style={{ color: colors.textSecondary }}
                    >
                      {agent.description}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className="text-xs px-1.5 py-0.5 rounded"
                        style={{ backgroundColor: typeInfo.color + '20', color: typeInfo.color }}
                      >
                        {typeInfo.label}
                      </span>
                      <span className="text-xs" style={{ color: colors.textMuted }}>
                        {agent.tasksCompleted} Aufgaben
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Stats Footer */}
        <div className="p-3 border-t" style={{ borderColor: colors.border }}>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-lg font-bold" style={{ color: colors.accentGreen }}>
                {agents.filter((a) => a.status === 'active').length}
              </div>
              <div className="text-xs" style={{ color: colors.textSecondary }}>
                Aktiv
              </div>
            </div>
            <div>
              <div className="text-lg font-bold" style={{ color: colors.accentYellow }}>
                {agents.filter((a) => a.status === 'paused').length}
              </div>
              <div className="text-xs" style={{ color: colors.textSecondary }}>
                Pausiert
              </div>
            </div>
            <div>
              <div className="text-lg font-bold" style={{ color: colors.textBright }}>
                {agents.reduce((sum, a) => sum + a.tasksCompleted, 0)}
              </div>
              <div className="text-xs" style={{ color: colors.textSecondary }}>
                Aufgaben
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Agent Details */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {selectedAgent ? (
          <>
            {/* Agent Header */}
            <div className="p-6 border-b" style={{ borderColor: colors.border }}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: getTypeInfo(selectedAgent.type).color + '20' }}
                  >
                    <Bot size={32} style={{ color: getTypeInfo(selectedAgent.type).color }} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold" style={{ color: colors.textBright }}>
                      {selectedAgent.name}
                    </h1>
                    <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                      {selectedAgent.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <span
                        className="flex items-center gap-1 text-xs px-2 py-1 rounded"
                        style={{
                          backgroundColor: getStatusColor(selectedAgent.status) + '20',
                          color: getStatusColor(selectedAgent.status),
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: getStatusColor(selectedAgent.status) }}
                        />
                        {getStatusLabel(selectedAgent.status)}
                      </span>
                      <span className="text-xs" style={{ color: colors.textMuted }}>
                        Modell: {selectedAgent.model}
                      </span>
                      <span className="text-xs" style={{ color: colors.textMuted }}>
                        Zuletzt aktiv: {selectedAgent.lastActive}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleAgentStatus(selectedAgent.id)}
                    className="flex items-center gap-2 px-3 py-2 rounded transition-colors"
                    style={{
                      backgroundColor:
                        selectedAgent.status === 'active' ? colors.accentYellow : colors.accentGreen,
                      color: colors.bgEditor,
                    }}
                  >
                    {selectedAgent.status === 'active' ? (
                      <>
                        <Pause size={14} /> Pausieren
                      </>
                    ) : (
                      <>
                        <Play size={14} /> Starten
                      </>
                    )}
                  </button>
                  <button
                    className="p-2 rounded transition-colors"
                    style={{ backgroundColor: colors.bgInput }}
                  >
                    <RefreshCw size={16} style={{ color: colors.textSecondary }} />
                  </button>
                  <button
                    className="p-2 rounded transition-colors"
                    style={{ backgroundColor: colors.bgInput }}
                  >
                    <Settings size={16} style={{ color: colors.textSecondary }} />
                  </button>
                  <button
                    className="p-2 rounded transition-colors"
                    style={{ backgroundColor: colors.bgInput }}
                  >
                    <MoreHorizontal size={16} style={{ color: colors.textSecondary }} />
                  </button>
                </div>
              </div>
            </div>

            {/* Agent Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-3 gap-6">
                {/* Performance Stats */}
                <div
                  className="col-span-2 rounded-lg p-4 border"
                  style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
                >
                  <h3 className="font-semibold mb-4" style={{ color: colors.textBright }}>
                    Performance
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div
                      className="p-4 rounded-lg"
                      style={{ backgroundColor: colors.bgInput }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 size={16} style={{ color: colors.accentGreen }} />
                        <span className="text-xs" style={{ color: colors.textSecondary }}>
                          Abgeschlossen
                        </span>
                      </div>
                      <div className="text-2xl font-bold" style={{ color: colors.textBright }}>
                        {selectedAgent.tasksCompleted.toLocaleString()}
                      </div>
                      <div className="text-xs" style={{ color: colors.textMuted }}>
                        Aufgaben
                      </div>
                    </div>
                    <div
                      className="p-4 rounded-lg"
                      style={{ backgroundColor: colors.bgInput }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Clock size={16} style={{ color: colors.accentBlue }} />
                        <span className="text-xs" style={{ color: colors.textSecondary }}>
                          Antwortzeit
                        </span>
                      </div>
                      <div className="text-2xl font-bold" style={{ color: colors.textBright }}>
                        {selectedAgent.averageResponseTime}s
                      </div>
                      <div className="text-xs" style={{ color: colors.textMuted }}>
                        Durchschnitt
                      </div>
                    </div>
                    <div
                      className="p-4 rounded-lg"
                      style={{ backgroundColor: colors.bgInput }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Zap size={16} style={{ color: colors.accentYellow }} />
                        <span className="text-xs" style={{ color: colors.textSecondary }}>
                          Erfolgsrate
                        </span>
                      </div>
                      <div className="text-2xl font-bold" style={{ color: colors.textBright }}>
                        {selectedAgent.successRate}%
                      </div>
                      <div className="text-xs" style={{ color: colors.textMuted }}>
                        Erfolg
                      </div>
                    </div>
                  </div>
                </div>

                {/* Capabilities */}
                <div
                  className="rounded-lg p-4 border"
                  style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
                >
                  <h3 className="font-semibold mb-4" style={{ color: colors.textBright }}>
                    Fähigkeiten
                  </h3>
                  <div className="space-y-2">
                    {selectedAgent.capabilities.map((cap, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-3 py-2 rounded"
                        style={{ backgroundColor: colors.bgInput }}
                      >
                        <Zap size={12} style={{ color: colors.accentGreen }} />
                        <span className="text-sm" style={{ color: colors.textPrimary }}>
                          {cap}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Configuration */}
                <div
                  className="col-span-2 rounded-lg p-4 border"
                  style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
                >
                  <h3 className="font-semibold mb-4" style={{ color: colors.textBright }}>
                    Konfiguration
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div
                      className="p-3 rounded"
                      style={{ backgroundColor: colors.bgInput }}
                    >
                      <div className="text-xs mb-1" style={{ color: colors.textSecondary }}>
                        Temperature
                      </div>
                      <div className="flex items-center gap-2">
                        <div
                          className="flex-1 h-2 rounded-full"
                          style={{ backgroundColor: colors.border }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${selectedAgent.config.temperature * 100}%`,
                              backgroundColor: colors.accentBlue,
                            }}
                          />
                        </div>
                        <span className="text-sm font-mono" style={{ color: colors.textBright }}>
                          {selectedAgent.config.temperature}
                        </span>
                      </div>
                    </div>
                    <div
                      className="p-3 rounded"
                      style={{ backgroundColor: colors.bgInput }}
                    >
                      <div className="text-xs mb-1" style={{ color: colors.textSecondary }}>
                        Max Tokens
                      </div>
                      <div className="text-sm font-mono" style={{ color: colors.textBright }}>
                        {selectedAgent.config.maxTokens.toLocaleString()}
                      </div>
                    </div>
                    {selectedAgent.config.vectorStore && (
                      <div
                        className="p-3 rounded col-span-2"
                        style={{ backgroundColor: colors.bgInput }}
                      >
                        <div className="text-xs mb-1" style={{ color: colors.textSecondary }}>
                          Vector Store
                        </div>
                        <div
                          className="text-sm font-mono flex items-center gap-2"
                          style={{ color: colors.textBright }}
                        >
                          <Database size={14} style={{ color: colors.accentPurple }} />
                          {selectedAgent.config.vectorStore}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div
                  className="rounded-lg p-4 border"
                  style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
                >
                  <h3 className="font-semibold mb-4" style={{ color: colors.textBright }}>
                    Aktionen
                  </h3>
                  <div className="space-y-2">
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2 rounded transition-colors text-left"
                      style={{ backgroundColor: colors.bgInput }}
                    >
                      <Terminal size={14} style={{ color: colors.accentGreen }} />
                      <span className="text-sm" style={{ color: colors.textPrimary }}>
                        Konsole öffnen
                      </span>
                    </button>
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2 rounded transition-colors text-left"
                      style={{ backgroundColor: colors.bgInput }}
                    >
                      <FileText size={14} style={{ color: colors.accentBlue }} />
                      <span className="text-sm" style={{ color: colors.textPrimary }}>
                        Logs anzeigen
                      </span>
                    </button>
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2 rounded transition-colors text-left"
                      style={{ backgroundColor: colors.bgInput }}
                    >
                      <Copy size={14} style={{ color: colors.accentYellow }} />
                      <span className="text-sm" style={{ color: colors.textPrimary }}>
                        Duplizieren
                      </span>
                    </button>
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2 rounded transition-colors text-left"
                      style={{ backgroundColor: colors.bgInput }}
                    >
                      <Globe size={14} style={{ color: colors.accentPurple }} />
                      <span className="text-sm" style={{ color: colors.textPrimary }}>
                        API Endpunkt
                      </span>
                    </button>
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2 rounded transition-colors text-left"
                      style={{ backgroundColor: colors.accentRed + '20' }}
                    >
                      <Trash2 size={14} style={{ color: colors.accentRed }} />
                      <span className="text-sm" style={{ color: colors.accentRed }}>
                        Agent löschen
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Bot size={64} style={{ color: colors.textSecondary }} className="mx-auto mb-4" />
              <h2 className="text-lg font-semibold mb-2" style={{ color: colors.textBright }}>
                Kein Agent ausgewählt
              </h2>
              <p className="text-sm" style={{ color: colors.textSecondary }}>
                Wählen Sie einen Agenten aus der Liste oder erstellen Sie einen neuen.
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-4 flex items-center gap-2 px-4 py-2 rounded mx-auto transition-colors"
                style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
              >
                <Plus size={16} />
                Neuen Agenten erstellen
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Modal (placeholder) */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div
            className="w-[600px] max-h-[80vh] rounded-lg overflow-hidden"
            style={{ backgroundColor: colors.bgSidebar }}
          >
            <div
              className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: colors.border }}
            >
              <h2 className="font-semibold" style={{ color: colors.textBright }}>
                Neuen Agenten erstellen
              </h2>
              <button onClick={() => setShowCreateModal(false)}>
                <ChevronDown size={16} style={{ color: colors.textSecondary }} />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                    Name
                  </label>
                  <input
                    type="text"
                    placeholder="z.B. Support Assistant"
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
                    Typ
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {agentTypes.map((type) => (
                      <button
                        key={type.id}
                        className="flex items-center gap-2 px-3 py-2 rounded transition-colors"
                        style={{ backgroundColor: colors.bgInput }}
                      >
                        {type.icon}
                        <span className="text-sm" style={{ color: colors.textPrimary }}>
                          {type.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm mb-2" style={{ color: colors.textSecondary }}>
                    Beschreibung
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Was soll dieser Agent tun?"
                    className="w-full px-3 py-2 rounded outline-none text-sm resize-none"
                    style={{
                      backgroundColor: colors.bgInput,
                      color: colors.textPrimary,
                      border: `1px solid ${colors.border}`,
                    }}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded text-sm"
                  style={{ backgroundColor: colors.bgInput, color: colors.textSecondary }}
                >
                  Abbrechen
                </button>
                <button
                  className="px-4 py-2 rounded text-sm"
                  style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
                >
                  Erstellen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
