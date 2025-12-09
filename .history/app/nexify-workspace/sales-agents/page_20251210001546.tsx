'use client'

/**
 * NeXify Sales Agents - Vertriebsagenten für Lead-Generierung
 *
 * KI-gesteuerte Vertriebsagenten die automatisch Leads generieren,
 * qualifizieren und in Kunden umwandeln.
 */

import { useState } from 'react'
import {
  Bot,
  Users,
  Target,
  TrendingUp,
  MessageSquare,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  Zap,
  BarChart3,
  Settings,
  Play,
  Pause,
  RefreshCw,
  Plus,
  Eye,
  Edit,
  MoreHorizontal,
} from 'lucide-react'

// VS Code Design Tokens
const colors = {
  bgEditor: '#1e1e1e',
  bgSidebar: '#252526',
  bgInput: '#3c3c3c',
  textPrimary: '#cccccc',
  textSecondary: '#858585',
  textBright: '#ffffff',
  accentBlue: '#007acc',
  accentGreen: '#4ec9b0',
  accentYellow: '#dcdcaa',
  accentOrange: '#ce9178',
  accentPurple: '#c586c0',
  border: '#3c3c3c',
}

interface SalesAgent {
  id: string
  name: string
  type: 'inbound' | 'outbound' | 'nurturing'
  status: 'active' | 'paused' | 'learning'
  leadsGenerated: number
  conversionRate: number
  activeConversations: number
  lastActivity: string
}

interface Lead {
  id: string
  company: string
  contact: string
  email: string
  status: 'new' | 'qualified' | 'contacted' | 'negotiation' | 'won' | 'lost'
  score: number
  assignedAgent: string
  createdAt: string
}

const mockAgents: SalesAgent[] = [
  {
    id: '1',
    name: 'Lead Hunter',
    type: 'outbound',
    status: 'active',
    leadsGenerated: 156,
    conversionRate: 12.5,
    activeConversations: 8,
    lastActivity: 'vor 2 Min',
  },
  {
    id: '2',
    name: 'Website Assistant',
    type: 'inbound',
    status: 'active',
    leadsGenerated: 234,
    conversionRate: 18.2,
    activeConversations: 12,
    lastActivity: 'aktiv',
  },
  {
    id: '3',
    name: 'Follow-Up Bot',
    type: 'nurturing',
    status: 'active',
    leadsGenerated: 89,
    conversionRate: 25.0,
    activeConversations: 45,
    lastActivity: 'vor 5 Min',
  },
]

const mockLeads: Lead[] = [
  {
    id: '1',
    company: 'TaxiBerlin GmbH',
    contact: 'Max Mustermann',
    email: 'max@taxiberlin.de',
    status: 'qualified',
    score: 85,
    assignedAgent: 'Website Assistant',
    createdAt: 'vor 2 Std',
  },
  {
    id: '2',
    company: 'Chauffeur Express',
    contact: 'Anna Schmidt',
    email: 'anna@chauffeur-express.de',
    status: 'contacted',
    score: 72,
    assignedAgent: 'Lead Hunter',
    createdAt: 'vor 5 Std',
  },
  {
    id: '3',
    company: 'MietwagenPlus Hamburg',
    contact: 'Peter Weber',
    email: 'weber@mietwagenplus.de',
    status: 'new',
    score: 65,
    assignedAgent: 'Lead Hunter',
    createdAt: 'vor 1 Tag',
  },
  {
    id: '4',
    company: 'City Taxi München',
    contact: 'Maria Huber',
    email: 'huber@citytaxi.de',
    status: 'negotiation',
    score: 92,
    assignedAgent: 'Follow-Up Bot',
    createdAt: 'vor 3 Tagen',
  },
]

function StatCard({
  label,
  value,
  icon,
  trend,
  color,
}: {
  label: string
  value: string | number
  icon: React.ReactNode
  trend?: string
  color: string
}) {
  return (
    <div
      className="p-4 rounded-lg border"
      style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
    >
      <div className="flex items-center justify-between mb-2">
        <span style={{ color }}>{icon}</span>
        {trend && (
          <span className="text-xs flex items-center gap-1" style={{ color: colors.accentGreen }}>
            <TrendingUp size={12} /> {trend}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color: colors.textBright }}>
        {value}
      </div>
      <div className="text-sm" style={{ color: colors.textSecondary }}>
        {label}
      </div>
    </div>
  )
}

