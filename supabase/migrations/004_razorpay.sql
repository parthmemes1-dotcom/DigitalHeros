-- 004_razorpay.sql
-- Adds Razorpay specific columns to public.profiles

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS razorpay_customer_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS razorpay_subscription_id TEXT UNIQUE;
