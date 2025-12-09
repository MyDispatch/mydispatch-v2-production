-- ============================================
-- MyDispatch Database Cleanup Migration
-- Projekt: ykfufejycdgwonrlbhzn (MyDispatch_v0)
-- Erstellt: 2025-12-09
-- ============================================
-- ZWECK:
-- 1. Entferne duplizierte Indexes
-- 2. Entferne alte unoptimierte RLS Policies
-- 3. Fixe Functions mit fehlender search_path
-- ============================================

-- ============================================
-- PART 1: REMOVE DUPLICATE INDEXES
-- ============================================

-- booking_requests: Keep idx_booking_requests_company_id
DROP INDEX IF EXISTS idx_booking_requests_company;

-- communication_log: Keep idx_communication_log_booking_id
DROP INDEX IF EXISTS idx_communication_booking;
DROP INDEX IF EXISTS idx_communication_company;

-- documents: Keep idx_documents_company_id, idx_documents_driver_id
DROP INDEX IF EXISTS idx_documents_company;
DROP INDEX IF EXISTS idx_documents_driver;

-- driver_shifts: Keep idx_driver_shifts_company_id, idx_driver_shifts_driver_id
DROP INDEX IF EXISTS idx_driver_shifts_company;
DROP INDEX IF EXISTS idx_driver_shifts_driver;

-- partner_booking_history: Keep idx_partner_booking_history_partner_booking_id
DROP INDEX IF EXISTS idx_partner_booking_history_booking_id;

-- wiki_documents: Keep idx_wiki_documents_category_id
DROP INDEX IF EXISTS idx_wiki_documents_category;

-- ============================================
-- PART 2: DROP OLD UNOPTIMIZED POLICIES
-- ============================================

-- profiles
DROP POLICY IF EXISTS "profiles_insert" ON profiles;
DROP POLICY IF EXISTS "profiles_select_self" ON profiles;
DROP POLICY IF EXISTS "profiles_update_self" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

-- driver_shifts
DROP POLICY IF EXISTS "Drivers can view own shifts" ON driver_shifts;
DROP POLICY IF EXISTS "Drivers can start/end own shifts" ON driver_shifts;
DROP POLICY IF EXISTS "Company admins can manage all shifts" ON driver_shifts;
DROP POLICY IF EXISTS "View company driver shifts" ON driver_shifts;
DROP POLICY IF EXISTS "Update company driver shifts" ON driver_shifts;
DROP POLICY IF EXISTS "Delete company driver shifts" ON driver_shifts;

-- documents
DROP POLICY IF EXISTS "Drivers can view own documents" ON documents;
DROP POLICY IF EXISTS "Drivers can upload own documents" ON documents;
DROP POLICY IF EXISTS "Company admins can manage all documents" ON documents;

-- customer_accounts
DROP POLICY IF EXISTS "Customers can view own account" ON customer_accounts;
DROP POLICY IF EXISTS "Customers can update own account" ON customer_accounts;
DROP POLICY IF EXISTS "Company admins can view registered customers" ON customer_accounts;

-- booking_requests
DROP POLICY IF EXISTS "Company admins can manage booking requests" ON booking_requests;
DROP POLICY IF EXISTS "Customers can view own requests" ON booking_requests;

-- communication_log
DROP POLICY IF EXISTS "Users can view own communications" ON communication_log;

-- user_companies
DROP POLICY IF EXISTS "Users can view their own company memberships" ON user_companies;
DROP POLICY IF EXISTS "Company owners can manage memberships" ON user_companies;

-- cashbook_entries
DROP POLICY IF EXISTS "View company cashbook entries" ON cashbook_entries;
DROP POLICY IF EXISTS "Create company cashbook entries" ON cashbook_entries;
DROP POLICY IF EXISTS "Update company cashbook entries" ON cashbook_entries;

-- partner_connections
DROP POLICY IF EXISTS "Companies can view their partner connections" ON partner_connections;
DROP POLICY IF EXISTS "Companies can create partner requests" ON partner_connections;
DROP POLICY IF EXISTS "Companies can update their partner connections" ON partner_connections;

-- partner_bookings
DROP POLICY IF EXISTS "Companies can view their partner bookings" ON partner_bookings;
DROP POLICY IF EXISTS "Companies can create partner bookings" ON partner_bookings;
DROP POLICY IF EXISTS "Companies can update partner bookings" ON partner_bookings;

-- partner_messages
DROP POLICY IF EXISTS "Companies can view their partner messages" ON partner_messages;
DROP POLICY IF EXISTS "Companies can send partner messages" ON partner_messages;

-- activity_log
DROP POLICY IF EXISTS "Company members can view activity log" ON activity_log;
DROP POLICY IF EXISTS "Company members can create activity log" ON activity_log;

-- team_invitations
DROP POLICY IF EXISTS "Company admins can manage invitations" ON team_invitations;

-- quotes
DROP POLICY IF EXISTS "Company members can manage quotes" ON quotes;
DROP POLICY IF EXISTS "Company members can manage quote_items" ON quote_items;

