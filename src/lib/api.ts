import { isSupabaseConfigured, supabase, SUPABASE_BUCKET } from './supabase';
import type {
  AdminOverview,
  AdminProfile,
  Enquiry,
  EnquiryStatus,
  PaginatedVehicles,
  SellCarRequest,
  SellRequestStatus,
  SiteSettings,
  TestDriveBooking,
  TestDriveStatus,
  Testimonial,
  Vehicle,
  VehicleFilters,
} from '../types';

const TOKEN_STORAGE_KEY = 'av_motors_admin_token';

export function getStoredAdminToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage failures
  }
}

async function localFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredAdminToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ---------- SITE SETTINGS ----------
export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).single();
    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }
  return localFetch<SiteSettings>('/api/settings');
}

export async function updateSiteSettings(payload: Partial<SiteSettings>): Promise<SiteSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .update(payload)
      .eq('id', 1)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }
  return localFetch<SiteSettings>('/api/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// ---------- TESTIMONIALS ----------
export async function fetchTestimonials(): Promise<Testimonial[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(error.message);
    return (data || []) as Testimonial[];
  }
  return localFetch<Testimonial[]>('/api/testimonials');
}

// ---------- VEHICLES ----------
export async function fetchVehicles(filters: VehicleFilters = {}): Promise<PaginatedVehicles> {
  if (isSupabaseConfigured && supabase) {
    const page = Math.max(1, filters.page || 1);
    const pageSize = Math.min(50, Math.max(1, filters.pageSize || 12));
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from('vehicles')
      .select('*, images:vehicle_images(*)', { count: 'exact' });

    if (!filters.includeDrafts) {
      query = query.in('status', ['available', 'sold', 'reserved']);
    }
    if (filters.status && filters.status !== 'all') {
      query = query.eq('status', filters.status);
    }
    if (filters.brand && filters.brand !== 'all') {
      query = query.ilike('brand', filters.brand);
    }
    if (filters.fuelType && filters.fuelType !== 'all') {
      query = query.eq('fuel_type', filters.fuelType);
    }
    if (filters.transmission && filters.transmission !== 'all') {
      query = query.eq('transmission', filters.transmission);
    }
    if (filters.ownership && filters.ownership !== 'all') {
      query = query.eq('ownership', filters.ownership);
    }
    if (filters.bodyType && filters.bodyType !== 'all') {
      query = query.eq('body_type', filters.bodyType);
    }
    if (filters.minPrice && filters.minPrice > 0) {
      query = query.gte('price', filters.minPrice);
    }
    if (filters.maxPrice && filters.maxPrice > 0) {
      query = query.lte('price', filters.maxPrice);
    }
    if (filters.minYear && filters.minYear > 0) {
      query = query.gte('manufacturing_year', filters.minYear);
    }
    if (filters.maxYear && filters.maxYear > 0) {
      query = query.lte('manufacturing_year', filters.maxYear);
    }
    if (filters.maxKm && filters.maxKm > 0) {
      query = query.lte('kilometres_driven', filters.maxKm);
    }
    if (filters.featured) {
      query = query.eq('featured', true);
    }
    if (filters.search?.trim()) {
      const q = filters.search.trim();
      query = query.or(`brand.ilike.%${q}%,model.ilike.%${q}%,variant.ilike.%${q}%,body_type.ilike.%${q}%`);
    }

    if (filters.sort === 'price_asc') query = query.order('price', { ascending: true });
    else if (filters.sort === 'price_desc') query = query.order('price', { ascending: false });
    else if (filters.sort === 'featured_first')
      query = query.order('featured', { ascending: false }).order('created_at', { ascending: false });
    else query = query.order('created_at', { ascending: false });

    const { data, error, count } = await query.range(from, to);
    if (error) throw new Error(error.message);

    const items = (data || []).map((v) => ({
      ...v,
      registration_number: v.show_registration_number ? v.registration_number : null,
      images: (v.images || []).sort((a: any, b: any) => a.sort_order - b.sort_order),
    })) as Vehicle[];

    return { items, total: count || 0, page, pageSize };
  }

  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '' && val !== 'all') {
      params.set(key, String(val));
    }
  });
  return localFetch<PaginatedVehicles>(`/api/vehicles?${params.toString()}`);
}

