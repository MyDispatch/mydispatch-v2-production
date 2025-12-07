#!/usr/bin/env node
/**
 * MYDISPATCH REPOMIX GENERATOR
 * ============================
 * Generiert die repomix-Dokumentation für AI-Agenten
 *
 * Usage: node scripts/quality/generate-repomix.js
 *
 * @version 2.0.1
 * @updated 2025-12-07
 */

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const ROOT = process.cwd()
const REPOMIX_CONFIG = path.join(ROOT, 'repomix.config.json')
const REPOMIX_OUTPUT = path.join(ROOT, 'repomix-output.txt')

console.log('\n' + '═'.repeat(60))
console.log('  MYDISPATCH REPOMIX GENERATOR')
console.log('  ' + new Date().toLocaleString('de-DE'))
console.log('═'.repeat(60) + '\n')

// Prüfe ob repomix installiert ist
try {
  execSync('npx repomix --version', { stdio: 'pipe' })
} catch {
  console.log('⚠️  Repomix nicht gefunden, installiere...')
  execSync('pnpm add -D repomix', { stdio: 'inherit' })
}

// Prüfe ob Config existiert
if (!fs.existsSync(REPOMIX_CONFIG)) {
  console.error('❌ repomix.config.json nicht gefunden!')
  process.exit(1)
}

// Lese Config
const config = JSON.parse(fs.readFileSync(REPOMIX_CONFIG, 'utf-8'))
console.log(`📋 Config geladen: ${config.include.length} Include-Patterns`)

// Prüfe ob Output existiert und wie alt
let needsRegeneration = true
if (fs.existsSync(REPOMIX_OUTPUT)) {
  const stats = fs.statSync(REPOMIX_OUTPUT)
  const ageInMinutes = (Date.now() - stats.mtimeMs) / (1000 * 60)

  if (ageInMinutes < 60) {
    console.log(`ℹ️  Output ist ${Math.round(ageInMinutes)} Minuten alt`)

    // Prüfe ob Dateien geändert wurden
    const checkFiles = config.include.filter(p => !p.includes('*'))
    let hasChanges = false

    for (const file of checkFiles) {
      const fullPath = path.join(ROOT, file)
      if (fs.existsSync(fullPath)) {
        const fileStats = fs.statSync(fullPath)
        if (fileStats.mtimeMs > stats.mtimeMs) {
          hasChanges = true
          console.log(`   → Geändert: ${file}`)
        }
      }
    }

    if (!hasChanges) {
      console.log('✅ Keine Änderungen, Output ist aktuell')
      needsRegeneration = false
    }
  }
}

if (needsRegeneration) {
  console.log('\n🔄 Generiere repomix-Output...')

  try {
    execSync('npx repomix', {
      cwd: ROOT,
      stdio: 'inherit',
      timeout: 60000 // 60 Sekunden Timeout
    })

    if (fs.existsSync(REPOMIX_OUTPUT)) {
      const stats = fs.statSync(REPOMIX_OUTPUT)
      const sizeKB = (stats.size / 1024).toFixed(2)
      console.log(`\n✅ Erfolgreich generiert: ${sizeKB} KB`)

      // Zähle Zeilen
      const content = fs.readFileSync(REPOMIX_OUTPUT, 'utf-8')
      const lines = content.split('\n').length
      console.log(`   ${lines} Zeilen Dokumentation`)
    }
  } catch (error) {
    console.error('\n❌ Fehler bei der Generierung:', error.message)
    process.exit(1)
  }
}

// Zusammenfassung
console.log('\n' + '─'.repeat(60))
console.log('  VERWENDUNG:')
console.log('  ─────────────────────────────────────────────────────────')
console.log('  In AI-Agent-Skripten:')
console.log('    import { initializeAgent } from "@/lib/core"')
console.log('    const context = await initializeAgent("BotName")')
console.log('─'.repeat(60) + '\n')
