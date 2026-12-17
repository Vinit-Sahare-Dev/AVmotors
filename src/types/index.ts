export type FuelType = 'Petrol' | 'Diesel' | 'CNG' | 'Electric' | 'Hybrid';
export type TransmissionType = 'Manual' | 'Automatic' | 'AMT' | 'CVT' | 'DCT';
export type OwnershipType = '1st Owner' | '2nd Owner' | '3rd Owner' | '4th+ Owner';
export type BodyType = 'SUV' | 'Sedan' | 'Hatchback' | 'MUV' | 'Luxury' | 'Coupe';
export type VehicleStatus = 'available' | 'sold' | 'reserved' | 'draft';
export type AdminRole = 'super_admin' | 'admin' | 'manager';

export interface VehicleImage {
  id: string;
  vehicle_id: string;
  image_url: string;
  storage_path?: string | null;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
  created_at?: string;
}

export interface InspectionReport {
  status: string;
  inspected_by: string;
  inspected_at: string;
  score: string;
  notes: string;
  checklist: Record<string, string>;
}

export interface Vehicle {
  id: string;
  slug: string;
  brand: string;
  model: string;
  variant: string;
  manufacturing_year: number;
  registration_year: number;
  price: number;
  kilometres_driven: number;
  fuel_type: FuelType;
  transmission: TransmissionType;
  ownership: OwnershipType;
  body_type: BodyType;
  colour: string;
  registration_state: string;
  registration_number: string | null;
  show_registration_number: boolean;
  engine_capacity: string;
  insurance_validity: string;
  description: string;
  features: string[];
  inspection_report: InspectionReport | null;
  documentation_verified: boolean;
  documentation_notes: string;
  featured: boolean;
  status: VehicleStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  images: VehicleImage[];
}

export interface VehicleFilters {
  search?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
  maxKm?: number;
  fuelType?: string;
  transmission?: string;
  ownership?: string;
  bodyType?: string;
  featured?: boolean;
  status?: string;
  includeDrafts?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'featured_first';
  page?: number;
  pageSize?: number;
}

export interface PaginatedVehicles {
  items: Vehicle[];
  total: number;
  page: number;
  pageSize: number;
}

export type EnquiryStatus = 'pending' | 'contacted' | 'converted' | 'closed';

export interface Enquiry {
  id: string;
  vehicle_id: string | null;
  vehicle_title: string;
  customer_name: string;
  phone: string;
  email: string | null;
  source: 'website' | 'whatsapp' | 'call_request' | 'vehicle_page' | 'contact_page';
  message: string;
  status: EnquiryStatus;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export type TestDriveStatus = 'requested' | 'approved' | 'completed' | 'cancelled';

export interface TestDriveBooking {
  id: string;
  vehicle_id: string | null;
  vehicle_title: string;
  customer_name: string;
  phone: string;
  email: string;
  preferred_date: string;
  preferred_time: string;
  message: string;
  status: TestDriveStatus;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export type SellRequestStatus = 'new' | 'under_review' | 'contacted' | 'inspected' | 'closed';

export interface SellCarRequest {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  brand: string;
  model: string;
  variant: string;
  manufacturing_year: number;
  kilometres_driven: number;
  fuel_type: string;
  transmission: string;
  expected_price: number;
  city: string;
  additional_info: string;
  photo_urls: string[];
  status: SellRequestStatus;
  internal_notes: string;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  customer_name: string;
  city: string;
  vehicle_purchased: string;
  rating: number;
  quote: string;
  is_demo: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface SiteSettings {
  id?: number;
  business_name: string;
  tagline: string;
  supporting_tagline: string;
  phone: string;
  whatsapp_number: string;
  email: string;
  address: string;
  city: string;
  google_maps_url: string;
  business_hours: string;
  instagram_url: string;
  facebook_url: string;
  youtube_url: string;
  show_demo_notice: boolean;
}

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
}

export interface AdminOverview {
  total_vehicles: number;
  available_vehicles: number;
  sold_vehicles: number;
  featured_vehicles: number;
  total_enquiries: number;
  pending_enquiries: number;
  test_drive_requests: number;
  pending_test_drives: number;
  sell_car_requests: number;
  pending_sell_requests: number;
}

export const POPULAR_BRANDS = [
  'Maruti Suzuki',
  'Hyundai',
  'Tata',
  'Honda',
  'Toyota',
  'Mahindra',
  'Kia',
  'Volkswagen',
  'Skoda',
  'BMW',
  'Mercedes-Benz',
] as const;

export const FUEL_TYPES: FuelType[] = ['Petrol', 'Diesel', 'Hybrid', 'CNG', 'Electric'];
export const TRANSMISSION_TYPES: TransmissionType[] = ['Manual', 'Automatic', 'CVT', 'DCT', 'AMT'];
export const OWNERSHIP_TYPES: OwnershipType[] = ['1st Owner', '2nd Owner', '3rd Owner', '4th+ Owner'];
export const BODY_TYPES: BodyType[] = ['SUV', 'Sedan', 'Hatchback', 'MUV', 'Luxury', 'Coupe'];
