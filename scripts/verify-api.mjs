import assert from 'node:assert/strict';

const BASE = process.env.API_BASE || 'http://127.0.0.1:4000';

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function run() {
  console.log('1. Checking health & settings...');
  const health = await api('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);

  const settings = await api('/api/settings');
  assert.equal(settings.status, 200);
  assert.equal(settings.data.business_name, 'AV MOTORS');

  console.log('2. Checking vehicle listing, filters, and registration privacy...');
  const featured = await api('/api/vehicles?featured=true&status=available');
  assert.equal(featured.status, 200);
  assert.equal(featured.data.items.length, 6);

  const creta = featured.data.items.find((v) => v.brand === 'Hyundai');
  assert.ok(creta, 'Featured Hyundai Creta should exist');
  assert.equal(creta.registration_number, null, 'Hidden registration number must not leak publicly');

  const bmw = featured.data.items.find((v) => v.brand === 'BMW');
  assert.ok(bmw?.registration_number, 'Visible registration number should display when enabled');

  const sold = await api('/api/vehicles?status=sold');
  assert.equal(sold.status, 200);
  assert.ok(sold.data.items.some((v) => v.status === 'sold'));

  console.log('3. Testing public enquiry submission...');
  const enq = await api('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify({
      vehicle_id: creta.id,
      vehicle_title: `${creta.manufacturing_year} ${creta.brand} ${creta.model}`,
      customer_name: 'E2E Test Buyer',
      phone: '+91 98111 22333',
      email: 'buyer@example.com',
      source: 'vehicle_page',
      message: 'Automated verification enquiry',
    }),
  });
  assert.equal(enq.status, 201);
  const createdEnquiryId = enq.data.id;

  console.log('4. Testing test-drive booking past-date rejection & future-date acceptance...');
  const pastBooking = await api('/api/test-drives', {
    method: 'POST',
    body: JSON.stringify({
      vehicle_id: creta.id,
      vehicle_title: '2022 Hyundai Creta',
      customer_name: 'E2E Tester',
      phone: '+91 98111 22334',
      email: 'td@example.com',
      preferred_date: '2020-01-01',
      preferred_time: '10:30 AM - 11:30 AM',
    }),
  });
  assert.equal(pastBooking.status, 400, 'Past test-drive date must be rejected');

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const validBooking = await api('/api/test-drives', {
    method: 'POST',
    body: JSON.stringify({
      vehicle_id: creta.id,
      vehicle_title: '2022 Hyundai Creta',
      customer_name: 'E2E Tester',
      phone: '+91 98111 22334',
      email: 'td@example.com',
      preferred_date: tomorrow,
      preferred_time: '10:30 AM - 11:30 AM',
      message: 'E2E test drive request',
    }),
  });
  assert.equal(validBooking.status, 201);
  assert.equal(validBooking.data.status, 'requested');

  console.log('5. Testing sell-your-car submission & upload...');
  const tinyPngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const uploadRes = await api('/api/uploads', {
    method: 'POST',
    body: JSON.stringify({
      filename: 'test.png',
      mimeType: 'image/png',
      dataBase64: tinyPngBase64,
      folder: 'sell-requests',
    }),
  });
  assert.equal(uploadRes.status, 201);
  assert.ok(uploadRes.data.url.startsWith('/uploads/sell-requests/'));

  const sellRes = await api('/api/sell-requests', {
    method: 'POST',
    body: JSON.stringify({
      customer_name: 'E2E Seller',
      phone: '+91 98222 33445',
      email: 'seller@example.com',
      brand: 'Honda',
      model: 'Amaze',
      variant: 'VX CVT',
      manufacturing_year: 2021,
      kilometres_driven: 29000,
      fuel_type: 'Petrol',
      transmission: 'CVT',
      expected_price: 725000,
      city: 'Gurugram',
      additional_info: 'E2E test sell request',
      photo_urls: [uploadRes.data.url],
    }),
  });
  assert.equal(sellRes.status, 201);

  console.log('6. Verifying admin auth protection & CRUD workflows...');
  const unauthOverview = await api('/api/admin/overview');
  assert.equal(unauthOverview.status, 401);

  const login = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: process.env.ADMIN_SEED_EMAIL || 'admin@avmotors.in',
      password: process.env.ADMIN_SEED_PASSWORD || 'AvMotors@2026!',
    }),
  });
  assert.equal(login.status, 200);
  const token = login.data.token;
  assert.ok(token);

  const authHeaders = { Authorization: `Bearer ${token}` };

  const overview = await api('/api/admin/overview', { headers: authHeaders });
  assert.equal(overview.status, 200);
  assert.ok(overview.data.total_vehicles >= 12);

  // Create, update, mark sold, delete test vehicle
  const createdVehicle = await api('/api/vehicles', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      brand: 'Tata',
      model: 'Nexon',
      variant: 'Fearless+ DCA',
      manufacturing_year: 2024,
      registration_year: 2024,
      price: 1380000,
      kilometres_driven: 9500,
      fuel_type: 'Petrol',
      transmission: 'DCT',
      ownership: '1st Owner',
      body_type: 'SUV',
      colour: 'Creative Ocean',
      registration_state: 'Delhi (DL-01)',
      engine_capacity: '1199 cc',
      insurance_validity: 'Valid till Dec 2027',
      featured: false,
      status: 'available',
    }),
  });
  assert.equal(createdVehicle.status, 201);
  const newVehId = createdVehicle.data.id;

  const updatedVehicle = await api(`/api/vehicles/${newVehId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ status: 'sold', featured: false }),
  });
  assert.equal(updatedVehicle.status, 200);
  assert.equal(updatedVehicle.data.status, 'sold');

  const delVeh = await api(`/api/vehicles/${newVehId}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delVeh.status, 200);

  // Clean up test enquiry, test drive, and sell request
  await api(`/api/enquiries/${createdEnquiryId}`, { method: 'DELETE', headers: authHeaders });
  await api(`/api/test-drives/${validBooking.data.id}`, { method: 'DELETE', headers: authHeaders });
  await api(`/api/sell-requests/${sellRes.data.id}`, { method: 'DELETE', headers: authHeaders });

  console.log('ALL E2E API & DB WORKFLOW CHECKS PASSED!');
}

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
