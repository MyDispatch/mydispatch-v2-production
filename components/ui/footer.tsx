/**
 * SYSTEMWEITER FOOTER
 * ===================
 * UI-Library-Komponente fuer systemweite Verwendung
 * CI-Blau Hintergrund + Weisse Schrift
 */

'use client'

import { Logo } from './logo'
import { cn } from '@/lib/utils'

export interface FooterProps {
  className?: string
  variant?: 'default' | 'minimal' | 'full'
}

export function Footer({ className, variant: _variant = 'default' }: FooterProps) {
  return (
    <footer className={cn('bg-primary py-8', className)}>
      <div className="container">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <Logo className="brightness-0 invert" />
          <div className="text-sm text-white/80">
            <p>MyDispatch - Professionelle Fahrdienst-Software</p>
            <p>Einfach. Uebersichtlich. Vollstaendig. Guenstig.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
