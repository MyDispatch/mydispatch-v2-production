'use client'

/**
 * NeXify Angebotsverwaltung
 *
 * Professionelle Verwaltung von Angeboten mit VS Code-ähnlichem Design.
 */

import { useState } from 'react'
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Download,
  Send,
  Calendar,
  Euro,
  Building2,
  User,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Edit,
  Copy,
  Trash2,
  MoreHorizontal,
  ArrowUpDown,
  TrendingUp,
  TrendingDown,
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

interface Offer {
  id: string
  number: string
  client: string
  clientContact: string
  title: string
  amount: number
  status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'declined' | 'expired'
  createdAt: string
  validUntil: string
  items: number
}

const mockOffers: Offer[] = [
  {
    id: '1',
    number: 'ANG-2025-001',
    client: 'TaxiBerlin GmbH',
    clientContact: 'Max Mustermann',
    title: 'MyDispatch Business Lizenz + Einrichtung',
    amount: 4500,
    status: 'sent',
    createdAt: '08.12.2025',
    validUntil: '22.12.2025',
    items: 3,
  },
  {
    id: '2',
    number: 'ANG-2025-002',
    client: 'Chauffeur Express München',
    clientContact: 'Anna Schmidt',
    title: 'Enterprise Paket mit Custom Integration',
    amount: 12000,
    status: 'viewed',
    createdAt: '06.12.2025',
    validUntil: '20.12.2025',
    items: 5,
  },
  {
    id: '3',
    number: 'ANG-2025-003',
    client: 'MietwagenPlus Hamburg',
    clientContact: 'Peter Weber',
    title: 'Starter Lizenz Jahrespaket',
    amount: 468,
    status: 'accepted',
    createdAt: '01.12.2025',
    validUntil: '15.12.2025',
    items: 1,
  },
  {
    id: '4',
    number: 'ANG-2025-004',
    client: 'City Taxi Köln',
    clientContact: 'Maria Huber',
    title: 'Business Lizenz + Schulung',
    amount: 2800,
    status: 'draft',
    createdAt: '10.12.2025',
    validUntil: '24.12.2025',
    items: 2,
  },
  {
    id: '5',
    number: 'ANG-2024-089',
    client: 'FleetCare Frankfurt',
    clientContact: 'Klaus Fischer',
    title: 'Upgrade Business → Enterprise',
    amount: 5500,
    status: 'declined',
    createdAt: '28.11.2025',
    validUntil: '12.12.2025',
    items: 2,
  },
]

const statusConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  draft: { label: 'Entwurf', color: colors.textSecondary, bgColor: colors.bgInput },
  sent: { label: 'Gesendet', color: colors.accentBlue, bgColor: `${colors.accentBlue}20` },
  viewed: { label: 'Angesehen', color: colors.accentPurple, bgColor: `${colors.accentPurple}20` },
  accepted: { label: 'Angenommen', color: colors.accentGreen, bgColor: `${colors.accentGreen}20` },
  declined: { label: 'Abgelehnt', color: colors.accentRed, bgColor: `${colors.accentRed}20` },
  expired: { label: 'Abgelaufen', color: colors.accentOrange, bgColor: `${colors.accentOrange}20` },
}

