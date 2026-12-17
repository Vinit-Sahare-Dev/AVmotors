-- AV MOTORS: Demonstration Seed Data
-- Migration 003: Realistic Indian market demo inventory, testimonials, and default site settings
-- Note: All seeded vehicles and reviews are explicitly flagged is_demo = TRUE.

INSERT INTO public.site_settings (
  id, business_name, tagline, supporting_tagline, phone, whatsapp_number,
  email, address, city, google_maps_url, business_hours,
  instagram_url, facebook_url, youtube_url, show_demo_notice
) VALUES (
  1,
  'AV MOTORS',
  'Find Your Next Drive.',
  'Quality Pre-Owned Cars. Trusted Deals.',
  '+91 98200 45120',
  '919820045120',
  'concierge@avmotors.in',
  'Plot 14, Ground Floor, Showroom Avenue, Sector 18, Gurugram, Haryana 122015',
  'Gurugram, NCR',
  'https://maps.google.com/?q=Sector+18+Gurugram',
  'Mon - Sun: 10:00 AM - 7:30 PM',
  'https://instagram.com/avmotors.india',
  'https://facebook.com/avmotors.india',
  'https://youtube.com/@avmotorsindia',
  TRUE
) ON CONFLICT (id) DO NOTHING;

-- Demo Testimonials (is_demo = TRUE)
INSERT INTO public.testimonials (id, customer_name, city, vehicle_purchased, rating, quote, is_demo, is_published, sort_order)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'Rohan Malhotra', 'Gurugram', '2022 Hyundai Creta SX(O) IVT (Demo)', 5, 'Every service record and insurance paper was laid out transparently before I even asked. The test drive was punctual and the RC transfer completed smoothly.', TRUE, TRUE, 1),
  ('11111111-1111-4111-8111-111111111102', 'Ananya Deshmukh', 'Pune', '2022 Honda City ZX CVT (Demo)', 5, 'AV Motors felt nothing like a typical used-car lot. Clean showroom presentation, zero hidden charges, and clear guidance on documentation.', TRUE, TRUE, 2),
  ('11111111-1111-4111-8111-111111111103', 'Vikramjit Singh', 'Chandigarh', '2023 Mahindra XUV700 AX7 L (Demo)', 5, 'Purchased our family SUV after a thorough showroom inspection and road test. Their team handled hypothecation clearance and delivery professionally.', TRUE, TRUE, 3)
ON CONFLICT (id) DO NOTHING;

