-- Create a simple calls table for tracking VAPI call interactions
CREATE TABLE IF NOT EXISTS calls (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    call_id TEXT UNIQUE, -- VAPI call ID
    status TEXT, -- VAPI event type (call-started, call-ended, etc.)
    user_phone TEXT, -- Phone number from VAPI
    agent_name TEXT, -- Agent/assistant name
    metadata JSONB, -- Store all VAPI metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_calls_call_id ON calls(call_id);
CREATE INDEX IF NOT EXISTS idx_calls_status ON calls(status);
CREATE INDEX IF NOT EXISTS idx_calls_created_at ON calls(created_at);

-- Create a simple view for call analytics
CREATE OR REPLACE VIEW call_summary AS
SELECT 
    DATE(created_at) as call_date,
    COUNT(*) as total_events,
    COUNT(DISTINCT call_id) as unique_calls,
    COUNT(CASE WHEN status = 'call-started' THEN 1 END) as calls_started,
    COUNT(CASE WHEN status = 'call-ended' THEN 1 END) as calls_ended
FROM calls
GROUP BY DATE(created_at)
ORDER BY call_date DESC;

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE ON calls TO authenticated;
GRANT SELECT ON call_summary TO authenticated;

-- Insert sample data for testing (optional)
-- INSERT INTO calls (call_id, status, user_phone, agent_name, metadata) 
-- VALUES 
--     ('test-call-123', 'call-started', '+1234567890', 'Alex', '{"test": true}');
