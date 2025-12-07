/* ==================================================================================
   FOOTER V31.0 - CI-BLAU HINTERGRUND + WEISSE SCHRIFT
   ================================================================================== */

import Link from "next/link"

export function Footer() {
  return (
    <footer className="bg-primary py-4">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-2 text-sm text-white/80">
            <span>© 2025 my-dispatch.de by RideHub Solutions</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Made in Germany</span>
          </div>
          <nav className="flex items-center gap-5 text-sm">
            <Link href="/impressum" className="text-white/80 hover:text-white transition-colors">Impressum</Link>
            <Link href="/datenschutz" className="text-white/80 hover:text-white transition-colors">Datenschutz</Link>
            <Link href="/agb" className="text-white/80 hover:text-white transition-colors">AGB</Link>
            <Link href="/kontakt" className="text-white/80 hover:text-white transition-colors">Kontakt</Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