export async function fetchVehicleBySlugOrId(idOrSlug: string): Promise<Vehicle> {
  if (isSupabaseConfigured && supabase) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    const { data, error } = await supabase
      .from('vehicles')
      .select('*, images:vehicle_images(*)')
      .eq(isUuid ? 'id' : 'slug', idOrSlug)
      .single();
    if (error) throw new Error(error.message);
    return {
      ...data,
      registration_number: data.show_registration_number ? data.registration_number : null,
      images: (data.images || []).sort((a: any, b: any) => a.sort_order - b.sort_order),
    } as Vehicle;
  }
  return localFetch<Vehicle>(`/api/vehicles/${encodeURIComponent(idOrSlug)}`);
}

export async function createVehicle(payload: Partial<Vehicle>): Promise<Vehicle> {
  if (isSupabaseConfigured && supabase) {
    const shortId = crypto.randomUUID().slice(0, 6);
    const slug = `${payload.manufacturing_year}-${slugify(payload.brand || '')}-${slugify(
      payload.model || ''
    )}-${slugify(payload.variant || 'std')}-${shortId}`;
    const { images, ...rest } = payload;
    const { data, error } = await supabase
      .from('vehicles')
      .insert({ ...rest, slug })
      .select('*')
      .single();
    if (error) throw new Error(error.message);

    if (images?.length) {
      await supabase.from('vehicle_images').insert(
        images.map((img, index) => ({
          vehicle_id: data.id,
          image_url: img.image_url,
          storage_path: img.storage_path || null,
          alt_text: img.alt_text || `${data.brand} ${data.model}`,
          is_primary: index === 0 || Boolean(img.is_primary),
          sort_order: index,
        }))
      );
    }
    return fetchVehicleBySlugOrId(data.id);
  }
  return localFetch<Vehicle>('/api/vehicles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateVehicle(id: string, payload: Partial<Vehicle>): Promise<Vehicle> {
  if (isSupabaseConfigured && supabase) {
    const { images, ...rest } = payload;
    const { error } = await supabase.from('vehicles').update(rest).eq('id', id);
    if (error) throw new Error(error.message);
    if (images) {
      await supabase.from('vehicle_images').delete().eq('vehicle_id', id);
      if (images.length) {
        await supabase.from('vehicle_images').insert(
          images.map((img, index) => ({
            vehicle_id: id,
            image_url: img.image_url,
            storage_path: img.storage_path || null,
            alt_text: img.alt_text || '',
            is_primary: index === 0 || Boolean(img.is_primary),
            sort_order: index,
          }))
        );
      }
    }
    return fetchVehicleBySlugOrId(id);
  }
  return localFetch<Vehicle>(`/api/vehicles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteVehicle(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('vehicles').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await localFetch(`/api/vehicles/${id}`, { method: 'DELETE' });
}

// ---------- FILE UPLOADS ----------
export async function uploadImageFile(
  file: File,
  folder: 'vehicles' | 'sell-requests'
): Promise<{ url: string; storage_path: string }> {
  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `${folder}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(SUPABASE_BUCKET).upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(filePath);
    return { url: data.publicUrl, storage_path: filePath };
  }
  const dataBase64 = await fileToBase64(file);
  return localFetch<{ url: string; storage_path: string }>('/api/uploads', {
    method: 'POST',
    body: JSON.stringify({
      filename: file.name,
      mimeType: file.type,
      dataBase64,
      folder,
    }),
  });
}

// ---------- ENQUIRIES ----------
export async function submitEnquiry(payload: {
  vehicle_id?: string | null;
  vehicle_title?: string;
  customer_name: string;
  phone: string;
  email?: string;
  source?: Enquiry['source'];
  message: string;
}): Promise<Enquiry> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('enquiries').insert(payload).select('*').single();
    if (error) throw new Error(error.message);
    return data as Enquiry;
  }
  return localFetch<Enquiry>('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchEnquiries(): Promise<Enquiry[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as Enquiry[];
  }
  return localFetch<Enquiry[]>('/api/enquiries');
}

