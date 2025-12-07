# =============================================================================
# MYDISPATCH INFRASTRUCTURE AS CODE (TERRAFORM)
# =============================================================================
# Open Source Infrastructure Management
#
# Komponenten:
# - Vercel Deployment
# - Supabase Backend
# - DNS & Domain
# - Monitoring & Alerts
#
# VERWENDUNG:
#   terraform init
#   terraform plan
#   terraform apply
# =============================================================================

terraform {
  required_version = ">= 1.5.0"

  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "~> 1.0"
    }
    supabase = {
      source  = "supabase/supabase"
      version = "~> 1.0"
    }
  }

  # Remote State (optional - für Team-Arbeit)
  # backend "s3" {
  #   bucket = "mydispatch-terraform-state"
  #   key    = "production/terraform.tfstate"
  #   region = "eu-central-1"
  # }
}

# =============================================================================
# VARIABLEN
# =============================================================================

variable "project_name" {
  description = "Name des Projekts"
  type        = string
  default     = "mydispatch"
}

variable "environment" {
  description = "Deployment Environment"
  type        = string
  default     = "production"
  validation {
    condition     = contains(["development", "staging", "production"], var.environment)
    error_message = "Environment muss development, staging oder production sein."
  }
}

variable "domain" {
  description = "Primäre Domain"
  type        = string
  default     = "my-dispatch.de"
}

variable "vercel_token" {
  description = "Vercel API Token"
  type        = string
  sensitive   = true
}

variable "supabase_access_token" {
  description = "Supabase Access Token"
  type        = string
  sensitive   = true
}

variable "supabase_project_id" {
  description = "Supabase Projekt ID"
  type        = string
  default     = "ykfufejycdgwonrlbhzn"
}

variable "stripe_secret_key" {
  description = "Stripe Secret Key"
  type        = string
  sensitive   = true
}

variable "stripe_webhook_secret" {
  description = "Stripe Webhook Secret"
  type        = string
  sensitive   = true
}

variable "stripe_publishable_key" {
  description = "Stripe Publishable Key"
  type        = string
}

# =============================================================================
# PROVIDER KONFIGURATION
# =============================================================================

provider "vercel" {
  api_token = var.vercel_token
}

provider "supabase" {
  access_token = var.supabase_access_token
}

# =============================================================================
# VERCEL PROJEKT
# =============================================================================

resource "vercel_project" "mydispatch" {
  name      = "${var.project_name}-v2-${var.environment}"
  framework = "nextjs"

  git_repository = {
    type = "github"
    repo = "MyDispatch/mydispatch-v2-production"
  }

  build_command    = "pnpm build"
  output_directory = ".next"
  install_command  = "pnpm install"

  # Environment Variables
  environment = [
    {
      key    = "NEXT_PUBLIC_SUPABASE_URL"
      value  = "https://${var.supabase_project_id}.supabase.co"
      target = ["production", "preview"]
    },
    {
      key    = "NEXT_PUBLIC_APP_URL"
      value  = "https://${var.domain}"
      target = ["production"]
    },
    {
      key    = "NEXT_PUBLIC_APP_URL"
      value  = "https://${var.project_name}-preview.vercel.app"
      target = ["preview"]
    },
    {
      key    = "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"
      value  = var.stripe_publishable_key
      target = ["production", "preview"]
    },
    {
      key       = "STRIPE_SECRET_KEY"
      value     = var.stripe_secret_key
      target    = ["production"]
      sensitive = true
    },
    {
      key       = "STRIPE_WEBHOOK_SECRET"
      value     = var.stripe_webhook_secret
      target    = ["production"]
      sensitive = true
    }
  ]

  # Serverless Function Regionen
  serverless_function_region = "fra1" # Frankfurt

  # Protection
  protection_bypass_for_automation = true
}

# =============================================================================
# VERCEL DOMAIN
# =============================================================================

resource "vercel_project_domain" "primary" {
  project_id = vercel_project.mydispatch.id
  domain     = var.domain
}

resource "vercel_project_domain" "www" {
  project_id = vercel_project.mydispatch.id
  domain     = "www.${var.domain}"
}

# =============================================================================
# OUTPUTS
# =============================================================================

output "project_id" {
  description = "Vercel Project ID"
  value       = vercel_project.mydispatch.id
}

output "project_url" {
  description = "Vercel Project URL"
  value       = "https://${var.domain}"
}

output "supabase_url" {
  description = "Supabase URL"
  value       = "https://${var.supabase_project_id}.supabase.co"
}

output "api_health_endpoint" {
  description = "Health Check Endpoint"
  value       = "https://${var.domain}/api/health"
}
