'use client'

/**
 * NeXify Projektverwaltung
 *
 * Professionelles Projektmanagement im VS Code-Stil.
 */

import { useState } from 'react'
import {
  Folder,
  FolderOpen,
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ChevronDown,
  FileText,
  Code,
  GitBranch,
  Settings,
  Play,
  Pause,
  MoreHorizontal,
  TrendingUp,
  Target,
  Zap,
  Eye,
  Edit,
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

interface Project {
  id: string
  name: string
  description: string
  client: string
  status: 'active' | 'paused' | 'completed' | 'planning'
  priority: 'high' | 'medium' | 'low'
  progress: number
  startDate: string
  dueDate: string
  team: string[]
  tasks: { total: number; completed: number }
  type: 'internal' | 'client' | 'product'
}

interface Task {
  id: string
  title: string
  status: 'todo' | 'in-progress' | 'review' | 'done'
  assignee: string
  dueDate: string
  priority: 'high' | 'medium' | 'low'
}

const mockProjects: Project[] = [
  {
    id: '1',
    name: 'MyDispatch v2.0',
    description: 'Hauptentwicklung der SaaS-Plattform',
    client: 'Intern',
    status: 'active',
    priority: 'high',
    progress: 85,
    startDate: '01.09.2025',
    dueDate: '31.12.2025',
    team: ['NeXifyAI', 'Quality-Bot', 'System-Bot'],
    tasks: { total: 156, completed: 132 },
    type: 'product',
  },
  {
    id: '2',
    name: 'AI Agent Integration',
    description: 'Integration des NeXifyAI Master IQ Systems',
    client: 'Intern',
    status: 'active',
    priority: 'high',
    progress: 60,
    startDate: '01.12.2025',
    dueDate: '15.01.2026',
    team: ['NeXifyAI', 'Master-Bot'],
    tasks: { total: 45, completed: 27 },
    type: 'internal',
  },
  {
    id: '3',
    name: 'Kundenportal Redesign',
    description: 'Modernisierung des Kundenportals für TaxiMünchen',
    client: 'TaxiMünchen GmbH',
    status: 'paused',
    priority: 'medium',
    progress: 30,
    startDate: '15.11.2025',
    dueDate: '28.02.2026',
    team: ['Design-Agent', 'NeXifyAI'],
    tasks: { total: 28, completed: 8 },
    type: 'client',
  },
  {
    id: '4',
    name: 'Enterprise API',
    description: 'REST API für Enterprise-Kunden',
    client: 'Chauffeur Express',
    status: 'planning',
    priority: 'medium',
    progress: 10,
    startDate: '01.01.2026',
    dueDate: '31.03.2026',
    team: ['NeXifyAI'],
    tasks: { total: 12, completed: 1 },
    type: 'client',
  },
]

const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Agent Registry implementieren',
    status: 'done',
    assignee: 'NeXifyAI',
    dueDate: '10.12.2025',
    priority: 'high',
  },
  {
    id: '2',
    title: 'Task Pipeline testen',
    status: 'in-progress',
    assignee: 'Quality-Bot',
    dueDate: '11.12.2025',
    priority: 'high',
  },
  {
    id: '3',
    title: 'Workflow Engine dokumentieren',
    status: 'review',
    assignee: 'System-Bot',
    dueDate: '12.12.2025',
    priority: 'medium',
  },
  {
    id: '4',
    title: 'API Endpunkte optimieren',
    status: 'todo',
    assignee: 'NeXifyAI',
    dueDate: '15.12.2025',
    priority: 'medium',
  },
  {
    id: '5',
    title: 'Security Audit durchführen',
    status: 'todo',
    assignee: 'Quality-Bot',
    dueDate: '18.12.2025',
    priority: 'high',
  },
]

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  active: { label: 'Aktiv', color: colors.accentGreen, bg: `${colors.accentGreen}15` },
  paused: { label: 'Pausiert', color: colors.accentYellow, bg: `${colors.accentYellow}15` },
  completed: { label: 'Abgeschlossen', color: colors.accentBlue, bg: `${colors.accentBlue}15` },
  planning: { label: 'Planung', color: colors.accentPurple, bg: `${colors.accentPurple}15` },
}

const priorityConfig: Record<string, { label: string; color: string }> = {
  high: { label: 'Hoch', color: colors.accentRed },
  medium: { label: 'Mittel', color: colors.accentYellow },
  low: { label: 'Niedrig', color: colors.accentGreen },
}