export async function updateEnquiry(
  id: string,
  payload: { status?: EnquiryStatus; internal_notes?: string }
): Promise<Enquiry> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('enquiries')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as Enquiry;
  }
  return localFetch<Enquiry>(`/api/enquiries/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteEnquiry(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('enquiries').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  await localFetch(`/api/enquiries/${id}`, { method: 'DELETE' });
}

// ---------- TEST DRIVES ----------
export async function submitTestDrive(payload: {
  vehicle_id?: string | null;
  vehicle_title: string;
  customer_name: string;
  phone: string;
  email: string;
  preferred_date: string;
  preferred_time: string;
  message?: string;
}): Promise<TestDriveBooking> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('test_drive_bookings')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as TestDriveBooking;
  }
  return localFetch<TestDriveBooking>('/api/test-drives', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchTestDrives(): Promise<TestDriveBooking[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('test_drive_bookings')
      .select('*')
      .order('preferred_date', { ascending: true });
    if (error) throw new Error(error.message);
    return (data || []) as TestDriveBooking[];
  }
  return localFetch<TestDriveBooking[]>('/api/test-drives');
}

export async function updateTestDrive(
  id: string,
  payload: { status?: TestDriveStatus; internal_notes?: string }
): Promise<TestDriveBooking> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('test_drive_bookings')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as TestDriveBooking;
  }
  return localFetch<TestDriveBooking>(`/api/test-drives/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// ---------- SELL CAR REQUESTS ----------
export async function submitSellCarRequest(payload: {
  customer_name: string;
  phone: string;
  email?: string;
  brand: string;
  model: string;
  variant?: string;
  manufacturing_year: number;
  kilometres_driven: number;
  fuel_type: string;
  transmission: string;
  expected_price: number;
  city: string;
  additional_info?: string;
  photo_urls: string[];
}): Promise<SellCarRequest> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('sell_car_requests')
      .insert(payload)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as SellCarRequest;
  }
  return localFetch<SellCarRequest>('/api/sell-requests', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchSellCarRequests(): Promise<SellCarRequest[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('sell_car_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []) as SellCarRequest[];
  }
  return localFetch<SellCarRequest[]>('/api/sell-requests');
}

export async function updateSellCarRequest(
  id: string,
  payload: { status?: SellRequestStatus; internal_notes?: string }
): Promise<SellCarRequest> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('sell_car_requests')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as SellCarRequest;
  }
  return localFetch<SellCarRequest>(`/api/sell-requests/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// ---------- ADMIN AUTH & OVERVIEW ----------
export async function adminLogin(email: string, password: string): Promise<AdminProfile> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    const { data: admin, error: adminErr } = await supabase
      .from('admins')
      .select('id, email, full_name, role, is_active')
      .eq('id', data.user.id)
      .eq('is_active', true)
      .single();
    if (adminErr || !admin) {
      await supabase.auth.signOut();
      throw new Error('This account does not have active admin authorization.');
    }
    return admin as AdminProfile;
  }
  const res = await localFetch<{ token: string; admin: AdminProfile }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setStoredAdminToken(res.token);
  return res.admin;
}

export async function fetchCurrentAdmin(): Promise<AdminProfile | null> {
  if (isSupabaseConfigured && supabase) {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session?.user) return null;
    const { data: admin } = await supabase
      .from('admins')
      .select('id, email, full_name, role, is_active')
      .eq('id', sessionData.session.user.id)
      .eq('is_active', true)
      .single();
    return (admin as AdminProfile) || null;
  }
  const token = getStoredAdminToken();
  if (!token) return null;
  try {
    const res = await localFetch<{ admin: AdminProfile }>('/api/auth/me');
    return res.admin;
  } catch {
    setStoredAdminToken(null);
    return null;
  }
}

export async function adminLogout(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  setStoredAdminToken(null);
}

export async function fetchAdminOverview(): Promise<AdminOverview> {
  if (isSupabaseConfigured && supabase) {
    const [vehiclesRes, enqRes, tdRes, sellRes] = await Promise.all([
      supabase.from('vehicles').select('status, featured'),
      supabase.from('enquiries').select('status'),
      supabase.from('test_drive_bookings').select('status'),
      supabase.from('sell_car_requests').select('status'),
    ]);
    const vehicles = vehiclesRes.data || [];
    const enquiries = enqRes.data || [];
    const testDrives = tdRes.data || [];
    const sellReqs = sellRes.data || [];
    return {
      total_vehicles: vehicles.length,
      available_vehicles: vehicles.filter((v) => v.status === 'available').length,
      sold_vehicles: vehicles.filter((v) => v.status === 'sold').length,
      featured_vehicles: vehicles.filter((v) => v.featured && v.status !== 'draft').length,
      total_enquiries: enquiries.length,
      pending_enquiries: enquiries.filter((e) => e.status === 'pending').length,
      test_drive_requests: testDrives.length,
      pending_test_drives: testDrives.filter((t) => t.status === 'requested').length,
      sell_car_requests: sellReqs.length,
      pending_sell_requests: sellReqs.filter((s) => s.status === 'new' || s.status === 'under_review').length,
    };
  }
  return localFetch<AdminOverview>('/api/admin/overview');
}
