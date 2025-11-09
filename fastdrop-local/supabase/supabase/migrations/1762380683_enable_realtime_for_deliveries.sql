-- Migration: enable_realtime_for_deliveries
-- Created at: 1762380683


-- Enable realtime for deliveries table
alter publication supabase_realtime add table deliveries;
;