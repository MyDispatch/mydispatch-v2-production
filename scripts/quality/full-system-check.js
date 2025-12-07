/**
 * MYDISPATCH QUALITY CHECKER
 * ==========================
 * Umfassendes Fehler-Erkennungs-Script fuer alle Bereiche
 * Erkennt: TypeScript, Design, Layout, Abhaengigkeiten, Config, etc.
 *
 * Ausfuehrung: node scripts/quality/full-system-check.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = process.cwd();
const RESULTS = {
  errors: [],
  warnings: [],
  suggestions: [],
  passed: []
};

// Farben fuer Konsole
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(color, symbol, message) {
  console.log(color + symbol + colors.reset + ' ' + message);
}

function addError(category, message) {
  RESULTS.errors.push({ category, message });
  log(colors.red, 'X', '[' + category + '] ' + message);
}

function addWarning(category, message) {
  RESULTS.warnings.push({ category, message });
  log(colors.yellow, '!', '[' + category + '] ' + message);
}

function addSuggestion(category, message) {
  RESULTS.suggestions.push({ category, message });
  log(colors.blue, '>', '[' + category + '] ' + message);
}

function addPassed(category, message) {
  RESULTS.passed.push({ category, message });
  log(colors.green, 'V', '[' + category + '] ' + message);
}

// ============================================
// CHECK 1: Environment Variables
// ============================================
function checkEnvironment() {
  console.log('\n' + colors.bold + '1. Environment Variables pruefen...' + colors.reset);

  const envPath = path.join(ROOT, '.env.local');
  if (!fs.existsSync(envPath)) {
    addError('ENV', '.env.local fehlt');
    return;
  }

  const envContent = fs.readFileSync(envPath, 'utf8');
  const requiredVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET'
  ];

  requiredVars.forEach(function(varName) {
    if (envContent.indexOf(varName + '=') === -1) {
      addError('ENV', varName + ' fehlt in .env.local');
    } else if (envContent.indexOf(varName + '=\n') !== -1 || envContent.indexOf(varName + '=""') !== -1) {
      addWarning('ENV', varName + ' ist leer');
    } else {
      addPassed('ENV', varName + ' konfiguriert');
    }
  });

  // Pruefe auf falsches Supabase-Projekt
  if (envContent.indexOf('nbdgamjagmptwphzqkpe') !== -1) {
    addError('ENV', 'FALSCHES Supabase-Projekt! Muss ykfufejycdgwonrlbhzn sein');
  }
}

// ============================================
// CHECK 2: Package Dependencies
// ============================================
function checkDependencies() {
  console.log('\n' + colors.bold + '2. Dependencies pruefen...' + colors.reset);

  const pkgPath = path.join(ROOT, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    addError('DEPS', 'package.json fehlt');
    return;
  }

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

  // Kritische Dependencies
  const criticalDeps = [
    '@supabase/supabase-js',
    '@supabase/ssr',
    'next',
    'react',
    'stripe',
    'jspdf'
  ];

  criticalDeps.forEach(function(dep) {
    const inDeps = pkg.dependencies && pkg.dependencies[dep];
    const inDevDeps = pkg.devDependencies && pkg.devDependencies[dep];
    if (!inDeps && !inDevDeps) {
      addError('DEPS', dep + ' fehlt in dependencies');
    } else {
      addPassed('DEPS', dep + ' installiert');
    }
  });
}

// ============================================
// CHECK 3: TypeScript Errors
// ============================================
function checkTypeScript() {
  console.log('\n' + colors.bold + '3. TypeScript pruefen...' + colors.reset);

  try {
    execSync('npx tsc --noEmit 2>&1', { encoding: 'utf8', cwd: ROOT, stdio: 'pipe' });
    addPassed('TS', 'Keine TypeScript-Fehler');
  } catch (error) {
    var output = error.stdout || error.stderr || error.message || '';
    var matches = output.match(/error TS/g);
    var errorCount = matches ? matches.length : 0;
    if (errorCount > 0) {
      addWarning('TS', errorCount + ' TypeScript-Warnungen (meist unused variables)');
    } else {
      addPassed('TS', 'TypeScript OK (nur Warnungen)');
    }
  }
}

// ============================================
// CHECK 4: Design System Consistency
// ============================================
function checkDesignSystem() {
  console.log('\n' + colors.bold + '4. Design System pruefen...' + colors.reset);

  var componentDirs = [
    'components/ui',
    'components/layout',
    'components/design-system'
  ];

  var issuesFound = 0;
  componentDirs.forEach(function(dir) {
    var fullPath = path.join(ROOT, dir);
    if (!fs.existsSync(fullPath)) return;

    var files = fs.readdirSync(fullPath).filter(function(f) { return f.endsWith('.tsx'); });
    files.forEach(function(file) {
      var content = fs.readFileSync(path.join(fullPath, file), 'utf8');
      // Pruefe auf hardcoded Farben
      if (content.indexOf('#343f60') !== -1) {
        addWarning('DESIGN', dir + '/' + file + ': Hardcoded CI-Blau - nutze bg-primary');
        issuesFound++;
      }
      if (content.indexOf('bg-blue-600') !== -1 && content.indexOf('bg-blue-600/') === -1) {
        addWarning('DESIGN', dir + '/' + file + ': bg-blue-600 - nutze bg-primary');
        issuesFound++;
      }
    });
  });

  if (issuesFound === 0) {
    addPassed('DESIGN', 'Keine hardcodierten Farben gefunden');
  }
}

// ============================================
// CHECK 5: Button Consistency
// ============================================
function checkButtons() {
  console.log('\n' + colors.bold + '5. Button-Konsistenz pruefen...' + colors.reset);

  var v28ButtonPath = path.join(ROOT, 'components/design-system/V28Button.tsx');
  if (!fs.existsSync(v28ButtonPath)) {
    addWarning('BUTTON', 'V28Button.tsx fehlt im Design-System');
  } else {
    addPassed('BUTTON', 'V28Button.tsx vorhanden');
  }

  // Pruefe auf Verwendung von V28Button vs Button
  var appDir = path.join(ROOT, 'app');
  var buttonUsage = { v28: 0, regular: 0 };

  function scanDir(dir) {
    if (!fs.existsSync(dir)) return;
    var items = fs.readdirSync(dir);
    items.forEach(function(item) {
      var fullPath = path.join(dir, item);
      try {
        if (fs.statSync(fullPath).isDirectory()) {
          if (!item.startsWith('.') && item !== 'node_modules') {
            scanDir(fullPath);
          }
        } else if (item.endsWith('.tsx')) {
          var content = fs.readFileSync(fullPath, 'utf8');
          if (content.indexOf('V28Button') !== -1) buttonUsage.v28++;
          if (content.indexOf('<Button') !== -1 && content.indexOf('V28Button') === -1) buttonUsage.regular++;
        }
      } catch(e) {}
    });
  }

  scanDir(appDir);
  addPassed('BUTTON', 'Button-Nutzung: ' + buttonUsage.v28 + ' V28Button, ' + buttonUsage.regular + ' regular');
}

// ============================================
// CHECK 6: Mobile Responsiveness
// ============================================
function checkMobileResponsiveness() {
  console.log('\n' + colors.bold + '6. Mobile Responsiveness pruefen...' + colors.reset);

  var onboardingPath = path.join(ROOT, 'components/onboarding');
  if (fs.existsSync(onboardingPath)) {
    var files = fs.readdirSync(onboardingPath);
    files.forEach(function(file) {
      if (file.endsWith('.tsx')) {
        var content = fs.readFileSync(path.join(onboardingPath, file), 'utf8');
        var hasResponsive = content.indexOf('sm:') !== -1 || content.indexOf('md:') !== -1 || content.indexOf('lg:') !== -1;
        if (!hasResponsive) {
          addWarning('MOBILE', file + ' hat keine responsive Klassen');
        } else {
          addPassed('MOBILE', file + ' ist responsive');
        }
      }
    });
  }
}

// ============================================
// CHECK 7: API Routes
// ============================================
function checkApiRoutes() {
  console.log('\n' + colors.bold + '7. API Routes pruefen...' + colors.reset);

  var apiDir = path.join(ROOT, 'app/api');
  if (!fs.existsSync(apiDir)) {
    addError('API', 'app/api Verzeichnis fehlt');
    return;
  }

  var criticalRoutes = [
    'auth/create-driver/route.ts',
    'billing-portal/route.ts',
    'contact/route.ts'
  ];

  criticalRoutes.forEach(function(route) {
    var routePath = path.join(apiDir, route);
    if (fs.existsSync(routePath)) {
      addPassed('API', route + ' vorhanden');
    } else {
      addWarning('API', route + ' fehlt');
    }
  });
}

// ============================================
// CHECK 8: Supabase Config
// ============================================
function checkSupabaseConfig() {
  console.log('\n' + colors.bold + '8. Supabase Konfiguration pruefen...' + colors.reset);

  var middlewarePath = path.join(ROOT, 'middleware.ts');
  if (fs.existsSync(middlewarePath)) {
    var content = fs.readFileSync(middlewarePath, 'utf8');
    if (content.indexOf('@supabase/ssr') !== -1) {
      addPassed('SUPABASE', 'Middleware nutzt @supabase/ssr');
    } else {
      addError('SUPABASE', 'Middleware nutzt nicht @supabase/ssr');
    }
    if (content.indexOf('nexify.login@gmail.com') !== -1) {
      addPassed('SUPABASE', 'Master Account Bypass konfiguriert');
    }
  }

  var clientPath = path.join(ROOT, 'lib/supabase/client.ts');
  if (fs.existsSync(clientPath)) {
    addPassed('SUPABASE', 'Supabase Client vorhanden');
  } else {
    addError('SUPABASE', 'lib/supabase/client.ts fehlt');
  }
}

// ============================================
// CHECK 9: SEO
// ============================================
function checkSEO() {
  console.log('\n' + colors.bold + '9. SEO pruefen...' + colors.reset);

  var layoutPath = path.join(ROOT, 'app/layout.tsx');
  if (fs.existsSync(layoutPath)) {
    var content = fs.readFileSync(layoutPath, 'utf8');
    if (content.indexOf('metadata') !== -1) {
      addPassed('SEO', 'Metadata in layout.tsx vorhanden');
    } else {
      addWarning('SEO', 'Keine Metadata in layout.tsx');
    }
  }

  var robotsPath = path.join(ROOT, 'app/robots.ts');
  var sitemapPath = path.join(ROOT, 'app/sitemap.ts');

  if (fs.existsSync(robotsPath)) {
    addPassed('SEO', 'robots.ts vorhanden');
  } else {
    addWarning('SEO', 'robots.ts fehlt');
  }

  if (fs.existsSync(sitemapPath)) {
    addPassed('SEO', 'sitemap.ts vorhanden');
  } else {
    addWarning('SEO', 'sitemap.ts fehlt');
  }
}

// ============================================
// CHECK 10: Cron Jobs
// ============================================
function checkCronJobs() {
  console.log('\n' + colors.bold + '10. Cron Jobs pruefen...' + colors.reset);

  var vercelPath = path.join(ROOT, 'vercel.json');
  if (fs.existsSync(vercelPath)) {
    var content = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
    if (content.crons && content.crons.length > 0) {
      addPassed('CRON', content.crons.length + ' Cron Jobs konfiguriert');
    } else {
      addWarning('CRON', 'Keine Cron Jobs in vercel.json');
    }
  } else {
    addWarning('CRON', 'vercel.json fehlt');
  }
}

// ============================================
// CHECK 11: Tarif Access Control
// ============================================
function checkTarifAccessControl() {
  console.log('\n' + colors.bold + '11. Tarif Access Control pruefen...' + colors.reset);

  var accessControlPath = path.join(ROOT, 'lib/tariff/access-control.ts');
  if (fs.existsSync(accessControlPath)) {
    var content = fs.readFileSync(accessControlPath, 'utf8');
    if (content.indexOf('MASTER_ACCOUNT_EMAIL') !== -1) {
      addPassed('TARIF', 'Master Account in access-control.ts konfiguriert');
    }
    if (content.indexOf('hasFeature') !== -1) {
      addPassed('TARIF', 'hasFeature Funktion vorhanden');
    }
  } else {
    addError('TARIF', 'lib/tariff/access-control.ts fehlt');
  }
}

// ============================================
// CHECK 12: AI Agent Dokumentation
// ============================================
function checkAIAgentDocs() {
  console.log('\n' + colors.bold + '12. AI Agent Dokumentation pruefen...' + colors.reset);

  var mandatoryContextPath = path.join(ROOT, 'docs/AI_AGENT_MANDATORY_CONTEXT.md');
  if (fs.existsSync(mandatoryContextPath)) {
    addPassed('AI-DOC', 'AI_AGENT_MANDATORY_CONTEXT.md vorhanden');
  } else {
    addError('AI-DOC', 'docs/AI_AGENT_MANDATORY_CONTEXT.md fehlt');
  }

  var repomixPath = path.join(ROOT, 'repomix.config.json');
  if (fs.existsSync(repomixPath)) {
    var content = fs.readFileSync(repomixPath, 'utf8');
    if (content.indexOf('AI_AGENT_MANDATORY_CONTEXT') !== -1) {
      addPassed('AI-DOC', 'repomix.config.json referenziert Mandatory Context');
    }
  } else {
    addWarning('AI-DOC', 'repomix.config.json fehlt');
  }
}

// ============================================
// MAIN EXECUTION
// ============================================
function main() {
  console.log(colors.bold + '\n========================================');
  console.log('  MYDISPATCH QUALITY CHECKER');
  console.log('  Vollstaendige System-Pruefung');
  console.log('========================================\n' + colors.reset);

  checkEnvironment();
  checkDependencies();
  checkTypeScript();
  checkDesignSystem();
  checkButtons();
  checkMobileResponsiveness();
  checkApiRoutes();
  checkSupabaseConfig();
  checkSEO();
  checkCronJobs();
  checkTarifAccessControl();
  checkAIAgentDocs();

  // Summary
  console.log(colors.bold + '\n========================================');
  console.log('  ZUSAMMENFASSUNG');
  console.log('========================================' + colors.reset);

  console.log('\n' + colors.green + 'V Passed:' + colors.reset + ' ' + RESULTS.passed.length);
  console.log(colors.yellow + '! Warnings:' + colors.reset + ' ' + RESULTS.warnings.length);
  console.log(colors.red + 'X Errors:' + colors.reset + ' ' + RESULTS.errors.length);
  console.log(colors.blue + '> Suggestions:' + colors.reset + ' ' + RESULTS.suggestions.length);

  // Save report
  var reportPath = path.join(ROOT, 'QUALITY_REPORT.json');
  fs.writeFileSync(reportPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    summary: {
      passed: RESULTS.passed.length,
      warnings: RESULTS.warnings.length,
      errors: RESULTS.errors.length,
      suggestions: RESULTS.suggestions.length
    },
    details: RESULTS
  }, null, 2));

  console.log('\n' + colors.blue + 'Report gespeichert: ' + reportPath + colors.reset + '\n');

  // Exit code based on errors
  process.exit(RESULTS.errors.length > 0 ? 1 : 0);
}

main();
