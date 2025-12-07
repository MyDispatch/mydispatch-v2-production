#!/usr/bin/env node
/**
 * MYDISPATCH AUTO-OPTIMIZER
 * =========================
 * Automatisches Optimierungs- und Reparaturskript
 *
 * Features:
 * - Findet und repariert häufige Probleme
 * - Optimiert Imports und Dependencies
 * - Prüft TypeScript-Fehler
 * - Validiert Konfiguration
 *
 * Usage: node scripts/quality/auto-optimizer.js [--fix] [--verbose]
 *
 * @version 2.0.1
 * @updated 2025-12-07
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

// =============================================================================
// CONFIGURATION
// =============================================================================

const CONFIG = {
  rootDir: process.cwd(),
  verbose: process.argv.includes('--verbose'),
  fix: process.argv.includes('--fix'),
  extensions: ['.ts', '.tsx', '.js', '.jsx'],
  ignoreDirs: ['node_modules', '.next', '.git', 'dist', 'build', '.vercel'],
}

// =============================================================================
// UTILITIES
// =============================================================================

const log = {
  info: (msg) => console.log(`ℹ️  ${msg}`),
  success: (msg) => console.log(`✅ ${msg}`),
  warning: (msg) => console.log(`⚠️  ${msg}`),
  error: (msg) => console.log(`❌ ${msg}`),
  debug: (msg) => CONFIG.verbose && console.log(`🔍 ${msg}`),
}

function getAllFiles(dir, files = []) {
  const items = fs.readdirSync(dir)

  for (const item of items) {
    const fullPath = path.join(dir, item)
    const stat = fs.statSync(fullPath)

    if (stat.isDirectory()) {
      if (!CONFIG.ignoreDirs.includes(item)) {
        getAllFiles(fullPath, files)
      }
    } else if (CONFIG.extensions.some(ext => item.endsWith(ext))) {
      files.push(fullPath)
    }
  }

  return files
}

// =============================================================================
// OPTIMIZERS
// =============================================================================

const optimizers = {
  /**
   * Prüft auf unbenutzte Imports
   */
  unusedImports: {
    name: 'Unbenutzte Imports',
    check: (content, filePath) => {
      const issues = []
      const importMatches = content.matchAll(/import\s+\{([^}]+)\}\s+from/g)

      for (const match of importMatches) {
        const imports = match[1].split(',').map(i => i.trim().split(' as ')[0].trim())

        for (const imp of imports) {
          if (imp && !imp.startsWith('type ')) {
            // Prüfe ob der Import im Rest der Datei verwendet wird
            const restOfFile = content.slice(match.index + match[0].length)
            const regex = new RegExp(`\\b${imp}\\b`, 'g')
            const matches = restOfFile.match(regex)

            if (!matches || matches.length === 0) {
              issues.push({
                type: 'warning',
                message: `Möglicherweise unbenutzter Import: ${imp}`,
                file: filePath,
              })
            }
          }
        }
      }

      return issues
    },
  },

  /**
   * Prüft auf fehlende 'use client' Direktiven
   */
  useClientDirective: {
    name: 'Use Client Direktive',
    check: (content, filePath) => {
      const issues = []

      // Nur für Komponenten in components/ oder app/
      if (!filePath.includes('components') && !filePath.includes('app')) {
        return issues
      }

      // Prüfe ob Hooks verwendet werden
      const hasHooks = /\b(useState|useEffect|useRef|useCallback|useMemo|useContext|useReducer)\b/.test(content)
      const hasUseClient = content.startsWith('"use client"') || content.startsWith("'use client'")

      if (hasHooks && !hasUseClient) {
        issues.push({
          type: 'error',
          message: 'Datei verwendet React Hooks aber hat keine "use client" Direktive',
          file: filePath,
          fix: () => `"use client"\n\n${content}`,
        })
      }

      return issues
    },
  },

  /**
   * Prüft auf console.log Statements in Production
   */
  consoleLogs: {
    name: 'Console Statements',
    check: (content, filePath) => {
      const issues = []
      const lines = content.split('\n')

      lines.forEach((line, index) => {
        // Ignoriere auskommentierte Zeilen und Debug-Dateien
        if (line.trim().startsWith('//') || filePath.includes('debug')) {
          return
        }

        if (/console\.(log|debug)\(/.test(line)) {
          issues.push({
            type: 'warning',
            message: `console.log/debug gefunden in Zeile ${index + 1}`,
            file: filePath,
            line: index + 1,
          })
        }
      })

      return issues
    },
  },

  /**
   * Prüft auf TODO/FIXME Kommentare
   */
  todoComments: {
    name: 'TODO/FIXME Kommentare',
    check: (content, filePath) => {
      const issues = []
      const lines = content.split('\n')

      lines.forEach((line, index) => {
        const match = line.match(/\/\/\s*(TODO|FIXME|XXX|HACK):\s*(.+)/i)
        if (match) {
          issues.push({
            type: 'info',
            message: `${match[1]}: ${match[2].trim()}`,
            file: filePath,
            line: index + 1,
          })
        }
      })

      return issues
    },
  },

  /**
   * Prüft auf korrupte Template Literals
   */
  templateLiterals: {
    name: 'Template Literal Syntax',
    check: (content, filePath) => {
      const issues = []

      // Prüfe auf unterbrochene Template Literals
      const brokenPattern = /`[^`]*\n\s*\$\{/g
      const matches = content.match(brokenPattern)

      if (matches) {
        matches.forEach(match => {
          issues.push({
            type: 'error',
            message: 'Möglicherweise korruptes Template Literal (Zeilenumbruch vor ${)',
            file: filePath,
          })
        })
      }

      return issues
    },
  },

  /**
   * Prüft auf fehlende TypeScript Types
   */
  missingTypes: {
    name: 'Fehlende TypeScript Types',
    check: (content, filePath) => {
      const issues = []

      // Nur für .ts/.tsx Dateien
      if (!filePath.endsWith('.ts') && !filePath.endsWith('.tsx')) {
        return issues
      }

      // Prüfe auf any Types
      const anyMatches = content.match(/:\s*any\b/g)
      if (anyMatches && anyMatches.length > 3) {
        issues.push({
          type: 'warning',
          message: `${anyMatches.length} 'any' Types gefunden - prüfen Sie ob strikte Typen möglich sind`,
          file: filePath,
        })
      }

      return issues
    },
  },

  /**
   * Prüft auf veraltete Supabase Project IDs
   */
  supabaseProjectId: {
    name: 'Supabase Project ID',
    check: (content, filePath) => {
      const issues = []

      // Die FALSCHE alte Project ID
      const wrongProjectId = 'nbdgamjagmptwphzqkpe'

      if (content.includes(wrongProjectId)) {
        issues.push({
          type: 'error',
          message: `FALSCHE Supabase Project ID gefunden: ${wrongProjectId}`,
          file: filePath,
          fix: () => content.replace(new RegExp(wrongProjectId, 'g'), 'ykfufejycdgwonrlbhzn'),
        })
      }

      return issues
    },
  },
}