-- Demo Vehicles (is_demo = TRUE)
INSERT INTO public.vehicles (
  id, slug, brand, model, variant, manufacturing_year, registration_year,
  price, kilometres_driven, fuel_type, transmission, ownership, body_type,
  colour, registration_state, registration_number, show_registration_number,
  engine_capacity, insurance_validity, description, features, inspection_report,
  documentation_verified, documentation_notes, featured, status, is_demo
) VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    '2022-hyundai-creta-sx-o-ivt-demo-01',
    'Hyundai', 'Creta', 'SX(O) 1.5 IVT', 2022, 2022,
    1545000, 24800, 'Petrol', 'CVT', '1st Owner', 'SUV',
    'Phantom Black', 'Haryana (HR-26)', 'HR 26 EV 4821', FALSE,
    '1497 cc', 'Comprehensive valid till Nov 2027',
    'Demo Listing: Single-owner Hyundai Creta SX(O) IVT maintained at authorised Hyundai service centres. Features panoramic sunroof, ventilated front seats, Bose 8-speaker audio, and original factory paint verified across all panels.',
    '["Panoramic Sunroof", "Ventilated Front Seats", "Bose 8-Speaker Audio", "10.25-inch HD Touchscreen", "6 Airbags", "Electronic Stability Control", "Wireless Phone Charger", "Cruise Control"]'::jsonb,
    '{"status":"Inspected (Demo Record)","inspected_by":"AV Motors Technical Bay","inspected_at":"2026-11-18","score":"9.4 / 10","notes":"Demo inspection summary: Engine compression, CVT response, suspension, and AC cooling verified in showroom check.","checklist":{"Engine & Transmission":"Pass","Chassis & Paint Originality":"Pass","Electricals & Infotainment":"Pass","Brakes & Tyres (75%+ tread)":"Pass","Interior & Upholstery":"Pass"}}'::jsonb,
    TRUE, 'Original RC, valid comprehensive insurance, PUC, and both smart keys verified (Demo record).',
    TRUE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '2023-mahindra-xuv700-ax7-l-at-demo-02',
    'Mahindra', 'XUV700', 'AX7 Luxury Pack Diesel AT (7-Seater)', 2023, 2023,
    2290000, 19400, 'Diesel', 'Automatic', '1st Owner', 'SUV',
    'Midnight Black', 'Delhi (DL-01)', 'DL 01 CZ 9034', FALSE,
    '2198 cc', 'Zero-Dep valid till Aug 2027',
    'Demo Listing: Flagship 7-seater Mahindra XUV700 AX7 L Automatic with ADAS Level 2, 360-degree surround camera, Sony 12-speaker 3D audio, and memory driver seat. Carefully driven highway cruiser with full service history.',
    '["ADAS Level 2", "360-Degree Camera", "Sony 3D Audio", "Dual 10.25-inch Displays", "Skyroof Sunroof", "7 Airbags", "Blind View Monitor", "Electronic Parking Brake"]'::jsonb,
    '{"status":"Inspected (Demo Record)","inspected_by":"AV Motors Technical Bay","inspected_at":"2026-11-22","score":"9.6 / 10","notes":"Demo inspection summary: Torque converter shifts smoothly; ADAS radar calibration and battery health tested.","checklist":{"Engine & Transmission":"Pass","Chassis & Paint Originality":"Pass","ADAS & Sensors":"Pass","Suspension & Tyres":"Pass","Documentation & Keys":"Pass"}}'::jsonb,
    TRUE, 'Single-owner Delhi registration, zero-depreciation insurance, NOC ready for interstate transfer (Demo record).',
    TRUE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '2022-honda-city-zx-cvt-demo-03',
    'Honda', 'City', 'ZX 1.5 i-VTEC CVT', 2022, 2022,
    1265000, 28500, 'Petrol', 'CVT', '1st Owner', 'Sedan',
    'Platinum White Pearl', 'Maharashtra (MH-12)', 'MH 12 TR 6170', FALSE,
    '1498 cc', 'Comprehensive valid till Sep 2027',
    'Demo Listing: Top-spec Honda City ZX CVT with full LED headlamps, LaneWatch blind-spot camera, leatherette upholstery, and electric sunroof. Ideal executive sedan combining refined NVH with Honda reliability.',
    '["LaneWatch Camera", "Electric Sunroof", "Full LED Headlamps", "Paddle Shifters", "6 Airbags", "Apple CarPlay & Android Auto", "Rear Sunshade", "Alloy Wheels"]'::jsonb,
    '{"status":"Inspected (Demo Record)","inspected_by":"AV Motors Technical Bay","inspected_at":"2026-11-25","score":"9.3 / 10","notes":"Demo inspection summary: Smooth i-VTEC idle, CVT fluid serviced on schedule, spotless cabin.","checklist":{"Engine & Transmission":"Pass","Exterior & Paint":"Pass","Electricals & AC":"Pass","Tyres & Alignment":"Pass"}}'::jsonb,
    TRUE, 'Clean title, original invoice, Honda service booklet, and spare key available (Demo record).',
    TRUE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    '2021-bmw-330i-m-sport-demo-04',
    'BMW', '3 Series', '330i M Sport', 2021, 2022,
    4150000, 26100, 'Petrol', 'Automatic', '1st Owner', 'Luxury',
    'Mineral White', 'Haryana (HR-26)', 'HR 26 EQ 0330', TRUE,
    '1998 cc', 'Comprehensive valid till Jan 2027',
    'Demo Listing: BMW 330i M Sport in Mineral White with Cognac Vernasca leather, M Sport suspension, Harman Kardon surround sound, and BMW Live Cockpit Professional. Enthusiast-owned and serviced exclusively at BMW Bird Automotive.',
    '["M Sport Aerodynamic Package", "Harman Kardon Sound", "Cognac Vernasca Leather", "BMW Live Cockpit Pro", "3-Zone Climate Control", "Ambient Lighting", "Run-Flat Tyres", "Reverse Assistant"]'::jsonb,
    '{"status":"Inspected (Demo Record)","inspected_by":"AV Motors Luxury Desk","inspected_at":"2026-12-01","score":"9.5 / 10","notes":"Demo inspection summary: B48 turbo-petrol engine diagnostic scan clean; zero fault codes stored.","checklist":{"OBD & Electronics Scan":"Pass","Turbo & 8-Speed ZF Gearbox":"Pass","Brakes & M Suspension":"Pass","Interior Leather Care":"Pass"}}'::jsonb,
    TRUE, 'Authorised BMW service history and clean insurance claim record verified (Demo record).',
    TRUE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    '2023-kia-seltos-gtx-plus-dct-demo-05',
    'Kia', 'Seltos', 'GTX+ 1.5 Turbo DCT', 2023, 2023,
    1785000, 16200, 'Petrol', 'DCT', '1st Owner', 'SUV',
    'Imperial Blue', 'Uttar Pradesh (UP-16)', 'UP 16 DK 7729', FALSE,
    '1482 cc', 'Zero-Dep valid till Oct 2027',
    'Demo Listing: Low-mileage Kia Seltos GTX+ Facelift powered by the 160 PS Turbo-GDi engine paired with a 7-speed DCT. Equipped with dual-zone climate control, ADAS, panoramic sunroof, and 360-degree camera.',
    '["160 PS Turbo Petrol", "7-Speed DCT", "Dual-Zone Climate Control", "Panoramic Sunroof", "360 Camera", "Bose Audio", "Ventilated Seats", "ADAS Level 2"]'::jsonb,
    '{"status":"Inspected (Demo Record)","inspected_by":"AV Motors Technical Bay","inspected_at":"2026-12-03","score":"9.7 / 10","notes":"Demo inspection summary: Nearly new condition, factory warranty active, spotless interior.","checklist":{"Powertrain & DCT":"Pass","Body & Glass":"Pass","Safety & ADAS":"Pass","Tyres & Battery":"Pass"}}'::jsonb,
    TRUE, 'Under manufacturer warranty, complete Kia digital service trail verified (Demo record).',
    TRUE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222206',
    '2022-toyota-innova-crysta-zx-at-demo-06',
    'Toyota', 'Innova Crysta', '2.4 ZX 7-Seater Automatic', 2022, 2022,
    2475000, 34500, 'Diesel', 'Automatic', '1st Owner', 'MUV',
    'Avant-Garde Bronze', 'Haryana (HR-51)', 'HR 51 CJ 5510', FALSE,
    '2393 cc', 'Comprehensive valid till Jul 2027',
    'Demo Listing: Sought-after Toyota Innova Crysta 2.4 ZX Diesel Automatic with captain seats, camel tan leather, powered driver seat, and cruise control. Maintained with strict Toyota periodic care.',
    '["Captain Seats (7-Seater)", "Camel Tan Leather", "6-Speed Automatic", "Cruise Control", "7 Airbags", "Powered Driver Seat", "Rear AC Vents", "Touchscreen Navigation"]'::jsonb,
    '{"status":"Inspected (Demo Record)","inspected_by":"AV Motors Technical Bay","inspected_at":"2026-12-05","score":"9.4 / 10","notes":"Demo inspection summary: Body-on-frame chassis spotless, smooth diesel injector balance.","checklist":{"Engine & Injectors":"Pass","Transmission & Differential":"Pass","Chassis & Underbody":"Pass","Cabin & Seats":"Pass"}}'::jsonb,
    TRUE, 'Authorised Toyota service record, original RC, and valid insurance verified (Demo record).',
    TRUE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222207',
    '2023-maruti-suzuki-grand-vitara-alpha-hybrid-demo-07',
    'Maruti Suzuki', 'Grand Vitara', 'Alpha+ Strong Hybrid e-CVT', 2023, 2023,
    1690000, 18900, 'Hybrid', 'CVT', '1st Owner', 'SUV',
    'Grandeur Grey', 'Delhi (DL-03)', 'DL 03 CF 2814', FALSE,
    '1490 cc', 'Comprehensive valid till Dec 2027',
    'Demo Listing: Strong Hybrid Maruti Suzuki Grand Vitara Alpha+ delivering exceptional city efficiency with EV mode, heads-up display, panoramic sunroof, and ventilated seats.',
    '["Strong Hybrid EV Mode", "Heads-Up Display", "Panoramic Sunroof", "360 View Camera", "Ventilated Seats", "Wireless Charger", "Suzuki Connect"]'::jsonb,
    NULL,
    TRUE, 'Nexa service records and hybrid battery warranty active (Demo record).',
    FALSE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222208',
    '2022-tata-harrier-xza-plus-dark-demo-08',
    'Tata', 'Harrier', 'XZA+ Dark Edition', 2022, 2022,
    1625000, 31200, 'Diesel', 'Automatic', '1st Owner', 'SUV',
    'Oberon Black', 'Karnataka (KA-01)', 'KA 01 MX 8842', FALSE,
    '1956 cc', 'Comprehensive valid till Jun 2027',
    'Demo Listing: Commanding Tata Harrier XZA+ Dark Edition with Kryotec 2.0L diesel engine, Hyundai-sourced 6-speed automatic, JBL 9-speaker audio, and panoramic sunroof.',
    '["Dark Edition Styling", "JBL 9-Speaker Audio", "Panoramic Sunroof", "Terrain Response Modes", "6 Airbags", "R17 Blackstone Alloys"]'::jsonb,
    NULL,
    TRUE, 'RC, insurance, and Tata service history verified (Demo record).',
    FALSE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222209',
    '2022-volkswagen-virtus-gt-plus-dsg-demo-09',
    'Volkswagen', 'Virtus', 'GT Plus 1.5 TSI EVO DSG', 2022, 2022,
    1495000, 22400, 'Petrol', 'DCT', '1st Owner', 'Sedan',
    'Wild Cherry Red', 'Haryana (HR-26)', 'HR 26 EX 1500', FALSE,
    '1498 cc', 'Comprehensive valid till May 2027',
    'Demo Listing: Enthusiast-favourite Volkswagen Virtus GT Plus 1.5 TSI with Active Cylinder Technology and 7-speed DSG. Red brake calipers, blacked-out roof, ventilated seats, and digital cockpit.',
    '["1.5L TSI EVO Engine", "7-Speed DSG", "Digital Cockpit", "Ventilated Front Seats", "Electric Sunroof", "6 Airbags", "Red Brake Calipers"]'::jsonb,
    NULL,
    TRUE, 'Authorised VW service history and extended warranty active (Demo record).',
    FALSE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222210',
    '2021-skoda-kushaq-style-at-demo-10',
    'Skoda', 'Kushaq', 'Style 1.0 TSI Automatic', 2021, 2021,
    1240000, 33600, 'Petrol', 'Automatic', '2nd Owner', 'SUV',
    'Honey Orange', 'Delhi (DL-10)', 'DL 10 CR 4419', FALSE,
    '999 cc', 'Comprehensive valid till Apr 2027',
    'Demo Listing: 5-star GNCAP-rated Skoda Kushaq Style Automatic featuring ventilated leather seats, wireless SmartLink, MySkoda Connect, and crisp European driving dynamics.',
    '["5-Star GNCAP Safety", "6-Speed Torque Converter", "Ventilated Seats", "Electric Sunroof", "6 Airbags", "LED Headlamps"]'::jsonb,
    NULL,
    TRUE, '2nd owner transfer documented clearly; Skoda service records available (Demo record).',
    FALSE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222211',
    '2020-mercedes-benz-c220d-progressive-demo-11',
    'Mercedes-Benz', 'C-Class', 'C 220d Progressive', 2020, 2021,
    3490000, 38900, 'Diesel', 'Automatic', '1st Owner', 'Luxury',
    'Selenite Grey', 'Maharashtra (MH-01)', 'MH 01 DR 2209', FALSE,
    '1950 cc', 'Comprehensive valid till Mar 2027',
    'Demo Listing: Mercedes-Benz C 220d Progressive in Selenite Grey with open-pore walnut trim, 9G-TRONIC transmission, 64-colour ambient lighting, and panoramic sliding sunroof.',
    '["9G-TRONIC Automatic", "64-Colour Ambient Lighting", "Panoramic Sunroof", "LED High Performance Lamps", "ARTICO Leather", "Active Park Assist"]'::jsonb,
    NULL,
    TRUE, 'Authorised Mercedes-Benz service log verified (Demo record).',
    FALSE, 'available', TRUE
  ),
  (
    '22222222-2222-4222-8222-222222222212',
    '2021-maruti-suzuki-baleno-alpha-cvt-demo-12',
    'Maruti Suzuki', 'Baleno', 'Alpha Automatic', 2021, 2021,
    695000, 29100, 'Petrol', 'Automatic', '1st Owner', 'Hatchback',
    'Nexa Blue', 'Haryana (HR-26)', 'HR 26 EL 3092', FALSE,
    '1197 cc', 'Delivered with Comprehensive Coverage',
    'Demo Sold Listing: Well-kept Maruti Suzuki Baleno Alpha Automatic urban hatchback with projector headlamps, SmartPlay Studio infotainment, and reverse parking camera. Recently delivered to a happy AV Motors customer.',
    '["LED Projector Headlamps", "SmartPlay Studio", "Reverse Camera", "Auto Climate Control", "Push Button Start", "Alloy Wheels"]'::jsonb,
    NULL,
    TRUE, 'Delivered & RC transferred (Demo sold record).',
    FALSE, 'sold', TRUE
  )
