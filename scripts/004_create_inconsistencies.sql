-- =====================================================
-- Script: 004_create_inconsistencies.sql
-- Description: Create process inconsistencies tracking table
-- =====================================================

-- Create enums
CREATE TYPE inconsistency_severity AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE inconsistency_status AS ENUM ('open', 'investigating', 'resolved', 'ignored');

-- Create inconsistencies table
CREATE TABLE IF NOT EXISTS public.inconsistencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  severity inconsistency_severity NOT NULL,
  status inconsistency_status NOT NULL DEFAULT 'open',
  process_name TEXT NOT NULL,
  step_name TEXT,
  expected_behavior TEXT NOT NULL,
  actual_behavior TEXT NOT NULL,
  deviation_percentage NUMERIC(5,2),
  impact_assessment TEXT,
  corrective_plan TEXT,
  detected_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.inconsistencies ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "inconsistencies_select_all" 
  ON public.inconsistencies FOR SELECT 
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "inconsistencies_insert_authorized" 
  ON public.inconsistencies FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role IN ('admin', 'operator', 'analyst')
    )
  );

CREATE POLICY "inconsistencies_update_authorized" 
  ON public.inconsistencies FOR UPDATE 
  USING (
    detected_by = auth.uid() OR
    assigned_to = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

CREATE POLICY "inconsistencies_delete_admin" 
  ON public.inconsistencies FOR DELETE 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create indexes
CREATE INDEX idx_inconsistencies_status ON public.inconsistencies(status);
CREATE INDEX idx_inconsistencies_severity ON public.inconsistencies(severity);
CREATE INDEX idx_inconsistencies_process_name ON public.inconsistencies(process_name);
CREATE INDEX idx_inconsistencies_detected_by ON public.inconsistencies(detected_by);
CREATE INDEX idx_inconsistencies_detected_at ON public.inconsistencies(detected_at DESC);
CREATE INDEX idx_inconsistencies_metadata ON public.inconsistencies USING gin(metadata);

-- Create updated_at trigger
CREATE TRIGGER update_inconsistencies_updated_at
  BEFORE UPDATE ON public.inconsistencies
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Auto-set resolved_at
CREATE OR REPLACE FUNCTION set_inconsistency_resolved_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'resolved' AND OLD.status != 'resolved' THEN
    NEW.resolved_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_inconsistency_resolved_at
  BEFORE UPDATE ON public.inconsistencies
  FOR EACH ROW
  EXECUTE FUNCTION set_inconsistency_resolved_at();
