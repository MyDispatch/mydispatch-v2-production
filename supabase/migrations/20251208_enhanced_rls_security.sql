-- MyDispatch - Enhanced Multi-Tenant RLS Security
-- Session 11: RLS Hardening & Comprehensive Policies
-- Purpose: Defense-in-depth multi-tenant isolation

-- ============================================================================
-- 1. RLS auf audit_logs aktivieren (fehlt noch)
-- ============================================================================

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "admins_can_view_audit_logs"
  ON public.audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only system can insert audit logs
CREATE POLICY "system_can_insert_audit_logs"
  ON public.audit_logs FOR INSERT
  WITH CHECK (true);

-- ============================================================================
-- 2. Team Members RLS Policies erweitern
-- ============================================================================

-- Users can view team members they belong to
CREATE POLICY "users_can_view_team_members"
  ON public.team_members FOR SELECT
  USING (
    user_id = auth.uid() OR
    team_id IN (
      SELECT team_id FROM public.team_members
      WHERE user_id = auth.uid()
    )
  );

-- Team owners can manage members
CREATE POLICY "team_owners_can_manage_members"
  ON public.team_members FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.teams
      WHERE id = team_id AND owner_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_id = team_id AND tm.user_id = auth.uid() AND tm.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "team_owners_can_update_members"
  ON public.team_members FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.teams
      WHERE id = team_id AND owner_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM public.team_members tm
      WHERE tm.team_id = team_id AND tm.user_id = auth.uid() AND tm.role IN ('owner', 'admin')
    )
  );

-- ============================================================================
-- 3. Teams RLS Policies erweitern
-- ============================================================================

-- Team owners/admins can update teams
CREATE POLICY "team_owners_can_update_teams"
  ON public.teams FOR UPDATE
  USING (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.team_members
      WHERE team_id = id AND user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

-- Team owners/admins can delete teams
CREATE POLICY "team_owners_can_delete_teams"
  ON public.teams FOR DELETE
  USING (
    owner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.team_members
      WHERE team_id = id AND user_id = auth.uid() AND role = 'owner'
    )
  );

-- ============================================================================
-- 4. Profiles RLS Policies erweitern
-- ============================================================================

-- Users can insert their own profile (during signup)
CREATE POLICY "users_can_insert_own_profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Users can delete their own profile
CREATE POLICY "users_can_delete_own_profile"
  ON public.profiles FOR DELETE
  USING (auth.uid() = id);

-- Admins can update any profile
CREATE POLICY "admins_can_update_profiles"
  ON public.profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================================
-- 5. Create companies table für Multi-Tenant (neu)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subscription_status TEXT DEFAULT 'trial' CHECK (subscription_status IN ('trial', 'active', 'inactive', 'suspended')),
  subscription_tier TEXT DEFAULT 'starter' CHECK (subscription_tier IN ('starter', 'business', 'enterprise')),
  stripe_customer_id TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Enable RLS on companies
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- Create user_companies junction table für Multi-Tenant
CREATE TABLE IF NOT EXISTS public.user_companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'manager', 'driver', 'customer')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  UNIQUE(user_id, company_id)
);

-- Enable RLS on user_companies
ALTER TABLE public.user_companies ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 6. Companies RLS Policies
-- ============================================================================

-- Users can view companies they belong to
CREATE POLICY "users_can_view_own_companies"
  ON public.companies FOR SELECT
  USING (
    owner_id = auth.uid() OR
    id IN (
      SELECT company_id FROM public.user_companies
      WHERE user_id = auth.uid()
    )
  );

-- Company owners can update their company
CREATE POLICY "company_owners_can_update"
  ON public.companies FOR UPDATE
  USING (owner_id = auth.uid());

-- Company owners can delete their company
CREATE POLICY "company_owners_can_delete"
  ON public.companies FOR DELETE
  USING (owner_id = auth.uid());

-- Admins can insert companies
CREATE POLICY "users_can_create_companies"
  ON public.companies FOR INSERT
  WITH CHECK (owner_id = auth.uid());

-- ============================================================================
-- 7. User Companies RLS Policies
-- ============================================================================

-- Users can view their own company membership
CREATE POLICY "users_can_view_own_membership"
  ON public.user_companies FOR SELECT
  USING (
    user_id = auth.uid() OR
    company_id IN (
      SELECT company_id FROM public.user_companies
      WHERE user_id = auth.uid() AND role IN ('owner', 'admin', 'manager')
    )
  );

-- Company admins can manage members
CREATE POLICY "admins_can_manage_members"
  ON public.user_companies FOR INSERT
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM public.user_companies
      WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

CREATE POLICY "admins_can_update_members"
  ON public.user_companies FOR UPDATE
  USING (
    company_id IN (
      SELECT company_id FROM public.user_companies
      WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

-- ============================================================================
-- 8. Indexes für Performance
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_companies_owner_id ON public.companies(owner_id);
CREATE INDEX IF NOT EXISTS idx_companies_subscription_status ON public.companies(subscription_status);
CREATE INDEX IF NOT EXISTS idx_user_companies_user_id ON public.user_companies(user_id);
CREATE INDEX IF NOT EXISTS idx_user_companies_company_id ON public.user_companies(company_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON public.team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON public.team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- ============================================================================
-- 9. Helper Functions
-- ============================================================================

-- Get user's company_id (for API routes)
CREATE OR REPLACE FUNCTION public.get_user_company_id(user_id UUID)
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT company_id FROM public.user_companies
    WHERE user_id = user_id
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user belongs to company
CREATE OR REPLACE FUNCTION public.user_has_company_access(user_id UUID, company_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_companies
    WHERE user_id = user_id AND company_id = company_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 10. Update profiles table (add company_id denormalization)
-- ============================================================================

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_profiles_company_id ON public.profiles(company_id);

-- ============================================================================
-- 11. Drop duplicate policies (if they exist from migration)
-- ============================================================================

-- Profiles duplicate policies
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- Teams duplicate policies
DROP POLICY IF EXISTS "Users can view teams they belong to" ON public.teams;

-- Recreate with better naming

-- New profiles policies
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE
USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_select_admin" ON public.profiles FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);