ON CONFLICT (id) DO NOTHING;

-- Demo Vehicle Images
INSERT INTO public.vehicle_images (id, vehicle_id, image_url, alt_text, is_primary, sort_order)
VALUES
  ('33333333-3333-4333-8333-333333330101', '22222222-2222-4222-8222-222222222201', '/images/cars/hyundai-creta.jpg', '2022 Hyundai Creta SX(O) IVT front three-quarter view', TRUE, 0),
  ('33333333-3333-4333-8333-333333330102', '22222222-2222-4222-8222-222222222201', '/images/cars/hyundai-creta-detail.jpg', '2022 Hyundai Creta SX(O) IVT showroom detail angle', FALSE, 1),
  ('33333333-3333-4333-8333-333333330201', '22222222-2222-4222-8222-222222222202', '/images/cars/mahindra-xuv700.jpg', '2023 Mahindra XUV700 AX7 L Diesel AT exterior', TRUE, 0),
  ('33333333-3333-4333-8333-333333330202', '22222222-2222-4222-8222-222222222202', '/images/cars/mahindra-xuv700-detail.jpg', '2023 Mahindra XUV700 AX7 L showroom detail view', FALSE, 1),
  ('33333333-3333-4333-8333-333333330301', '22222222-2222-4222-8222-222222222203', '/images/cars/honda-city.jpg', '2022 Honda City ZX CVT in Platinum White Pearl', TRUE, 0),
  ('33333333-3333-4333-8333-333333330302', '22222222-2222-4222-8222-222222222203', '/images/cars/honda-city-detail.jpg', '2022 Honda City ZX CVT showroom close-up', FALSE, 1),
  ('33333333-3333-4333-8333-333333330401', '22222222-2222-4222-8222-222222222204', '/images/cars/bmw-330i.jpg', '2021 BMW 330i M Sport in Mineral White', TRUE, 0),
  ('33333333-3333-4333-8333-333333330402', '22222222-2222-4222-8222-222222222204', '/images/cars/bmw-330i-detail.jpg', '2021 BMW 330i M Sport front stance detail', FALSE, 1),
  ('33333333-3333-4333-8333-333333330501', '22222222-2222-4222-8222-222222222205', '/images/cars/kia-seltos.jpg', '2023 Kia Seltos GTX+ Turbo DCT', TRUE, 0),
  ('33333333-3333-4333-8333-333333330502', '22222222-2222-4222-8222-222222222205', '/images/cars/kia-seltos-detail.jpg', '2023 Kia Seltos GTX+ front detail view', FALSE, 1),
  ('33333333-3333-4333-8333-333333330601', '22222222-2222-4222-8222-222222222206', '/images/cars/toyota-innova-crysta.jpg', '2022 Toyota Innova Crysta 2.4 ZX Automatic', TRUE, 0),
  ('33333333-3333-4333-8333-333333330602', '22222222-2222-4222-8222-222222222206', '/images/cars/toyota-innova-crysta-detail.jpg', '2022 Toyota Innova Crysta showroom stance detail', FALSE, 1),
  ('33333333-3333-4333-8333-333333330701', '22222222-2222-4222-8222-222222222207', '/images/cars/maruti-grand-vitara.jpg', '2023 Maruti Suzuki Grand Vitara Alpha+ Strong Hybrid', TRUE, 0),
  ('33333333-3333-4333-8333-333333330702', '22222222-2222-4222-8222-222222222207', '/images/cars/maruti-grand-vitara-detail.jpg', 'Grand Vitara front angle detail', FALSE, 1),
  ('33333333-3333-4333-8333-333333330801', '22222222-2222-4222-8222-222222222208', '/images/cars/tata-harrier.jpg', '2022 Tata Harrier XZA+ Dark Edition', TRUE, 0),
  ('33333333-3333-4333-8333-333333330802', '22222222-2222-4222-8222-222222222208', '/images/cars/tata-harrier-detail.jpg', 'Tata Harrier Dark Edition showroom close-up', FALSE, 1),
  ('33333333-3333-4333-8333-333333330901', '22222222-2222-4222-8222-222222222209', '/images/cars/vw-virtus.jpg', '2022 Volkswagen Virtus GT Plus DSG', TRUE, 0),
  ('33333333-3333-4333-8333-333333330902', '22222222-2222-4222-8222-222222222209', '/images/cars/vw-virtus-detail.jpg', '2022 Volkswagen Virtus GT Plus showroom detail', FALSE, 1),
  ('33333333-3333-4333-8333-333333331001', '22222222-2222-4222-8222-222222222210', '/images/cars/skoda-kushaq.jpg', '2021 Skoda Kushaq Style Automatic', TRUE, 0),
  ('33333333-3333-4333-8333-333333331002', '22222222-2222-4222-8222-222222222210', '/images/cars/skoda-kushaq-detail.jpg', 'Skoda Kushaq Honey Orange showroom detail', FALSE, 1),
  ('33333333-3333-4333-8333-333333331101', '22222222-2222-4222-8222-222222222211', '/images/cars/mercedes-c220d.jpg', '2020 Mercedes-Benz C 220d Progressive', TRUE, 0),
  ('33333333-3333-4333-8333-333333331102', '22222222-2222-4222-8222-222222222211', '/images/cars/mercedes-c220d-detail.jpg', 'Mercedes-Benz C 220d luxury front detail', FALSE, 1),
  ('33333333-3333-4333-8333-333333331201', '22222222-2222-4222-8222-222222222212', '/images/cars/maruti-baleno.jpg', '2021 Maruti Suzuki Baleno Alpha Automatic', TRUE, 0),
  ('33333333-3333-4333-8333-333333331202', '22222222-2222-4222-8222-222222222212', '/images/cars/maruti-baleno-detail.jpg', 'Maruti Suzuki Baleno Nexa Blue detail', FALSE, 1)
ON CONFLICT (id) DO NOTHING;