-- wiki tables admin
DROP POLICY IF EXISTS "Admins can manage wiki_document_versions" ON wiki_document_versions;
DROP POLICY IF EXISTS "Admins can manage wiki_error_log" ON wiki_error_log;
DROP POLICY IF EXISTS "Admins can manage wiki_todos" ON wiki_todos;

-- vehicle_insurance
DROP POLICY IF EXISTS "Company members can manage vehicle_insurance" ON vehicle_insurance;

-- contact_requests
DROP POLICY IF EXISTS "Admins can manage contact_requests" ON contact_requests;

-- partner_booking_history
DROP POLICY IF EXISTS "Company members can view partner_booking_history" ON partner_booking_history;

-- customer tables
DROP POLICY IF EXISTS "Company members can manage customer_contact_persons" ON customer_contact_persons;
DROP POLICY IF EXISTS "Company members can manage customer_cost_centers" ON customer_cost_centers;

-- booking_history
DROP POLICY IF EXISTS "Company members can view booking_history" ON booking_history;

-- customers
DROP POLICY IF EXISTS "Create company customers" ON customers;
DROP POLICY IF EXISTS "View company customers" ON customers;
DROP POLICY IF EXISTS "Update company customers" ON customers;

-- drivers
DROP POLICY IF EXISTS "View company drivers" ON drivers;
DROP POLICY IF EXISTS "Update company drivers" ON drivers;

-- bookings
DROP POLICY IF EXISTS "Drivers view own bookings" ON bookings;
DROP POLICY IF EXISTS "Drivers update own bookings" ON bookings;

-- wiki tables public
DROP POLICY IF EXISTS "Anyone can read wiki_categories" ON wiki_categories;
DROP POLICY IF EXISTS "Anyone can read wiki_changelog" ON wiki_changelog;
DROP POLICY IF EXISTS "Anyone can read wiki_documents" ON wiki_documents;
DROP POLICY IF EXISTS "Anyone can read wiki_prompts" ON wiki_prompts;

-- vehicles
DROP POLICY IF EXISTS "Create company vehicles" ON vehicles;
DROP POLICY IF EXISTS "View company vehicles" ON vehicles;
DROP POLICY IF EXISTS "Update company vehicles" ON vehicles;

-- ============================================
-- PART 3: FIX FUNCTIONS WITH MUTABLE SEARCH_PATH
-- ============================================
-- WICHTIG: DROP vor CREATE um Parametername-Konflikte zu vermeiden (Error 42P13)
-- PostgreSQL erlaubt keine Änderung von Parameternamen via CREATE OR REPLACE

-- Entferne existierende Funktionen (vermeidet 42P13: cannot change name of input parameter)
DROP FUNCTION IF EXISTS public.get_dashboard_stats(uuid);
DROP FUNCTION IF EXISTS public.check_subscription_active(uuid);
DROP FUNCTION IF EXISTS public.create_master_admin();

-- Fix get_dashboard_stats function
CREATE OR REPLACE FUNCTION public.get_dashboard_stats(p_company_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'total_bookings', (SELECT count(*) FROM bookings WHERE company_id = p_company_id),
    'total_drivers', (SELECT count(*) FROM drivers WHERE company_id = p_company_id),
    'total_vehicles', (SELECT count(*) FROM vehicles WHERE company_id = p_company_id),
    'total_customers', (SELECT count(*) FROM customers WHERE company_id = p_company_id),
    'pending_bookings', (SELECT count(*) FROM bookings WHERE company_id = p_company_id AND status = 'pending'),
    'active_drivers', (SELECT count(*) FROM driver_shifts WHERE company_id = p_company_id AND status = 'active')
  ) INTO result;

  RETURN result;
END;
$$;

-- Fix check_subscription_active function
CREATE OR REPLACE FUNCTION public.check_subscription_active(p_company_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  sub_status text;
BEGIN
  SELECT subscription_status INTO sub_status
  FROM companies
  WHERE id = p_company_id;

  RETURN sub_status IN ('active', 'trial');
END;
$$;

-- Fix create_master_admin function
CREATE OR REPLACE FUNCTION public.create_master_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if the email is the master admin email
  IF NEW.email = 'nexify.login@gmail.com' THEN
    -- Update the profile to have admin role
    UPDATE profiles
    SET role = 'admin'
    WHERE id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$;

-- ============================================
-- PART 4: GRANT EXECUTE PERMISSIONS
-- ============================================

GRANT EXECUTE ON FUNCTION public.get_dashboard_stats(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_subscription_active(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_master_admin() TO authenticated;

-- ============================================
-- VERIFICATION QUERY (run after migration)
-- ============================================
-- SELECT
--   proname as function_name,
--   pg_get_functiondef(oid) as definition
-- FROM pg_proc
-- WHERE pronamespace = 'public'::regnamespace
-- AND proname IN ('get_dashboard_stats', 'check_subscription_active', 'create_master_admin');