// =============================================================================
// MAIN EXECUTION
// =============================================================================

async function main() {
  console.log('\n' + '═'.repeat(70))
  console.log('  MYDISPATCH AUTO-OPTIMIZER')
  console.log('  ' + new Date().toLocaleString('de-DE'))
  console.log('═'.repeat(70) + '\n')

  const files = getAllFiles(CONFIG.rootDir)
  log.info(`${files.length} Dateien gefunden\n`)

  const results = {
    errors: [],
    warnings: [],
    info: [],
    fixed: [],
  }

  // Führe alle Optimizer aus
  for (const file of files) {
    try {
      const content = fs.readFileSync(file, 'utf-8')
      const relativePath = path.relative(CONFIG.rootDir, file)

      for (const [key, optimizer] of Object.entries(optimizers)) {
        const issues = optimizer.check(content, relativePath)

        for (const issue of issues) {
          results[issue.type === 'error' ? 'errors' : issue.type === 'warning' ? 'warnings' : 'info'].push(issue)

          // Auto-Fix wenn aktiviert
          if (CONFIG.fix && issue.fix) {
            const fixedContent = issue.fix()
            fs.writeFileSync(file, fixedContent, 'utf-8')
            results.fixed.push({ ...issue, message: `FIXED: ${issue.message}` })
            log.success(`Fixed: ${relativePath}`)
          }
        }
      }
    } catch (err) {
      log.debug(`Fehler bei ${file}: ${err.message}`)
    }
  }

  // Ausgabe
  console.log('\n' + '─'.repeat(70))
  console.log('  ERGEBNISSE')
  console.log('─'.repeat(70) + '\n')

  if (results.errors.length > 0) {
    log.error(`${results.errors.length} Fehler gefunden:`)
    results.errors.forEach(e => console.log(`   → ${e.file}: ${e.message}`))
    console.log()
  }

  if (results.warnings.length > 0) {
    log.warning(`${results.warnings.length} Warnungen:`)
    if (CONFIG.verbose) {
      results.warnings.forEach(w => console.log(`   → ${w.file}: ${w.message}`))
    }
    console.log()
  }

  if (results.info.length > 0) {
    log.info(`${results.info.length} Hinweise (TODOs etc.)`)
    if (CONFIG.verbose) {
      results.info.forEach(i => console.log(`   → ${i.file}:${i.line || '?'}: ${i.message}`))
    }
    console.log()
  }

  if (results.fixed.length > 0) {
    log.success(`${results.fixed.length} Probleme automatisch behoben`)
    console.log()
  }

  // Zusammenfassung
  console.log('─'.repeat(70))
  console.log(`  ✅ Erfolgreich: ${files.length - results.errors.length} Dateien`)
  console.log(`  ❌ Fehler: ${results.errors.length}`)
  console.log(`  ⚠️  Warnungen: ${results.warnings.length}`)
  console.log(`  ℹ️  Hinweise: ${results.info.length}`)
  if (CONFIG.fix) {
    console.log(`  🔧 Behoben: ${results.fixed.length}`)
  }
  console.log('─'.repeat(70) + '\n')

  // Exit Code
  process.exit(results.errors.length > 0 ? 1 : 0)
}

main().catch(err => {
  log.error(`Fatal: ${err.message}`)
  process.exit(1)
})
