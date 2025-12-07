"use client"

import Link from "next/link"
import { COMPANY } from "@/lib/company-data"

export function AuthFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="py-6 px-4 bg-primary">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-5">
          <p className="text-sm text-white/80">
            {String.fromCharCode(169)} {currentYear} {COMPANY.name}. Alle Rechte vorbehalten.
          </p>
          <nav className="flex items-center gap-5">
            <Link href="/impressum" className="text-sm text-white/80 hover:text-white transition-colors">Impressum</Link>
            <Link href="/datenschutz" className="text-sm text-white/80 hover:text-white transition-colors">Datenschutz</Link>
            <Link href="/agb" className="text-sm text-white/80 hover:text-white transition-colors">AGB</Link>
            <Link href="/contact" className="text-sm text-white/80 hover:text-white transition-colors">Kontakt</Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
