-- 0004_add_user_phone.sql
-- Add optional mobile number column to users (nullable for existing accounts)
ALTER TABLE users ADD COLUMN phone TEXT;
