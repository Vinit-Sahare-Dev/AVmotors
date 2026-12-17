-- AV MOTORS: Row-Level Security (RLS), Role Helpers, and Storage Policies
-- Migration 002: Secure access controls for public visitors vs authenticated admins

-- Helper function to verify if current JWT user is an active admin
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.admins
    WHERE id = auth.uid()
      AND is_active = TRUE
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Helper view / function for public vehicle access (masks registration_number unless admin enabled visibility)
CREATE OR REPLACE VIEW public.public_vehicles AS
SELECT
  id,
  slug,
  brand,
  model,
  variant,
  manufacturing_year,
  registration_year,
  price,
  kilometres_driven,
  fuel_type,
  transmission,
  ownership,
  body_type,
  colour,
  registration_state,
  CASE WHEN show_registration_number THEN registration_number ELSE NULL END AS registration_number,
  show_registration_number,
  engine_capacity,
  insurance_validity,
  description,
  features,
  inspection_report,
  documentation_verified,
  documentation_notes,
  featured,
  status,
  is_demo,
  created_at,
  updated_at
FROM public.vehicles
WHERE status IN ('available', 'sold', 'reserved');

-- Enable RLS on all 8 tables
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_drive_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sell_car_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- ADMINS policies (no public registration; admins can read own record, super_admin manages admins)
CREATE POLICY "Admins can view own profile"
  ON public.admins FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_active_admin());

CREATE POLICY "Super admins manage admins"
  ON public.admins FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admins a
      WHERE a.id = auth.uid() AND a.is_active = TRUE AND a.role = 'super_admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admins a
      WHERE a.id = auth.uid() AND a.is_active = TRUE AND a.role = 'super_admin'
    )
  );

-- VEHICLES policies
CREATE POLICY "Public can read published vehicles"
  ON public.vehicles FOR SELECT
  TO anon, authenticated
  USING (status IN ('available', 'sold', 'reserved') OR public.is_active_admin());

CREATE POLICY "Admins can insert vehicles"
  ON public.vehicles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update vehicles"
  ON public.vehicles FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete vehicles"
  ON public.vehicles FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- VEHICLE_IMAGES policies
CREATE POLICY "Public can read images of published vehicles"
  ON public.vehicle_images FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.vehicles v
      WHERE v.id = vehicle_id AND (v.status IN ('available', 'sold', 'reserved') OR public.is_active_admin())
    )
  );

CREATE POLICY "Admins manage vehicle images"
  ON public.vehicle_images FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- ENQUIRIES policies (public can insert only; admins can read/update/delete)
CREATE POLICY "Public can submit enquiries"
  ON public.enquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

CREATE POLICY "Admins can manage enquiries"
  ON public.enquiries FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "Admins can update enquiries"
  ON public.enquiries FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete enquiries"
  ON public.enquiries FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- TEST_DRIVE_BOOKINGS policies (public can insert future dates; admins read/update/delete)
CREATE POLICY "Public can request test drives"
  ON public.test_drive_bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (preferred_date >= CURRENT_DATE);

CREATE POLICY "Admins can view test drives"
  ON public.test_drive_bookings FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "Admins can update test drives"
  ON public.test_drive_bookings FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete test drives"
  ON public.test_drive_bookings FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- SELL_CAR_REQUESTS policies (public can submit; admins read/update/delete)
CREATE POLICY "Public can submit sell car requests"
  ON public.sell_car_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

CREATE POLICY "Admins can view sell car requests"
  ON public.sell_car_requests FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "Admins can update sell car requests"
  ON public.sell_car_requests FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete sell car requests"
  ON public.sell_car_requests FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- TESTIMONIALS policies
CREATE POLICY "Public can read published testimonials"
  ON public.testimonials FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR public.is_active_admin());

CREATE POLICY "Admins manage testimonials"
  ON public.testimonials FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- SITE_SETTINGS policies
CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Admins can update site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- STORAGE BUCKETS & POLICIES
INSERT INTO storage.buckets (id, name, public)
VALUES ('vehicle-media', 'vehicle-media', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can read vehicle media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'vehicle-media');

CREATE POLICY "Admins can upload vehicle images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'vehicle-media'
    AND (
      public.is_active_admin()
      OR (storage.foldername(name))[1] = 'sell-requests'
    )
  );

CREATE POLICY "Public can upload sell-car photos to sell-requests folder"
  ON storage.objects FOR INSERT
  TO anon
  WITH CHECK (
    bucket_id = 'vehicle-media'
    AND (storage.foldername(name))[1] = 'sell-requests'
  );

CREATE POLICY "Admins can delete vehicle media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'vehicle-media' AND public.is_active_admin());
