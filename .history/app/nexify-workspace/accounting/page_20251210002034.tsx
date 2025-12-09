'use client'

/**
 * NeXify Buchhaltung
 *
 * Übersichtliche Buchhaltungsverwaltung im VS Code-Stil.
 */

import { useState } from 'react'
import {
  CreditCard,
  Receipt,
  TrendingUp,
  TrendingDown,
  Euro,
  Calendar,
  ArrowUpDown,
  Download,
  Upload,
  PieChart,
  BarChart3,
  Filter,
  Search,
  Plus,
  FileText,
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  MoreHorizontal,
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

interface Transaction {
  id: string
  date: string
  description: string
  category: string
  type: 'income' | 'expense'
  amount: number
  status: 'completed' | 'pending' | 'failed'
  reference?: string
}

interface Invoice {
  id: string
  number: string
  client: string
  amount: number
  status: 'paid' | 'pending' | 'overdue'
  dueDate: string
  issuedDate: string
}

const mockTransactions: Transaction[] = [
  {
    id: '1',
    date: '10.12.2025',
    description: 'MyDispatch Business - TaxiBerlin',
    category: 'Abo-Einnahmen',
    type: 'income',
    amount: 99,
    status: 'completed',
    reference: 'SUB-2025-1234',
  },
  {
    id: '2',
    date: '10.12.2025',
    description: 'OpenAI API Kosten',
    category: 'AI-Services',
    type: 'expense',
    amount: 156.8,
    status: 'completed',
    reference: 'INV-OAI-1234',
  },
  {
    id: '3',
    date: '09.12.2025',
    description: 'Vercel Pro Subscription',
    category: 'Hosting',
    type: 'expense',
    amount: 20,
    status: 'completed',
  },
  {
    id: '4',
    date: '09.12.2025',
    description: 'MyDispatch Starter - MietwagenPlus',
    category: 'Abo-Einnahmen',
    type: 'income',
    amount: 39,
    status: 'completed',
  },
  {
    id: '5',
    date: '08.12.2025',
    description: 'Supabase Pro Plan',
    category: 'Datenbank',
    type: 'expense',
    amount: 25,
    status: 'completed',
  },
  {
    id: '6',
    date: '08.12.2025',
    description: 'Enterprise Setup - Chauffeur Express',
    category: 'Einmalzahlung',
    type: 'income',
    amount: 2500,
    status: 'pending',
  },
]

const mockInvoices: Invoice[] = [
  {
    id: '1',
    number: 'RE-2025-0089',
    client: 'TaxiBerlin GmbH',
    amount: 1188,
    status: 'paid',
    dueDate: '15.12.2025',
    issuedDate: '01.12.2025',
  },
  {
    id: '2',
    number: 'RE-2025-0090',
    client: 'Chauffeur Express',
    amount: 2500,
    status: 'pending',
    dueDate: '22.12.2025',
    issuedDate: '08.12.2025',
  },
  {
    id: '3',
    number: 'RE-2025-0088',
    client: 'MietwagenPlus Hamburg',
    amount: 468,
    status: 'paid',
    dueDate: '10.12.2025',
    issuedDate: '26.11.2025',
  },
  {
    id: '4',
    number: 'RE-2025-0087',
    client: 'City Taxi Köln',
    amount: 1188,
    status: 'overdue',
    dueDate: '05.12.2025',
    issuedDate: '21.11.2025',
  },
]

function MetricCard({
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
      className="p-5 rounded-lg border"
      style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}15` }}
        >
          <span style={{ color }}>{icon}</span>
        </div>
        {trend && (
          <span
            className="text-xs flex items-center gap-1 px-2 py-1 rounded"
            style={{
              backgroundColor: trend.positive ? `${colors.accentGreen}15` : `${colors.accentRed}15`,
              color: trend.positive ? colors.accentGreen : colors.accentRed,
            }}
          >
            {trend.positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trend.value}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color: colors.textBright }}>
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

function TransactionRow({ transaction }: { transaction: Transaction }) {
  return (
    <tr className="border-b hover:bg-[#2a2d2e]" style={{ borderColor: colors.border }}>
      <td className="py-3 px-4 text-sm" style={{ color: colors.textSecondary }}>
        {transaction.date}
      </td>
      <td className="py-3 px-4">
        <div className="text-sm" style={{ color: colors.textPrimary }}>
          {transaction.description}
        </div>
        {transaction.reference && (
          <div className="text-xs" style={{ color: colors.textMuted }}>
            {transaction.reference}
          </div>
        )}
      </td>
      <td className="py-3 px-4">
        <span
          className="px-2 py-0.5 rounded text-xs"
          style={{ backgroundColor: colors.bgInput, color: colors.textSecondary }}
        >
          {transaction.category}
        </span>
      </td>
      <td className="py-3 px-4 text-right">
        <span
          className="font-medium"
          style={{ color: transaction.type === 'income' ? colors.accentGreen : colors.textPrimary }}
        >
          {transaction.type === 'income' ? '+' : '-'}
          {transaction.amount.toLocaleString('de-DE', { minimumFractionDigits: 2 })}€
        </span>
      </td>
      <td className="py-3 px-4">
        <span
          className="flex items-center gap-1 text-xs"
          style={{
            color:
              transaction.status === 'completed'
                ? colors.accentGreen
                : transaction.status === 'pending'
                ? colors.accentYellow
                : colors.accentRed,
          }}
        >
          {transaction.status === 'completed' && <CheckCircle2 size={12} />}
          {transaction.status === 'pending' && <Clock size={12} />}
          {transaction.status === 'failed' && <AlertCircle size={12} />}
          {transaction.status === 'completed'
            ? 'Abgeschlossen'
            : transaction.status === 'pending'
            ? 'Ausstehend'
            : 'Fehlgeschlagen'}
        </span>
      </td>
    </tr>
  )
}

function InvoiceCard({ invoice }: { invoice: Invoice }) {
  const statusConfig = {
    paid: { label: 'Bezahlt', color: colors.accentGreen, bg: `${colors.accentGreen}15` },
    pending: { label: 'Offen', color: colors.accentYellow, bg: `${colors.accentYellow}15` },
    overdue: { label: 'Überfällig', color: colors.accentRed, bg: `${colors.accentRed}15` },
  }

  const status = statusConfig[invoice.status]

  return (
    <div
      className="p-4 rounded-lg border hover:border-[#4c4c4c] transition-colors cursor-pointer"
      style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium" style={{ color: colors.accentBlue }}>
          {invoice.number}
        </span>
        <span
          className="px-2 py-0.5 rounded text-xs"
          style={{ backgroundColor: status.bg, color: status.color }}
        >
          {status.label}
        </span>
      </div>
      <div className="text-sm mb-2" style={{ color: colors.textBright }}>
        {invoice.client}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold" style={{ color: colors.textBright }}>
          {invoice.amount.toLocaleString('de-DE')}€
        </span>
        <span className="text-xs" style={{ color: colors.textMuted }}>
          Fällig: {invoice.dueDate}
        </span>
      </div>
    </div>
  )
}

export default function AccountingPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'invoices'>('overview')
  const [period, setPeriod] = useState('month')

  // Berechnungen
  const totalIncome = mockTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = mockTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const netProfit = totalIncome - totalExpenses

  const openInvoices = mockInvoices
    .filter((i) => i.status !== 'paid')
    .reduce((sum, i) => sum + i.amount, 0)

  return (
    <div
      className="min-h-screen p-6"
      style={{ backgroundColor: colors.bgEditor, color: colors.textPrimary }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: colors.textBright }}>
            Buchhaltung
          </h1>
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            Finanzübersicht und Transaktionsverwaltung
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-1.5 rounded text-sm outline-none cursor-pointer"
            style={{ backgroundColor: colors.bgInput, color: colors.textPrimary }}
          >
            <option value="week">Diese Woche</option>
            <option value="month">Dieser Monat</option>
            <option value="quarter">Dieses Quartal</option>
            <option value="year">Dieses Jahr</option>
          </select>
          <button
            className="px-3 py-1.5 rounded text-sm flex items-center gap-2 border"
            style={{ borderColor: colors.border }}
          >
            <Download size={14} /> Export
          </button>
          <button
            className="px-3 py-1.5 rounded text-sm flex items-center gap-2"
            style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
          >
            <Plus size={14} /> Neue Buchung
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <MetricCard
          label="Einnahmen (Dezember)"
          value={`${totalIncome.toLocaleString('de-DE')}€`}
          subValue="aus 4 Transaktionen"
          icon={<TrendingUp size={20} />}
          trend={{ value: '+23%', positive: true }}
          color={colors.accentGreen}
        />
        <MetricCard
          label="Ausgaben (Dezember)"
          value={`${totalExpenses.toLocaleString('de-DE', { minimumFractionDigits: 2 })}€`}
          subValue="aus 3 Transaktionen"
          icon={<TrendingDown size={20} />}
          trend={{ value: '-8%', positive: true }}
          color={colors.accentOrange}
        />
        <MetricCard
          label="Gewinn (Netto)"
          value={`${netProfit.toLocaleString('de-DE', { minimumFractionDigits: 2 })}€`}
          subValue="nach Abzug aller Kosten"
          icon={<Euro size={20} />}
          trend={{ value: '+45%', positive: true }}
          color={colors.accentBlue}
        />
        <MetricCard
          label="Offene Rechnungen"
          value={`${openInvoices.toLocaleString('de-DE')}€`}
          subValue={`${mockInvoices.filter((i) => i.status !== 'paid').length} Rechnungen`}
          icon={<Receipt size={20} />}
          color={colors.accentYellow}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b" style={{ borderColor: colors.border }}>
        {[
          { id: 'overview', label: 'Übersicht' },
          { id: 'transactions', label: 'Transaktionen' },
          { id: 'invoices', label: 'Rechnungen' },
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
        <div className="grid grid-cols-3 gap-6">
          {/* Letzte Transaktionen */}
          <div
            className="col-span-2 rounded-lg border"
            style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
          >
            <div
              className="p-4 border-b flex items-center justify-between"
              style={{ borderColor: colors.border }}
            >
              <h2 className="font-medium" style={{ color: colors.textBright }}>
                Letzte Transaktionen
              </h2>
              <button className="text-sm" style={{ color: colors.accentBlue }}>
                Alle anzeigen
              </button>
            </div>
            <table className="w-full">
              <tbody>
                {mockTransactions.slice(0, 5).map((transaction) => (
                  <TransactionRow key={transaction.id} transaction={transaction} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Offene Rechnungen */}
          <div>
            <h2 className="font-medium mb-4" style={{ color: colors.textBright }}>
              Offene Rechnungen
            </h2>
            <div className="space-y-3">
              {mockInvoices
                .filter((i) => i.status !== 'paid')
                .map((invoice) => (
                  <InvoiceCard key={invoice.id} invoice={invoice} />
                ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div
          className="rounded-lg border overflow-hidden"
          style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
        >
          <div
            className="p-4 border-b flex items-center gap-4"
            style={{ borderColor: colors.border }}
          >
            <div className="flex-1 relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: colors.textMuted }}
              />
              <input
                type="text"
                placeholder="Suche..."
                className="w-full pl-10 pr-4 py-2 rounded text-sm outline-none"
                style={{ backgroundColor: colors.bgInput, color: colors.textPrimary }}
              />
            </div>
            <button
              className="px-3 py-2 rounded text-sm flex items-center gap-2"
              style={{ backgroundColor: colors.bgInput }}
            >
              <Filter size={14} /> Filter
            </button>
          </div>
          <table className="w-full">
            <thead>
              <tr
                className="border-b"
                style={{ borderColor: colors.border, backgroundColor: colors.bgInput }}
              >
                <th
                  className="text-left py-3 px-4 text-xs font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Datum
                </th>
                <th
                  className="text-left py-3 px-4 text-xs font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Beschreibung
                </th>
                <th
                  className="text-left py-3 px-4 text-xs font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Kategorie
                </th>
                <th
                  className="text-right py-3 px-4 text-xs font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Betrag
                </th>
                <th
                  className="text-left py-3 px-4 text-xs font-medium"
                  style={{ color: colors.textSecondary }}
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {mockTransactions.map((transaction) => (
                <TransactionRow key={transaction.id} transaction={transaction} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="grid grid-cols-3 gap-4">
          {mockInvoices.map((invoice) => (
            <InvoiceCard key={invoice.id} invoice={invoice} />
          ))}
        </div>
      )}
    </div>
  )
}
