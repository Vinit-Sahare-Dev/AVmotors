-- AV MOTORS: Initial PostgreSQL / Supabase Database Schema
-- Migration 001: Core tables, constraints, indexes, and updated_at triggers

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Helper trigger for updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. ADMINS
CREATE TABLE IF NOT EXISTS public.admins (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'manager')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_admins_updated_at
  BEFORE UPDATE ON public.admins
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. VEHICLES
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  variant TEXT NOT NULL DEFAULT '',
  manufacturing_year INTEGER NOT NULL CHECK (manufacturing_year BETWEEN 1995 AND 2030),
  registration_year INTEGER NOT NULL CHECK (registration_year BETWEEN 1995 AND 2030),
  price INTEGER NOT NULL CHECK (price > 0),
  kilometres_driven INTEGER NOT NULL CHECK (kilometres_driven >= 0),
  fuel_type TEXT NOT NULL CHECK (fuel_type IN ('Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid')),
  transmission TEXT NOT NULL CHECK (transmission IN ('Manual', 'Automatic', 'AMT', 'CVT', 'DCT')),
  ownership TEXT NOT NULL CHECK (ownership IN ('1st Owner', '2nd Owner', '3rd Owner', '4th+ Owner')),
  body_type TEXT NOT NULL DEFAULT 'SUV' CHECK (body_type IN ('SUV', 'Sedan', 'Hatchback', 'MUV', 'Luxury', 'Coupe')),
  colour TEXT NOT NULL,
  registration_state TEXT NOT NULL,
  registration_number TEXT,
  show_registration_number BOOLEAN NOT NULL DEFAULT FALSE,
  engine_capacity TEXT NOT NULL,
  insurance_validity TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  inspection_report JSONB,
  documentation_verified BOOLEAN NOT NULL DEFAULT FALSE,
  documentation_notes TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold', 'reserved', 'draft')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vehicles_status_featured ON public.vehicles (status, featured, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vehicles_brand ON public.vehicles (brand);
CREATE INDEX IF NOT EXISTS idx_vehicles_price ON public.vehicles (price);
CREATE INDEX IF NOT EXISTS idx_vehicles_year ON public.vehicles (manufacturing_year);
CREATE INDEX IF NOT EXISTS idx_vehicles_fuel_trans ON public.vehicles (fuel_type, transmission);

CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. VEHICLE_IMAGES
CREATE TABLE IF NOT EXISTS public.vehicle_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  alt_text TEXT NOT NULL DEFAULT '',
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vehicle_images_vehicle ON public.vehicle_images (vehicle_id, sort_order ASC);

-- 4. ENQUIRIES
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_title TEXT NOT NULL DEFAULT 'General Dealership Enquiry',
  customer_name TEXT NOT NULL CHECK (char_length(trim(customer_name)) >= 2),
  phone TEXT NOT NULL CHECK (char_length(trim(phone)) >= 8),
  email TEXT,
  source TEXT NOT NULL DEFAULT 'website' CHECK (source IN ('website', 'whatsapp', 'call_request', 'vehicle_page', 'contact_page')),
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'converted', 'closed')),
  internal_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status_created ON public.enquiries (status, created_at DESC);

CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. TEST_DRIVE_BOOKINGS
CREATE TABLE IF NOT EXISTS public.test_drive_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_title TEXT NOT NULL,
  customer_name TEXT NOT NULL CHECK (char_length(trim(customer_name)) >= 2),
  phone TEXT NOT NULL CHECK (char_length(trim(phone)) >= 8),
  email TEXT NOT NULL CHECK (position('@' in email) > 1),
  preferred_date DATE NOT NULL,
  preferred_time TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'approved', 'completed', 'cancelled')),
  internal_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_preferred_date_not_past CHECK (preferred_date >= CURRENT_DATE)
);

CREATE INDEX IF NOT EXISTS idx_test_drive_status_date ON public.test_drive_bookings (status, preferred_date ASC);

CREATE TRIGGER trg_test_drive_updated_at
  BEFORE UPDATE ON public.test_drive_bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. SELL_CAR_REQUESTS
CREATE TABLE IF NOT EXISTS public.sell_car_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL CHECK (char_length(trim(customer_name)) >= 2),
  phone TEXT NOT NULL CHECK (char_length(trim(phone)) >= 8),
  email TEXT,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  variant TEXT NOT NULL DEFAULT '',
  manufacturing_year INTEGER NOT NULL CHECK (manufacturing_year BETWEEN 1995 AND 2030),
  kilometres_driven INTEGER NOT NULL CHECK (kilometres_driven >= 0),
  fuel_type TEXT NOT NULL,
  transmission TEXT NOT NULL,
  expected_price INTEGER NOT NULL CHECK (expected_price > 0),
  city TEXT NOT NULL,
  additional_info TEXT NOT NULL DEFAULT '',
  photo_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'contacted', 'inspected', 'closed')),
  internal_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sell_car_status_created ON public.sell_car_requests (status, created_at DESC);

CREATE TRIGGER trg_sell_car_updated_at
  BEFORE UPDATE ON public.sell_car_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. TESTIMONIALS
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  city TEXT NOT NULL,
  vehicle_purchased TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  quote TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. SITE_SETTINGS
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name TEXT NOT NULL DEFAULT 'AV MOTORS',
  tagline TEXT NOT NULL DEFAULT 'Find Your Next Drive.',
  supporting_tagline TEXT NOT NULL DEFAULT 'Quality Pre-Owned Cars. Trusted Deals.',
  phone TEXT NOT NULL DEFAULT '+91 98200 45120',
  whatsapp_number TEXT NOT NULL DEFAULT '919820045120',
  email TEXT NOT NULL DEFAULT 'concierge@avmotors.in',
  address TEXT NOT NULL DEFAULT 'Plot 14, Ground Floor, Showroom Avenue, Sector 18, Gurugram, Haryana 122015',
  city TEXT NOT NULL DEFAULT 'Gurugram, NCR',
  google_maps_url TEXT NOT NULL DEFAULT 'https://maps.google.com/?q=Sector+18+Gurugram',
  business_hours TEXT NOT NULL DEFAULT 'Mon - Sun: 10:00 AM - 7:30 PM',
  instagram_url TEXT NOT NULL DEFAULT 'https://instagram.com/avmotors.india',
  facebook_url TEXT NOT NULL DEFAULT 'https://facebook.com/avmotors.india',
  youtube_url TEXT NOT NULL DEFAULT 'https://youtube.com/@avmotorsindia',
  show_demo_notice BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
