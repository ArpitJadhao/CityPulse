-- Migration: Add redemption_link column to rewards table
-- This script adds redemption links to existing rewards for better user experience

-- Add redemption_link column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'rewards' AND column_name = 'redemption_link'
    ) THEN
        ALTER TABLE public.rewards ADD COLUMN redemption_link TEXT;
    END IF;
END $$;

-- Update existing rewards with redemption links
UPDATE public.rewards 
SET redemption_link = CASE 
    WHEN title LIKE '%Coffee%' THEN 'https://coffee-shop-rewards.example.com/redeem'
    WHEN title LIKE '%Park%' THEN 'https://city-parks.example.com/pass'
    WHEN title LIKE '%T-Shirt%' THEN 'https://citypulse-merch.example.com/tshirt'
    WHEN title LIKE '%Badge%' THEN 'https://citypulse.example.com/badges'
    WHEN title LIKE '%Voucher%' THEN 'https://local-business.example.com/vouchers'
    WHEN title LIKE '%Event%' THEN 'https://community-events.example.com/tickets'
    ELSE 'https://citypulse.example.com/redeem'
END
WHERE redemption_link IS NULL;

-- Add comment to the column
COMMENT ON COLUMN public.rewards.redemption_link IS 'URL to redeem the reward or voucher';
