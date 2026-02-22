-- =====================================================
-- Script: 008_create_views.sql
-- Description: Create materialized views for analytics
-- =====================================================

-- Dashboard summary view
CREATE MATERIALIZED VIEW IF NOT EXISTS public.dashboard_summary AS
SELECT
  (SELECT COUNT(*) FROM public.failures WHERE status != 'closed') AS active_failures,
  (SELECT COUNT(*) FROM public.conflicts WHERE status != 'resolved') AS pending_conflicts,
  (SELECT COUNT(*) FROM public.inconsistencies WHERE status != 'resolved') AS open_inconsistencies,
  (SELECT COUNT(*) FROM public.interruptions WHERE status != 'resolved') AS ongoing_interruptions,
  (SELECT COUNT(*) FROM public.failures WHERE severity = 'critical' AND status != 'closed') AS critical_failures,
  (SELECT COUNT(*) FROM public.interruptions WHERE severity = 'critical' AND status != 'resolved') AS critical_interruptions,
  (SELECT AVG(EXTRACT(EPOCH FROM (resolved_at - detected_at))/3600)::NUMERIC(10,2) 
   FROM public.failures WHERE resolved_at IS NOT NULL) AS avg_resolution_hours,
  (SELECT SUM(downtime_minutes) 
   FROM public.interruptions WHERE resolved_at > NOW() - INTERVAL '7 days') AS total_downtime_7days,
  NOW() AS last_updated;

CREATE UNIQUE INDEX idx_dashboard_summary_last_updated ON public.dashboard_summary(last_updated);

-- Failures by category view
CREATE MATERIALIZED VIEW IF NOT EXISTS public.failures_by_category AS
SELECT
  category,
  COUNT(*) AS total_count,
  COUNT(*) FILTER (WHERE status = 'open') AS open_count,
  COUNT(*) FILTER (WHERE status = 'investigating') AS investigating_count,
  COUNT(*) FILTER (WHERE status = 'resolved') AS resolved_count,
  COUNT(*) FILTER (WHERE severity = 'critical') AS critical_count,
  COUNT(*) FILTER (WHERE severity = 'high') AS high_count,
  NOW() AS last_updated
FROM public.failures
GROUP BY category;

CREATE UNIQUE INDEX idx_failures_by_category ON public.failures_by_category(category);

-- Daily failures trend view
CREATE MATERIALIZED VIEW IF NOT EXISTS public.daily_failures_trend AS
SELECT
  DATE_TRUNC('day', occurred_at) AS date,
  COUNT(*) AS total_failures,
  COUNT(*) FILTER (WHERE severity = 'critical') AS critical_failures,
  COUNT(*) FILTER (WHERE severity = 'high') AS high_failures,
  COUNT(*) FILTER (WHERE severity = 'medium') AS medium_failures,
  COUNT(*) FILTER (WHERE severity = 'low') AS low_failures
FROM public.failures
WHERE occurred_at > NOW() - INTERVAL '90 days'
GROUP BY DATE_TRUNC('day', occurred_at)
ORDER BY date DESC;

CREATE UNIQUE INDEX idx_daily_failures_trend ON public.daily_failures_trend(date);

-- User performance view
CREATE MATERIALIZED VIEW IF NOT EXISTS public.user_performance AS
SELECT
  p.id,
  p.full_name,
  p.role,
  COUNT(DISTINCT f.id) AS failures_handled,
  COUNT(DISTINCT c.id) AS conflicts_handled,
  COUNT(DISTINCT i.id) AS inconsistencies_handled,
  AVG(EXTRACT(EPOCH FROM (f.resolved_at - f.detected_at))/3600)::NUMERIC(10,2) AS avg_resolution_hours,
  NOW() AS last_updated
FROM public.profiles p
LEFT JOIN public.failures f ON f.assigned_to = p.id AND f.resolved_at IS NOT NULL
LEFT JOIN public.conflicts c ON c.resolved_by = p.id
LEFT JOIN public.inconsistencies i ON i.assigned_to = p.id AND i.resolved_at IS NOT NULL
WHERE p.role IN ('admin', 'operator', 'analyst')
GROUP BY p.id, p.full_name, p.role;

CREATE UNIQUE INDEX idx_user_performance ON public.user_performance(id);

-- Function to refresh all materialized views
CREATE OR REPLACE FUNCTION refresh_all_materialized_views()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.dashboard_summary;
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.failures_by_category;
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.daily_failures_trend;
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.user_performance;
END;
$$ LANGUAGE plpgsql;

-- Grant RLS policies to views
ALTER MATERIALIZED VIEW public.dashboard_summary OWNER TO postgres;
ALTER MATERIALIZED VIEW public.failures_by_category OWNER TO postgres;
ALTER MATERIALIZED VIEW public.daily_failures_trend OWNER TO postgres;
ALTER MATERIALIZED VIEW public.user_performance OWNER TO postgres;
