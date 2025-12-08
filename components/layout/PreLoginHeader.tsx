'use client'

import Link from 'next/link'
import Image from 'next/image'
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton'

interface PreLoginHeaderProps {
  activePage?: 'home' | 'preise' | 'fragen' | 'kontakt'
}

export function PreLoginHeader({ activePage: _activePage }: PreLoginHeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo - links */}
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/images/mydispatch-3d-logo.png"
              alt="MyDispatch - simply arrive"
              width={180}
              height={45}
              className="h-8 sm:h-9 w-auto"
              priority
            />
          </Link>

          {/* Rechte Seite: Anmelden + App installieren */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/auth/login"
              className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Anmelden
            </Link>
            <PWAInstallButton
              forceShowInstall={true}
              showIcon={false}
              className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-primary-foreground bg-primary rounded-xl hover:bg-primary/90 transition-colors whitespace-nowrap"
            >
              <span className="hidden sm:inline">App installieren</span>
              <span className="sm:hidden">Installieren</span>
            </PWAInstallButton>
          </div>
        </div>
      </div>
    </header>
  )
}