function AgentCard({ agent }: { agent: SalesAgent }) {
  return (
    <div
      className="p-4 rounded-lg border"
      style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: colors.bgInput }}
        >
          <Bot
            size={20}
            style={{
              color:
                agent.type === 'inbound'
                  ? colors.accentGreen
                  : agent.type === 'outbound'
                  ? colors.accentBlue
                  : colors.accentPurple,
            }}
          />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium" style={{ color: colors.textBright }}>
              {agent.name}
            </span>
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor:
                  agent.status === 'active'
                    ? colors.accentGreen
                    : agent.status === 'paused'
                    ? colors.accentYellow
                    : colors.accentPurple,
              }}
            />
          </div>
          <span className="text-xs" style={{ color: colors.textSecondary }}>
            {agent.type === 'inbound'
              ? 'Eingehend'
              : agent.type === 'outbound'
              ? 'Ausgehend'
              : 'Nurturing'}
          </span>
        </div>
        <button
          className="p-2 rounded hover:bg-[#2a2d2e]"
          title={agent.status === 'active' ? 'Pausieren' : 'Starten'}
        >
          {agent.status === 'active' ? <Pause size={16} /> : <Play size={16} />}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div>
          <div className="text-lg font-semibold" style={{ color: colors.textBright }}>
            {agent.leadsGenerated}
          </div>
          <div className="text-xs" style={{ color: colors.textMuted }}>
            Leads
          </div>
        </div>
        <div>
          <div className="text-lg font-semibold" style={{ color: colors.textBright }}>
            {agent.conversionRate}%
          </div>
          <div className="text-xs" style={{ color: colors.textMuted }}>
            Conversion
          </div>
        </div>
        <div>
          <div className="text-lg font-semibold" style={{ color: colors.textBright }}>
            {agent.activeConversations}
          </div>
          <div className="text-xs" style={{ color: colors.textMuted }}>
            Aktiv
          </div>
        </div>
      </div>

      <div
        className="mt-4 pt-3 border-t flex items-center justify-between"
        style={{ borderColor: colors.border }}
      >
        <span className="text-xs" style={{ color: colors.textMuted }}>
          Letzte Aktivität: {agent.lastActivity}
        </span>
        <div className="flex gap-1">
          <button className="p-1.5 rounded hover:bg-[#2a2d2e]" title="Details">
            <Eye size={14} />
          </button>
          <button className="p-1.5 rounded hover:bg-[#2a2d2e]" title="Einstellungen">
            <Settings size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

function LeadRow({ lead }: { lead: Lead }) {
  const statusColors: Record<string, string> = {
    new: colors.accentBlue,
    qualified: colors.accentGreen,
    contacted: colors.accentYellow,
    negotiation: colors.accentPurple,
    won: colors.accentGreen,
    lost: '#f14c4c',
  }

  const statusLabels: Record<string, string> = {
    new: 'Neu',
    qualified: 'Qualifiziert',
    contacted: 'Kontaktiert',
    negotiation: 'Verhandlung',
    won: 'Gewonnen',
    lost: 'Verloren',
  }

  return (
    <tr className="border-b hover:bg-[#2a2d2e]" style={{ borderColor: colors.border }}>
      <td className="py-3 px-4">
        <div className="font-medium" style={{ color: colors.textBright }}>
          {lead.company}
        </div>
        <div className="text-xs" style={{ color: colors.textSecondary }}>
          {lead.contact}
        </div>
      </td>
      <td className="py-3 px-4 text-sm" style={{ color: colors.textSecondary }}>
        {lead.email}
      </td>
      <td className="py-3 px-4">
        <span
          className="px-2 py-1 rounded text-xs"
          style={{
            backgroundColor: `${statusColors[lead.status]}20`,
            color: statusColors[lead.status],
          }}
        >
          {statusLabels[lead.status]}
        </span>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          <div className="w-16 h-2 rounded-full" style={{ backgroundColor: colors.bgInput }}>
            <div
              className="h-2 rounded-full"
              style={{
                width: `${lead.score}%`,
                backgroundColor:
                  lead.score >= 80
                    ? colors.accentGreen
                    : lead.score >= 60
                    ? colors.accentYellow
                    : colors.accentOrange,
              }}
            />
          </div>
          <span className="text-sm">{lead.score}</span>
        </div>
      </td>
      <td className="py-3 px-4 text-sm" style={{ color: colors.textSecondary }}>
        {lead.assignedAgent}
      </td>
      <td className="py-3 px-4 text-sm" style={{ color: colors.textMuted }}>
        {lead.createdAt}
      </td>
      <td className="py-3 px-4">
        <button className="p-1.5 rounded hover:bg-[#3c3c3c]">
          <MoreHorizontal size={14} />
        </button>
      </td>
    </tr>
  )
}

