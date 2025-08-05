-- SQL script to create a default user directly in Supabase
-- Run this in your Supabase SQL editor

-- First, create the user in auth.users (this is handled by Supabase Auth)
-- Then create the profile record

INSERT INTO profiles (
  id,
  email,
  timezone,
  subscription_tier,
  created_at
) VALUES (
  '00000000-0000-0000-0000-000000000001', -- Replace with actual UUID
  'default@tradetimepro.com',
  'UTC',
  'free',
  NOW()
);

-- Note: You'll need to replace the UUID with an actual UUID
-- You can generate one using: SELECT gen_random_uuid(); 