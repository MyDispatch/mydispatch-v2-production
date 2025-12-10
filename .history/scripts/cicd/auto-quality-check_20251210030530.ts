/**
 * Auto Quality Check Script
 * Führt automatisierte Qualitätsprüfungen durch
 */

import { execSync } from 'child_process'

interface CheckResult {
  name: string
  passed: boolean
  duration: number
  message?: string
}

const results: CheckResult[] = []

function runCheck(name: string, command: string): boolean {
  const start = Date.now()
  console.log(`\n🔍 ${name}...`)

  try {
    execSync(command, { stdio: 'inherit', encoding: 'utf8' })
    const duration = Date.now() - start
    results.push({ name, passed: true, duration })
    console.log(`✅ ${name} bestanden (${duration}ms)`)
    return true
  } catch (error) {
    const duration = Date.now() - start
    results.push({
      name,
      passed: false,
      duration,
      message: error instanceof Error ? error.message : 'Unbekannter Fehler',
    })
    console.log(`❌ ${name} fehlgeschlagen (${duration}ms)`)
    return false
  }
}

async function main() {
  console.log('🚀 MyDispatch Quality Check\n')
  console.log('='.repeat(50))

  const startTime = Date.now()

  // Run checks
  const lintOk = runCheck('ESLint', 'pnpm lint')
  const typeOk = runCheck('TypeScript', 'pnpm type-check')

  const totalDuration = Date.now() - startTime

  // Summary
  console.log('\n' + '='.repeat(50))
  console.log('📊 Zusammenfassung')
  console.log('='.repeat(50))
  console.log(`   ESLint: ${lintOk ? '✅' : '❌'}`)
  console.log(`   TypeScript: ${typeOk ? '✅' : '❌'}`)

  const passed = results.filter((r) => r.passed).length
  const failed = results.filter((r) => !r.passed).length

  console.log(`\n✅ Bestanden: ${passed}`)
  console.log(`❌ Fehlgeschlagen: ${failed}`)
  console.log(`⏱️  Gesamtdauer: ${totalDuration}ms`)

  if (failed > 0) {
    console.log('\n❌ Quality Check fehlgeschlagen!')
    process.exit(1)
  } else {
    console.log('\n✅ Alle Quality Checks bestanden!')
    process.exit(0)
  }
}

main()
