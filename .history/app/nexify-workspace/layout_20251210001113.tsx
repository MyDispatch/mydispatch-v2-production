/**
 * NeXify Workspace Layout
 * 
 * VS Code-inspired layout for the NeXifyAI management workspace.
 * Clean, professional dark theme with subtle accents.
 */

import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'NeXify Workspace | AI Management Dashboard',
  description: 'Zentraler Arbeitsplatz für NeXifyAI Agenten, Projekte und Unternehmensverwaltung',
}

export default function NexifyWorkspaceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#1e1e1e] text-[#cccccc] font-['Segoe_UI',_'SF_Pro_Text',_system-ui,_sans-serif]">
      {children}
    </div>
  )
}
