#!/usr/bin/env bash

# =============================================================================
# MCP Servers Health Check & Validation Script
# =============================================================================
# Validiert alle MCP Server Konfigurationen und Verbindungen

set -e

# Farben
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Funktionen
print_header() {
  echo -e "\n${BLUE}═══════════════════════════════════════════════════════════${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}\n"
}

print_success() {
  echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
  echo -e "${RED}✗ $1${NC}"
}

print_warning() {
  echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
  echo -e "${BLUE}ℹ $1${NC}"
}

# Überprüfe Secrets
check_secrets() {
  print_header "1. Überprüfe GitHub Secrets"

  local secrets=(
    "VERCEL_TOKEN"
    "VERCEL_ORG_ID"
    "VERCEL_PROJECT_ID"
    "GITHUB_TOKEN"
    "NEXT_PUBLIC_SUPABASE_URL"
    "SUPABASE_SERVICE_ROLE_KEY"
    "STRIPE_SECRET_KEY"
    "RESEND_API_KEY"
    "HUGGINGFACE_READ_TOKEN"
    "CRON_SECRET"
  )

  for secret in "${secrets[@]}"; do
    if gh secret list | grep -q "^$secret"; then
      print_success "Secret '$secret' existiert"
    else
      print_warning "Secret '$secret' fehlt - bitte einrichten"
    fi
  done
}

# Test Supabase Verbindung
test_supabase() {
  print_header "2. Teste Supabase Verbindung"

  if [ -z "$SUPABASE_SERVICE_ROLE_KEY" ]; then
    print_error "SUPABASE_SERVICE_ROLE_KEY nicht gesetzt"
    return 1
  fi

  print_info "Teste Supabase API..."
  if curl -s -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
    "https://ykfufejycdgwonrlbhzn.supabase.co/rest/v1/" &>/dev/null; then
    print_success "Supabase API erreichbar"
  else
    print_error "Supabase API nicht erreichbar"
  fi
}

# Test Vercel Verbindung
test_vercel() {
  print_header "3. Teste Vercel Verbindung"

  if [ -z "$VERCEL_TOKEN" ]; then
    print_error "VERCEL_TOKEN nicht gesetzt"
    return 1
  fi

  print_info "Teste Vercel API..."
  if curl -s -H "Authorization: Bearer $VERCEL_TOKEN" \
    "https://api.vercel.com/v2/user" | grep -q "email"; then
    print_success "Vercel API erreichbar"
  else
    print_error "Vercel API nicht erreichbar"
  fi

  print_info "Überprüfe Vercel Project..."
  if curl -s -H "Authorization: Bearer $VERCEL_TOKEN" \
    "https://api.vercel.com/v2/projects/$VERCEL_PROJECT_ID" | grep -q "prj_"; then
    print_success "Vercel Project $VERCEL_PROJECT_ID erreichbar"
  else
    print_error "Vercel Project nicht erreichbar"
  fi
}

# Test GitHub Verbindung
test_github() {
  print_header "4. Teste GitHub Verbindung"

  if [ -z "$GITHUB_TOKEN" ]; then
    print_error "GITHUB_TOKEN nicht gesetzt"
    return 1
  fi

  print_info "Teste GitHub API..."
  if gh api user &>/dev/null; then
    print_success "GitHub API erreichbar"
  else
    print_error "GitHub API nicht erreichbar"
  fi

  print_info "Überprüfe Repository..."
  if gh repo view MyDispatch/mydispatch-v2-production &>/dev/null; then
    print_success "Repository MyDispatch/mydispatch-v2-production erreichbar"
  else
    print_error "Repository nicht erreichbar"
  fi
}

# Test Stripe Verbindung
test_stripe() {
  print_header "5. Teste Stripe Verbindung"

  if [ -z "$STRIPE_SECRET_KEY" ]; then
    print_warning "STRIPE_SECRET_KEY nicht gesetzt - überspringe Test"
    return
  fi

  print_info "Teste Stripe API..."
  if curl -s -u "$STRIPE_SECRET_KEY:" \
    "https://api.stripe.com/v1/account" | grep -q "id"; then
    print_success "Stripe API erreichbar"
  else
    print_error "Stripe API nicht erreichbar"
  fi
}

# Überprüfe Konfigurationsdateien
check_configs() {
  print_header "6. Überprüfe MCP Konfigurationsdateien"

  local configs=(
    "config/mcp-supabase.json"
    "config/mcp-vercel.json"
    "config/mcp-github.json"
    "config/mcp-huggingface.json"
    "config/mcp-complete.json"
  )

  for config in "${configs[@]}"; do
    if [ -f "$config" ]; then
      if jq empty "$config" 2>/dev/null; then
        print_success "Config '$config' gültig"
      else
        print_error "Config '$config' ungüliges JSON"
      fi
    else
      print_error "Config '$config' fehlt"
    fi
  done
}

# Überprüfe Cron Jobs
check_crons() {
  print_header "7. Überprüfe Cron Job Konfiguration"

  if [ -f "vercel.json" ]; then
    local cron_count=$(jq '.crons | length' vercel.json)
    print_info "Gefundene Cron Jobs: $cron_count"

    jq '.crons[] | "\(.path): \(.schedule)"' vercel.json | while read -r line; do
      echo "  $line"
    done

    if [ "$cron_count" -eq 5 ]; then
      print_success "Alle 5 Cron Jobs konfiguriert"
    else
      print_warning "$cron_count Cron Jobs gefunden (erwartet: 5)"
    fi
  fi
}

# Überprüfe Environment Variables
check_env() {
  print_header "8. Überprüfe Environment Variablen"

  local vars=(
    "VERCEL_TOKEN"
    "VERCEL_PROJECT_ID"
    "GITHUB_TOKEN"
    "SUPABASE_SERVICE_ROLE_KEY"
    "STRIPE_SECRET_KEY"
    "RESEND_API_KEY"
  )

  for var in "${vars[@]}"; do
    if [ -n "${!var}" ]; then
      local value="${!var}"
      local masked="${value:0:4}****${value: -4}"
      print_success "$var = $masked"
    else
      print_warning "$var nicht gesetzt"
    fi
  done
}

# Main
main() {
  print_header "MyDispatch MCP Servers Health Check"

  check_secrets
  check_configs
  check_env
  check_crons

  print_header "Teste API Verbindungen"

  test_supabase || true
  test_vercel || true
  test_github || true
  test_stripe || true

  print_header "✅ Health Check Abgeschlossen"

  echo "Nächste Schritte:"
  echo "  1. Überprüfe alle fehlenden Secrets: gh secret list"
  echo "  2. Starte Deployment: git push origin fix/master-account-dashboard"
  echo "  3. Überwache Logs: gh run watch"
  echo "  4. Überprüfe Vercel: https://vercel.com/mydispatchs-projects"
  echo ""
}

main
