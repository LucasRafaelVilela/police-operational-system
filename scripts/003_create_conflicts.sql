-- =====================================================
-- Script: 003_create_conflicts.sql
-- Description: Create data conflicts tracking table
-- =====================================================

-- Create enums
CREATE TYPE conflict_type AS ENUM ('duplicate', 'mismatch', 'integrity_violation', 'version_conflict', 'other');
CREATE TYPE conflict_status AS ENUM ('pending', 'under_review', 'resolved', 'ignored');

-- Create conflicts table
CREATE TABLE IF NOT EXISTS public.conflicts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  conflict_type conflict_type NOT NULL,
  status conflict_status NOT NULL DEFAULT 'pending',
  source_system TEXT NOT NULL,
  target_system TEXT,
  affected_records JSONB NOT NULL,
  field_name TEXT,
  expected_value TEXT,
  actual_value TEXT,
  resolution_notes TEXT,
  detected_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  resolved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.conflicts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "conflicts_select_all" 
  ON public.conflicts FOR SELECT 
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "conflicts_insert_authorized" 
  ON public.conflicts FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role IN ('admin', 'operator', 'analyst')
    )
  );

CREATE POLICY "conflicts_update_authorized" 
  ON public.conflicts FOR UPDATE 
  USING (
    detected_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('admin', 'analyst')
    )
  );

CREATE POLICY "conflicts_delete_admin" 
  ON public.conflicts FOR DELETE 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create indexes
CREATE INDEX idx_conflicts_status ON public.conflicts(status);
CREATE INDEX idx_conflicts_type ON public.conflicts(conflict_type);
CREATE INDEX idx_conflicts_source_system ON public.conflicts(source_system);
CREATE INDEX idx_conflicts_detected_by ON public.conflicts(detected_by);
CREATE INDEX idx_conflicts_detected_at ON public.conflicts(detected_at DESC);
CREATE INDEX idx_conflicts_metadata ON public.conflicts USING gin(metadata);
CREATE INDEX idx_conflicts_affected_records ON public.conflicts USING gin(affected_records);

-- Create updated_at trigger
CREATE TRIGGER update_conflicts_updated_at
  BEFORE UPDATE ON public.conflicts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Auto-set resolved_at when status changes to resolved
CREATE OR REPLACE FUNCTION set_conflict_resolved_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'resolved' AND OLD.status != 'resolved' THEN
    NEW.resolved_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_conflict_resolved_at
  BEFORE UPDATE ON public.conflicts
  FOR EACH ROW
  EXECUTE FUNCTION set_conflict_resolved_at();