function ProjectCard({
  project,
  expanded,
  onToggle,
}: {
  project: Project
  expanded: boolean
  onToggle: () => void
}) {
  const status = statusConfig[project.status]
  const priority = priorityConfig[project.priority]

  return (
    <div
      className="rounded-lg border overflow-hidden"
      style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
    >
      {/* Header */}
      <div className="p-4 cursor-pointer hover:bg-[#2a2d2e] transition-colors" onClick={onToggle}>
        <div className="flex items-center gap-3">
          <button className="p-1">
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: colors.bgInput }}
          >
            {expanded ? (
              <FolderOpen size={20} style={{ color: colors.accentYellow }} />
            ) : (
              <Folder size={20} style={{ color: colors.accentYellow }} />
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium" style={{ color: colors.textBright }}>
                {project.name}
              </span>
              <span
                className="px-2 py-0.5 rounded text-xs"
                style={{ backgroundColor: status.bg, color: status.color }}
              >
                {status.label}
              </span>
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: priority.color }}
                title={`Priorität: ${priority.label}`}
              />
            </div>
            <div className="text-xs" style={{ color: colors.textSecondary }}>
              {project.client} · {project.team.length} Agenten
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-24 h-2 rounded-full" style={{ backgroundColor: colors.bgInput }}>
                <div
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${project.progress}%`,
                    backgroundColor:
                      project.progress >= 80
                        ? colors.accentGreen
                        : project.progress >= 50
                        ? colors.accentBlue
                        : colors.accentYellow,
                  }}
                />
              </div>
              <span className="text-sm font-medium" style={{ color: colors.textBright }}>
                {project.progress}%
              </span>
            </div>
            <div className="text-xs" style={{ color: colors.textMuted }}>
              {project.tasks.completed}/{project.tasks.total} Tasks
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="border-t p-4" style={{ borderColor: colors.border }}>
          <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>
            {project.description}
          </p>

          <div className="grid grid-cols-4 gap-4 mb-4">
            <div>
              <div className="text-xs mb-1" style={{ color: colors.textMuted }}>
                Start
              </div>
              <div
                className="text-sm flex items-center gap-1"
                style={{ color: colors.textPrimary }}
              >
                <Calendar size={12} /> {project.startDate}
              </div>
            </div>
            <div>
              <div className="text-xs mb-1" style={{ color: colors.textMuted }}>
                Deadline
              </div>
              <div
                className="text-sm flex items-center gap-1"
                style={{ color: colors.textPrimary }}
              >
                <Clock size={12} /> {project.dueDate}
              </div>
            </div>
            <div>
              <div className="text-xs mb-1" style={{ color: colors.textMuted }}>
                Team
              </div>
              <div
                className="text-sm flex items-center gap-1"
                style={{ color: colors.textPrimary }}
              >
                <Users size={12} /> {project.team.length} Agenten
              </div>
            </div>
            <div>
              <div className="text-xs mb-1" style={{ color: colors.textMuted }}>
                Typ
              </div>
              <div className="text-sm" style={{ color: colors.textPrimary }}>
                {project.type === 'internal'
                  ? 'Intern'
                  : project.type === 'client'
                  ? 'Kundenprojekt'
                  : 'Produkt'}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              className="px-3 py-1.5 rounded text-sm flex items-center gap-2"
              style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
            >
              <Eye size={14} /> Öffnen
            </button>
            <button
              className="px-3 py-1.5 rounded text-sm flex items-center gap-2 border"
              style={{ borderColor: colors.border }}
            >
              <Edit size={14} /> Bearbeiten
            </button>
            <button
              className="px-3 py-1.5 rounded text-sm flex items-center gap-2 border"
              style={{ borderColor: colors.border }}
            >
              <GitBranch size={14} /> Repository
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function TaskRow({ task }: { task: Task }) {
  const statusColors: Record<string, string> = {
    todo: colors.textMuted,
    'in-progress': colors.accentBlue,
    review: colors.accentPurple,
    done: colors.accentGreen,
  }

  const statusLabels: Record<string, string> = {
    todo: 'Offen',
    'in-progress': 'In Arbeit',
    review: 'Review',
    done: 'Erledigt',
  }

  return (
    <div
      className="flex items-center gap-3 p-3 rounded-lg hover:bg-[#2a2d2e] transition-colors cursor-pointer border-b"
      style={{ borderColor: colors.border }}
    >
      <div
        className="w-3 h-3 rounded-full"
        style={{ backgroundColor: statusColors[task.status] }}
      />
      <div className="flex-1">
        <span
          className="text-sm"
          style={{
            color: task.status === 'done' ? colors.textMuted : colors.textPrimary,
            textDecoration: task.status === 'done' ? 'line-through' : 'none',
          }}
        >
          {task.title}
        </span>
      </div>
      <span
        className="text-xs px-2 py-0.5 rounded"
        style={{ backgroundColor: colors.bgInput, color: colors.textSecondary }}
      >
        {statusLabels[task.status]}
      </span>
      <span className="text-xs" style={{ color: colors.textMuted }}>
        {task.assignee}
      </span>
      <span className="text-xs" style={{ color: colors.textMuted }}>
        {task.dueDate}
      </span>
      <span
        className="w-2 h-2 rounded-full"
        style={{ backgroundColor: priorityConfig[task.priority].color }}
      />
    </div>
  )
}

export default function ProjectsPage() {
  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set(['1']))
  const [activeTab, setActiveTab] = useState<'projects' | 'tasks' | 'kanban'>('projects')
  const [statusFilter, setStatusFilter] = useState('all')

  const toggleProject = (id: string) => {
    const newExpanded = new Set(expandedProjects)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedProjects(newExpanded)
  }

  const filteredProjects = mockProjects.filter(
    (p) => statusFilter === 'all' || p.status === statusFilter
  )

  // Stats
  const activeProjects = mockProjects.filter((p) => p.status === 'active').length
  const totalTasks = mockProjects.reduce((sum, p) => sum + p.tasks.total, 0)
  const completedTasks = mockProjects.reduce((sum, p) => sum + p.tasks.completed, 0)

  return (
    <div
      className="min-h-screen p-6"
      style={{ backgroundColor: colors.bgEditor, color: colors.textPrimary }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: colors.textBright }}>
            Projektverwaltung
          </h1>
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            Übersicht aller Projekte und Aufgaben
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="px-3 py-1.5 rounded text-sm flex items-center gap-2"
            style={{ backgroundColor: colors.accentBlue, color: colors.textBright }}
          >
            <Plus size={14} /> Neues Projekt
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div
          className="p-4 rounded-lg border"
          style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
        >
          <div className="flex items-center gap-3">
            <Folder size={20} style={{ color: colors.accentBlue }} />
            <div>
              <div className="text-2xl font-bold" style={{ color: colors.textBright }}>
                {mockProjects.length}
              </div>
              <div className="text-xs" style={{ color: colors.textMuted }}>
                Projekte gesamt
              </div>
            </div>
          </div>
        </div>
        <div
          className="p-4 rounded-lg border"
          style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
        >
          <div className="flex items-center gap-3">
            <Zap size={20} style={{ color: colors.accentGreen }} />
            <div>
              <div className="text-2xl font-bold" style={{ color: colors.textBright }}>
                {activeProjects}
              </div>
              <div className="text-xs" style={{ color: colors.textMuted }}>
                Aktive Projekte
              </div>
            </div>
          </div>
        </div>
        <div
          className="p-4 rounded-lg border"
          style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 size={20} style={{ color: colors.accentPurple }} />
            <div>
              <div className="text-2xl font-bold" style={{ color: colors.textBright }}>
                {completedTasks}/{totalTasks}
              </div>
              <div className="text-xs" style={{ color: colors.textMuted }}>
                Tasks erledigt
              </div>
            </div>
          </div>
        </div>
        <div
          className="p-4 rounded-lg border"
          style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
        >
          <div className="flex items-center gap-3">
            <Target size={20} style={{ color: colors.accentOrange }} />
            <div>
              <div className="text-2xl font-bold" style={{ color: colors.textBright }}>
                {Math.round((completedTasks / totalTasks) * 100)}%
              </div>
              <div className="text-xs" style={{ color: colors.textMuted }}>
                Fortschritt gesamt
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Filters */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-1 border-b" style={{ borderColor: colors.border }}>
          {[
            { id: 'projects', label: 'Projekte' },
            { id: 'tasks', label: 'Tasks' },
            { id: 'kanban', label: 'Kanban' },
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
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded text-sm outline-none cursor-pointer"
            style={{ backgroundColor: colors.bgInput, color: colors.textPrimary }}
          >
            <option value="all">Alle Status</option>
            <option value="active">Aktiv</option>
            <option value="paused">Pausiert</option>
            <option value="planning">Planung</option>
            <option value="completed">Abgeschlossen</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'projects' && (
        <div className="space-y-4">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              expanded={expandedProjects.has(project.id)}
              onToggle={() => toggleProject(project.id)}
            />
          ))}
        </div>
      )}

      {activeTab === 'tasks' && (
        <div
          className="rounded-lg border overflow-hidden"
          style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
        >
          <div className="p-4 border-b" style={{ borderColor: colors.border }}>
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: colors.textMuted }}
              />
              <input
                type="text"
                placeholder="Tasks suchen..."
                className="w-full pl-10 pr-4 py-2 rounded text-sm outline-none"
                style={{ backgroundColor: colors.bgInput, color: colors.textPrimary }}
              />
            </div>
          </div>
          <div className="p-2">
            {mockTasks.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'kanban' && (
        <div className="grid grid-cols-4 gap-4">
          {['todo', 'in-progress', 'review', 'done'].map((status) => {
            const statusLabel = {
              todo: 'Offen',
              'in-progress': 'In Arbeit',
              review: 'Review',
              done: 'Erledigt',
            }[status]

            const tasks = mockTasks.filter((t) => t.status === status)

            return (
              <div
                key={status}
                className="rounded-lg border"
                style={{ backgroundColor: colors.bgSidebar, borderColor: colors.border }}
              >
                <div
                  className="p-3 border-b flex items-center justify-between"
                  style={{ borderColor: colors.border }}
                >
                  <span className="font-medium text-sm" style={{ color: colors.textBright }}>
                    {statusLabel}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: colors.bgInput }}
                  >
                    {tasks.length}
                  </span>
                </div>
                <div className="p-2 space-y-2">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-3 rounded border cursor-pointer hover:border-[#4c4c4c] transition-colors"
                      style={{ backgroundColor: colors.bgEditor, borderColor: colors.border }}
                    >
                      <div className="text-sm mb-2" style={{ color: colors.textPrimary }}>
                        {task.title}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs" style={{ color: colors.textMuted }}>
                          {task.assignee}
                        </span>
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: priorityConfig[task.priority].color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