export default function SalesAgentsPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'agents' | 'leads'>('overview')

  return (
    <div
      className="min-h-screen p-6"
      style={{ backgroundColor: colors.bgEditor, color: colors.textPrimary }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: colors.textBright }}>
            AI Vertriebsagenten
          </h1>
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            Automatische Lead-Generierung und Kundenakquise
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="px-3 py-1.5 rounded text-sm flex items-center gap-2"
            style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
          >
            <Plus size={14} /> Neuer Agent
          </button>
          <button
            className="px-3 py-1.5 rounded text-sm flex items-center gap-2 border"
            style={{ borderColor: colors.border }}
          >
            <RefreshCw size={14} /> Sync
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Leads (diesen Monat)"
          value="479"
          icon={<Target size={20} />}
          trend="+23%"
          color={colors.accentBlue}
        />
        <StatCard
          label="Conversion Rate"
          value="18.5%"
          icon={<TrendingUp size={20} />}
          trend="+2.3%"
          color={colors.accentGreen}
        />
        <StatCard
          label="Aktive Gespräche"
          value="65"
          icon={<MessageSquare size={20} />}
          color={colors.accentPurple}
        />
        <StatCard
          label="Pipeline-Wert"
          value="156.000€"
          icon={<BarChart3 size={20} />}
          trend="+45%"
          color={colors.accentOrange}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b" style={{ borderColor: colors.border }}>
        {[
          { id: 'overview', label: 'Übersicht' },
          { id: 'agents', label: 'Agenten' },
          { id: 'leads', label: 'Leads' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className="px-4 py-2 text-sm transition-colors"
            style={{
              color: activeTab === tab.id ? colors.textBright : colors.textSecondary,
              borderBottom:
                activeTab === tab.id ? `2px solid ${colors.accentBlue}` : '2px solid transparent',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-3 gap-4">
          {mockAgents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      )}

      {activeTab === 'leads' && (
        <div
          className="rounded-lg border overflow-hidden"
          style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
        >
          <table className="w-full">
            <thead>
              <tr className="border-b" style={{ borderColor: colors.border }}>
                <th
                  className="text-left py-3 px-4 text-sm font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Unternehmen
                </th>
                <th
                  className="text-left py-3 px-4 text-sm font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  E-Mail
                </th>
                <th
                  className="text-left py-3 px-4 text-sm font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Status
                </th>
                <th
                  className="text-left py-3 px-4 text-sm font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Score
                </th>
                <th
                  className="text-left py-3 px-4 text-sm font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Agent
                </th>
                <th
                  className="text-left py-3 px-4 text-sm font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Erstellt
                </th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {mockLeads.map((lead) => (
                <LeadRow key={lead.id} lead={lead} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'agents' && (
        <div className="grid grid-cols-2 gap-4">
          {mockAgents.map((agent) => (
            <div
              key={agent.id}
              className="p-6 rounded-lg border"
              style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
            >
              <div className="flex items-center gap-4 mb-6">
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: colors.bgInput }}
                >
                  <Bot size={28} style={{ color: colors.accentBlue }} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium" style={{ color: colors.textBright }}>
                    {agent.name}
                  </h3>
                  <p className="text-sm" style={{ color: colors.textSecondary }}>
                    {agent.type === 'inbound'
                      ? 'Eingehende Anfragen'
                      : agent.type === 'outbound'
                      ? 'Aktive Akquise'
                      : 'Lead Nurturing'}
                  </p>
                </div>
                <span
                  className="px-3 py-1 rounded-full text-xs"
                  style={{
                    backgroundColor:
                      agent.status === 'active'
                        ? `${colors.accentGreen}20`
                        : `${colors.accentYellow}20`,
                    color: agent.status === 'active' ? colors.accentGreen : colors.accentYellow,
                  }}
                >
                  {agent.status === 'active' ? 'Aktiv' : 'Pausiert'}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-4 text-center mb-6">
                <div>
                  <div className="text-xl font-bold" style={{ color: colors.textBright }}>
                    {agent.leadsGenerated}
                  </div>
                  <div className="text-xs" style={{ color: colors.textMuted }}>
                    Leads
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold" style={{ color: colors.textBright }}>
                    {agent.conversionRate}%
                  </div>
                  <div className="text-xs" style={{ color: colors.textMuted }}>
                    Conversion
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold" style={{ color: colors.textBright }}>
                    {agent.activeConversations}
                  </div>
                  <div className="text-xs" style={{ color: colors.textMuted }}>
                    Gespräche
                  </div>
                </div>
                <div>
                  <div className="text-xl font-bold" style={{ color: colors.textBright }}>
                    24/7
                  </div>
                  <div className="text-xs" style={{ color: colors.textMuted }}>
                    Verfügbar
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  className="flex-1 py-2 rounded text-sm flex items-center justify-center gap-2"
                  style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
                >
                  <Eye size={14} /> Details
                </button>
                <button
                  className="flex-1 py-2 rounded text-sm flex items-center justify-center gap-2 border"
                  style={{ borderColor: colors.border }}
                >
                  <Settings size={14} /> Konfigurieren
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
