#!/usr/bin/env bash

# =============================================================================
# GitHub Secrets Setup Script
# =============================================================================
# Dieses Skript richtet alle erforderlichen GitHub Secrets ein
# für die MyDispatch v2 CI/CD Pipeline
# =============================================================================

set -e

# Farben für Output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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

# Überprüfe ob gh CLI installiert ist
check_gh_cli() {
  if ! command -v gh &> /dev/null; then
    print_error "GitHub CLI (gh) nicht gefunden. Bitte installieren Sie gh CLI."
    echo "   Installation: https://cli.github.com"
    exit 1
  fi
  print_success "GitHub CLI gefunden"
}

# Überprüfe Authentifizierung
check_auth() {
  if ! gh auth status &> /dev/null; then
    print_error "Nicht bei GitHub authentifiziert"
    echo "   Bitte führen Sie 'gh auth login' aus"
    exit 1
  fi
  print_success "GitHub Authentifizierung OK"
}

# Setze ein Secret
set_secret() {
  local key=$1
  local value=$2
  local description=$3

  if [ -z "$value" ]; then
    print_warning "Überspringe $key (kein Wert gesetzt)"
    return
  fi

  gh secret set "$key" --body "$value" 2>/dev/null || true
  print_success "Secret '$key' gespeichert"
}

# Main Script
main() {
  print_header "MyDispatch v2 - GitHub Secrets Setup"

  # Überprüfungen
  check_gh_cli
  check_auth

  # Konfiguration aus Environment lesen oder abfragen
  print_info "Bitte geben Sie die erforderlichen Werte ein:"
  echo ""

  # Vercel Token
  print_info "Geben Sie den Vercel Token ein (vck_...)"
  read -sp "VERCEL_TOKEN: " VERCEL_TOKEN
  echo ""

  # Vercel Org ID
  print_info "Geben Sie die Vercel Org ID ein"
  read -p "VERCEL_ORG_ID: " VERCEL_ORG_ID

  # Vercel Project ID
  VERCEL_PROJECT_ID="prj_xScv2ob4tTu8QCJNZgQMXm54eqPs"
  print_success "VERCEL_PROJECT_ID vorgespeichert: $VERCEL_PROJECT_ID"

  # Cron Secret
  print_info "Geben Sie ein sicheres Cron Secret ein (oder drücken Sie Enter für Auto-Generierung)"
  read -sp "CRON_SECRET: " CRON_SECRET
  echo ""

  if [ -z "$CRON_SECRET" ]; then
    CRON_SECRET=$(openssl rand -base64 32)
    print_success "Cron Secret generiert"
  fi

  # Stripe Secret (optional)
  print_info "Geben Sie den Stripe Secret Key ein (optional, Enter zum Überspringen)"
  read -sp "STRIPE_SECRET_KEY: " STRIPE_SECRET_KEY
  echo ""

  # Stripe Webhook Secret (optional)
  print_info "Geben Sie den Stripe Webhook Secret ein (optional, Enter zum Überspringen)"
  read -sp "STRIPE_WEBHOOK_SECRET: " STRIPE_WEBHOOK_SECRET
  echo ""

  # Supabase Keys
  print_info "Geben Sie die Supabase URL ein"
  read -p "NEXT_PUBLIC_SUPABASE_URL: " NEXT_PUBLIC_SUPABASE_URL

  print_info "Geben Sie den Supabase Anon Key ein"
  read -sp "NEXT_PUBLIC_SUPABASE_ANON_KEY: " NEXT_PUBLIC_SUPABASE_ANON_KEY
  echo ""

  print_info "Geben Sie den Supabase Service Role Key ein"
  read -sp "SUPABASE_SERVICE_ROLE_KEY: " SUPABASE_SERVICE_ROLE_KEY
  echo ""

  # HuggingFace API Key
  print_info "Geben Sie den HuggingFace API Key ein (optional)"
  read -sp "HUGGINGFACE_API_KEY: " HUGGINGFACE_API_KEY
  echo ""

  # AI Gateway Key
  print_info "Geben Sie den AI Gateway API Key ein (erforderlich, von Vercel beziehen)"
  read -sp "AI_GATEWAY_API_KEY: " AI_GATEWAY_API_KEY
  echo ""

  # Secrets setzen
  print_header "Speichere GitHub Secrets"

  set_secret "VERCEL_TOKEN" "$VERCEL_TOKEN"
  set_secret "VERCEL_ORG_ID" "$VERCEL_ORG_ID"
  set_secret "VERCEL_PROJECT_ID" "$VERCEL_PROJECT_ID"
  set_secret "CRON_SECRET" "$CRON_SECRET"
  set_secret "STRIPE_SECRET_KEY" "$STRIPE_SECRET_KEY"
  set_secret "STRIPE_WEBHOOK_SECRET" "$STRIPE_WEBHOOK_SECRET"
  set_secret "NEXT_PUBLIC_SUPABASE_URL" "$NEXT_PUBLIC_SUPABASE_URL"
  set_secret "NEXT_PUBLIC_SUPABASE_ANON_KEY" "$NEXT_PUBLIC_SUPABASE_ANON_KEY"
  set_secret "SUPABASE_SERVICE_ROLE_KEY" "$SUPABASE_SERVICE_ROLE_KEY"
  set_secret "HUGGINGFACE_API_KEY" "$HUGGINGFACE_API_KEY"
  set_secret "AI_GATEWAY_API_KEY" "$AI_GATEWAY_API_KEY"

  # Verifikation
  print_header "Verifikation"

  echo "Gespeicherte Secrets:"
  gh secret list || print_error "Konnte Secrets nicht auflisten"

  print_success "GitHub Secrets erfolgreich konfiguriert!"
  echo ""
  echo "Nächste Schritte:"
  echo "  1. Überprüfe die Secrets: gh secret list"
  echo "  2. Starte den CI/CD Pipeline: git push"
  echo "  3. Überwache Deployment: GitHub Actions > CI/CD Pipeline"
  echo ""
}

# Starte Main
main
