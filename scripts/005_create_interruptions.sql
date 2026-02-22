-- =====================================================
-- Script: 005_create_interruptions.sql
-- Description: Create service interruptions tracking table
-- =====================================================

-- Create enums
CREATE TYPE interruption_severity AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE interruption_status AS ENUM ('ongoing', 'investigating', 'mitigating', 'resolved');

-- Create interruptions table
CREATE TABLE IF NOT EXISTS public.interruptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  severity interruption_severity NOT NULL,
  status interruption_status NOT NULL DEFAULT 'ongoing',
  service_name TEXT NOT NULL,
  affected_areas TEXT[],
  estimated_users_affected INTEGER,
  downtime_minutes INTEGER,
  cause TEXT,
  mitigation_steps TEXT,
  reported_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  started_at TIMESTAMPTZ NOT NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.interruptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "interruptions_select_all" 
  ON public.interruptions FOR SELECT 
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "interruptions_insert_authorized" 
  ON public.interruptions FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role IN ('admin', 'operator')
    )
  );

CREATE POLICY "interruptions_update_authorized" 
  ON public.interruptions FOR UPDATE 
  USING (
    reported_by = auth.uid() OR
    assigned_to = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "interruptions_delete_admin" 
  ON public.interruptions FOR DELETE 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create indexes
CREATE INDEX idx_interruptions_status ON public.interruptions(status);
CREATE INDEX idx_interruptions_severity ON public.interruptions(severity);
CREATE INDEX idx_interruptions_service_name ON public.interruptions(service_name);
CREATE INDEX idx_interruptions_reported_by ON public.interruptions(reported_by);
CREATE INDEX idx_interruptions_started_at ON public.interruptions(started_at DESC);
CREATE INDEX idx_interruptions_metadata ON public.interruptions USING gin(metadata);

-- Create updated_at trigger
CREATE TRIGGER update_interruptions_updated_at
  BEFORE UPDATE ON public.interruptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Auto-set resolved_at and calculate downtime
CREATE OR REPLACE FUNCTION set_interruption_resolved_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'resolved' AND OLD.status != 'resolved' THEN
    NEW.resolved_at = NOW();
    NEW.downtime_minutes = EXTRACT(EPOCH FROM (NEW.resolved_at - NEW.started_at)) / 60;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_interruption_resolved_at
  BEFORE UPDATE ON public.interruptions
  FOR EACH ROW
  EXECUTE FUNCTION set_interruption_resolved_at();