function StatCard({
  label,
  value,
  subValue,
  icon,
  trend,
  color,
}: {
  label: string
  value: string
  subValue?: string
  icon: React.ReactNode
  trend?: { value: string; positive: boolean }
  color: string
}) {
  return (
    <div
      className="p-4 rounded-lg border"
      style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
    >
      <div className="flex items-center justify-between mb-3">
        <span style={{ color }}>{icon}</span>
        {trend && (
          <span
            className="text-xs flex items-center gap-1"
            style={{ color: trend.positive ? colors.accentGreen : colors.accentRed }}
          >
            {trend.positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trend.value}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold" style={{ color: colors.textBright }}>
        {value}
      </div>
      {subValue && (
        <div className="text-sm" style={{ color: colors.textSecondary }}>
          {subValue}
        </div>
      )}
      <div className="text-xs mt-1" style={{ color: colors.textMuted }}>
        {label}
      </div>
    </div>
  )
}

function OfferRow({
  offer,
  onAction,
}: {
  offer: Offer
  onAction: (action: string, offer: Offer) => void
}) {
  const status = statusConfig[offer.status]

  return (
    <tr className="border-b hover:bg-[#2a2d2e] group" style={{ borderColor: colors.border }}>
      <td className="py-4 px-4">
        <div className="font-medium" style={{ color: colors.accentBlue }}>
          {offer.number}
        </div>
      </td>
      <td className="py-4 px-4">
        <div className="font-medium" style={{ color: colors.textBright }}>
          {offer.client}
        </div>
        <div className="text-xs" style={{ color: colors.textSecondary }}>
          {offer.clientContact}
        </div>
      </td>
      <td className="py-4 px-4">
        <div className="text-sm" style={{ color: colors.textPrimary }}>
          {offer.title}
        </div>
        <div className="text-xs" style={{ color: colors.textMuted }}>
          {offer.items} Position(en)
        </div>
      </td>
      <td className="py-4 px-4">
        <div className="font-medium" style={{ color: colors.textBright }}>
          {offer.amount.toLocaleString('de-DE')}€
        </div>
      </td>
      <td className="py-4 px-4">
        <span
          className="px-2 py-1 rounded text-xs inline-block"
          style={{ backgroundColor: status.bgColor, color: status.color }}
        >
          {status.label}
        </span>
      </td>
      <td className="py-4 px-4 text-sm" style={{ color: colors.textSecondary }}>
        {offer.createdAt}
      </td>
      <td className="py-4 px-4 text-sm" style={{ color: colors.textMuted }}>
        {offer.validUntil}
      </td>
      <td className="py-4 px-4">
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            className="p-1.5 rounded hover:bg-[#3c3c3c]"
            title="Ansehen"
            onClick={() => onAction('view', offer)}
          >
            <Eye size={14} />
          </button>
          <button
            className="p-1.5 rounded hover:bg-[#3c3c3c]"
            title="Bearbeiten"
            onClick={() => onAction('edit', offer)}
          >
            <Edit size={14} />
          </button>
          <button
            className="p-1.5 rounded hover:bg-[#3c3c3c]"
            title="Duplizieren"
            onClick={() => onAction('duplicate', offer)}
          >
            <Copy size={14} />
          </button>
          {offer.status === 'draft' && (
            <button
              className="p-1.5 rounded hover:bg-[#3c3c3c]"
              title="Senden"
              onClick={() => onAction('send', offer)}
            >
              <Send size={14} style={{ color: colors.accentBlue }} />
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}

export default function OffersPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredOffers = mockOffers.filter((offer) => {
    const matchesSearch =
      offer.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.title.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || offer.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const totalAmount = mockOffers.reduce((sum, o) => sum + o.amount, 0)
  const pendingAmount = mockOffers
    .filter((o) => ['sent', 'viewed'].includes(o.status))
    .reduce((sum, o) => sum + o.amount, 0)
  const acceptedAmount = mockOffers
    .filter((o) => o.status === 'accepted')
    .reduce((sum, o) => sum + o.amount, 0)

  const handleAction = (action: string, offer: Offer) => {
    console.log(`Action: ${action}`, offer)
    // Hier würden die echten Aktionen implementiert
  }

  return (
    <div
      className="min-h-screen p-6"
      style={{ backgroundColor: colors.bgEditor, color: colors.textPrimary }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: colors.textBright }}>
            Angebotsverwaltung
          </h1>
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            Erstellen, verwalten und verfolgen Sie Ihre Angebote
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="px-3 py-1.5 rounded text-sm flex items-center gap-2"
            style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
          >
            <Plus size={14} /> Neues Angebot
          </button>
          <button
            className="px-3 py-1.5 rounded text-sm flex items-center gap-2 border"
            style={{ borderColor: colors.border }}
          >
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Angebote gesamt"
          value={mockOffers.length.toString()}
          subValue={`${totalAmount.toLocaleString('de-DE')}€ Gesamtwert`}
          icon={<Receipt size={20} />}
          color={colors.accentBlue}
        />
        <StatCard
          label="Offen / Ausstehend"
          value={mockOffers.filter((o) => ['sent', 'viewed'].includes(o.status)).length.toString()}
          subValue={`${pendingAmount.toLocaleString('de-DE')}€ Wert`}
          icon={<Clock size={20} />}
          color={colors.accentYellow}
        />
        <StatCard
          label="Angenommen"
          value={mockOffers.filter((o) => o.status === 'accepted').length.toString()}
          subValue={`${acceptedAmount.toLocaleString('de-DE')}€ Wert`}
          icon={<CheckCircle2 size={20} />}
          trend={{ value: '+12%', positive: true }}
          color={colors.accentGreen}
        />
        <StatCard
          label="Conversion Rate"
          value="62%"
          subValue="diesen Monat"
          icon={<TrendingUp size={20} />}
          trend={{ value: '+5%', positive: true }}
          color={colors.accentPurple}
        />
      </div>

      {/* Filters */}
      <div
        className="flex items-center gap-4 mb-4 p-3 rounded-lg border"
        style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
      >
        <div className="flex-1 relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: colors.textMuted }}
          />
          <input
            type="text"
            placeholder="Suche nach Nummer, Kunde oder Titel..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded text-sm outline-none"
            style={{ backgroundColor: colors.bgInput, color: colors.textPrimary }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded text-sm outline-none cursor-pointer"
          style={{ backgroundColor: colors.bgInput, color: colors.textPrimary }}
        >
          <option value="all">Alle Status</option>
          <option value="draft">Entwurf</option>
          <option value="sent">Gesendet</option>
          <option value="viewed">Angesehen</option>
          <option value="accepted">Angenommen</option>
          <option value="declined">Abgelehnt</option>
        </select>
        <button
          className="px-3 py-2 rounded text-sm flex items-center gap-2"
          style={{ backgroundColor: colors.bgInput }}
        >
          <Filter size={14} /> Weitere Filter
        </button>
      </div>

      {/* Table */}
      <div
        className="rounded-lg border overflow-hidden"
        style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
      >
        <table className="w-full">
          <thead>
            <tr
              className="border-b"
              style={{ borderColor: colors.border, backgroundColor: colors.bgInput }}
            >
              <th
                className="text-left py-3 px-4 text-xs font-medium uppercase"
                style={{ color: colors.textSecondary }}
              >
                <button className="flex items-center gap-1 hover:text-white">
                  Nummer <ArrowUpDown size={12} />
                </button>
              </th>
              <th
                className="text-left py-3 px-4 text-xs font-medium uppercase"
                style={{ color: colors.textSecondary }}
              >
                Kunde
              </th>
              <th
                className="text-left py-3 px-4 text-xs font-medium uppercase"
                style={{ color: colors.textSecondary }}
              >
                Beschreibung
              </th>
              <th
                className="text-left py-3 px-4 text-xs font-medium uppercase"
                style={{ color: colors.textSecondary }}
              >
                <button className="flex items-center gap-1 hover:text-white">
                  Betrag <ArrowUpDown size={12} />
                </button>
              </th>
              <th
                className="text-left py-3 px-4 text-xs font-medium uppercase"
                style={{ color: colors.textSecondary }}
              >
                Status
              </th>
              <th
                className="text-left py-3 px-4 text-xs font-medium uppercase"
                style={{ color: colors.textSecondary }}
              >
                Erstellt
              </th>
              <th
                className="text-left py-3 px-4 text-xs font-medium uppercase"
                style={{ color: colors.textSecondary }}
              >
                Gültig bis
              </th>
              <th className="w-28"></th>
            </tr>
          </thead>
          <tbody>
            {filteredOffers.map((offer) => (
              <OfferRow key={offer.id} offer={offer} onAction={handleAction} />
            ))}
          </tbody>
        </table>

        {filteredOffers.length === 0 && (
          <div className="py-12 text-center" style={{ color: colors.textMuted }}>
            Keine Angebote gefunden
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <span className="text-sm" style={{ color: colors.textSecondary }}>
          {filteredOffers.length} von {mockOffers.length} Angeboten
        </span>
        <div className="flex gap-1">
          <button className="px-3 py-1 rounded text-sm" style={{ backgroundColor: colors.bgInput }}>
            Zurück
          </button>
          <button
            className="px-3 py-1 rounded text-sm"
            style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
          >
            1
          </button>
          <button className="px-3 py-1 rounded text-sm" style={{ backgroundColor: colors.bgInput }}>
            2
          </button>
          <button className="px-3 py-1 rounded text-sm" style={{ backgroundColor: colors.bgInput }}>
            Weiter
          </button>
        </div>
      </div>
    </div>
  )
}
