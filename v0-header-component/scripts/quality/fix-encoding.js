/* eslint-disable */
/* eslint-env node */
/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-var-requires */
/**
 * MYDISPATCH ENCODING FIXER
 * =========================
 * Korrigiert UTF-8 Mojibake in allen TSX/TS Dateien
 *
 * Ausfuehrung: node scripts/quality/fix-encoding.js
 */

const fs = require('fs')
const path = require('path')

const ROOT = process.cwd()

// Mojibake zu korrekten Zeichen Mapping (hex escaped)
const REPLACEMENTS = [
  // Umlaute
  ['\u00C3\u00A4', '\u00E4'], // ae
  ['\u00C3\u00B6', '\u00F6'], // oe
  ['\u00C3\u00BC', '\u00FC'], // ue
  ['\u00C3\u0084', '\u00C4'], // Ae
  ['\u00C3\u0096', '\u00D6'], // Oe
  ['\u00C3\u009C', '\u00DC'], // Ue
  ['\u00C3\u009F', '\u00DF'], // ss (eszett)
  // Euro
  ['\u00E2\u0082\u00AC', '\u20AC'], // Euro
  // Section sign
  ['\u00C2\u00A7', '\u00A7'], // section
  ['\u00C2\u00A9', '\u00A9'], // copyright
  // Stray C2
  ['\u00C2 ', ' '],
]

let fixedFiles = 0
let totalReplacements = 0

function fixFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8')
    const originalContent = content
    let fileReplacements = 0

    REPLACEMENTS.forEach(function (pair) {
      const bad = pair[0]
      const good = pair[1]
      let count = 0
      while (content.indexOf(bad) !== -1) {
        content = content.replace(bad, good)
        count++
      }
      fileReplacements += count
    })

    if (content !== originalContent) {
      fs.writeFileSync(filePath, content, 'utf8')
      console.log(
        'Fixed: ' + path.relative(ROOT, filePath) + ' (' + fileReplacements + ' replacements)'
      )
      fixedFiles++
      totalReplacements += fileReplacements
    }
  } catch (error) {
    console.error('Error processing ' + filePath + ': ' + error.message)
  }
}

function scanDirectory(dir) {
  if (!fs.existsSync(dir)) return

  const items = fs.readdirSync(dir)

  items.forEach(function (item) {
    const fullPath = path.join(dir, item)

    try {
      const stat = fs.statSync(fullPath)

      if (stat.isDirectory()) {
        if (!item.startsWith('.') && item !== 'node_modules' && item !== '.next') {
          scanDirectory(fullPath)
        }
      } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
        fixFile(fullPath)
      }
    } catch (_error) {
      // Skip inaccessible files
    }
  })
}

console.log('\n========================================')
console.log('  MYDISPATCH ENCODING FIXER')
console.log('  Korrigiert UTF-8 Mojibake')
console.log('========================================\n')

// Scan directories
scanDirectory(path.join(ROOT, 'app'))
scanDirectory(path.join(ROOT, 'components'))
scanDirectory(path.join(ROOT, 'lib'))

console.log('\n========================================')
console.log('  ERGEBNIS')
console.log('========================================')
console.log('Dateien korrigiert: ' + fixedFiles)
console.log('Ersetzungen gesamt: ' + totalReplacements)
console.log('========================================\n')
