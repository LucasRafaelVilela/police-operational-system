-- =====================================================
-- Script: 002_create_failures.sql
-- Description: Create operational failures tracking table
-- =====================================================

-- Create enums
CREATE TYPE failure_severity AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE failure_status AS ENUM ('open', 'investigating', 'resolved', 'closed');
CREATE TYPE failure_category AS ENUM ('system', 'procedural', 'communication', 'equipment', 'human_error', 'other');

-- Create failures table
CREATE TABLE IF NOT EXISTS public.failures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category failure_category NOT NULL,
  severity failure_severity NOT NULL,
  status failure_status NOT NULL DEFAULT 'open',
  location TEXT,
  affected_systems TEXT[],
  root_cause TEXT,
  corrective_actions TEXT,
  reported_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.failures ENABLE ROW LEVEL SECURITY;

-- RLS Policies - All authenticated users can read
CREATE POLICY "failures_select_all" 
  ON public.failures FOR SELECT 
  USING (auth.uid() IS NOT NULL);

-- Only operators and admins can insert
CREATE POLICY "failures_insert_authorized" 
  ON public.failures FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role IN ('admin', 'operator')
    )
  );

-- Operators can update their own, admins can update all
CREATE POLICY "failures_update_authorized" 
  ON public.failures FOR UPDATE 
  USING (
    reported_by = auth.uid() OR
    assigned_to = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only admins can delete
CREATE POLICY "failures_delete_admin" 
  ON public.failures FOR DELETE 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create indexes for performance
CREATE INDEX idx_failures_status ON public.failures(status);
CREATE INDEX idx_failures_severity ON public.failures(severity);
CREATE INDEX idx_failures_category ON public.failures(category);
CREATE INDEX idx_failures_reported_by ON public.failures(reported_by);
CREATE INDEX idx_failures_assigned_to ON public.failures(assigned_to);
CREATE INDEX idx_failures_occurred_at ON public.failures(occurred_at DESC);
CREATE INDEX idx_failures_detected_at ON public.failures(detected_at DESC);
CREATE INDEX idx_failures_metadata ON public.failures USING gin(metadata);

-- Create updated_at trigger
CREATE TRIGGER update_failures_updated_at
  BEFORE UPDATE ON public.failures
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Auto-set resolved_at when status changes to resolved
CREATE OR REPLACE FUNCTION set_failure_resolved_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'resolved' AND OLD.status != 'resolved' THEN
    NEW.resolved_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_failure_resolved_at
  BEFORE UPDATE ON public.failures
  FOR EACH ROW
  EXECUTE FUNCTION set_failure_resolved_at();
