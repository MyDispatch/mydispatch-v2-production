"use client"

import Link from "next/link"
import Image from "next/image"

export function PreLoginFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-primary py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-2 md:col-span-1">
            <Image
              src="/images/mydispatch-3d-logo.png"
              alt="MyDispatch - simply arrive"
              width={140}
              height={35}
              className="h-8 w-auto mb-4 brightness-0 invert"
            />
            <p className="text-sm text-white/80">
              Die moderne Dispositionssoftware fuer Taxi, Mietwagen und Chauffeur-Unternehmen. Made in Germany.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Produkt</h4>
            <ul className="space-y-2">
              <li><Link href="/preise" className="text-sm text-white/80 hover:text-white transition-colors">Preise</Link></li>
              <li><Link href="/fragen" className="text-sm text-white/80 hover:text-white transition-colors">FAQ</Link></li>
              <li><Link href="/kontakt" className="text-sm text-white/80 hover:text-white transition-colors">Kontakt</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Rechtliches</h4>
            <ul className="space-y-2">
              <li><Link href="/impressum" className="text-sm text-white/80 hover:text-white transition-colors">Impressum</Link></li>
              <li><Link href="/datenschutz" className="text-sm text-white/80 hover:text-white transition-colors">Datenschutz</Link></li>
              <li><Link href="/agb" className="text-sm text-white/80 hover:text-white transition-colors">AGB</Link></li>
              <li><Link href="/nutzungsbedingungen" className="text-sm text-white/80 hover:text-white transition-colors">Nutzungsbedingungen</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Kontakt</h4>
            <ul className="space-y-2 text-sm text-white/80">
              <li>RideHub Solutions</li>
              <li>Ensbachmuehle 4</li>
              <li>94571 Schaufling</li>
              <li className="pt-2"><a href="mailto:info@my-dispatch.de" className="hover:text-white transition-colors">info@my-dispatch.de</a></li>
              <li><a href="tel:+4917080044230" className="hover:text-white transition-colors">+49 170 8004423</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/20 pt-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <p className="text-sm text-white/80">{String.fromCharCode(169)} {currentYear} my-dispatch.de by RideHub Solutions. Alle Rechte vorbehalten.</p>
          <div className="flex items-center gap-5">
            <Link href="/ki-vorschriften" className="text-sm text-white/80 hover:text-white transition-colors">KI-Vorschriften</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
