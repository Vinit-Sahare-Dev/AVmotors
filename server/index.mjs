import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getDb } from './db.mjs';
import { getBearerAdmin, signToken, verifyPassword } from './auth.mjs';

const PORT = Number(process.env.PORT || 4000);
const SERVE_DIST = process.argv.includes('--serve-dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const ALLOWED_IMAGE_MIMES = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) process.env[key] = val;
  }
}

loadDotEnv();
const db = getDb();

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req, maxBytes = 10 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function mapVehicleRow(row, images = [], isAdmin = false) {
  let features = [];
  let inspectionReport = null;
  try {
    features = JSON.parse(row.features || '[]');
  } catch {
    features = [];
  }
  try {
    inspectionReport = row.inspection_report ? JSON.parse(row.inspection_report) : null;
  } catch {
    inspectionReport = null;
  }
  const showReg = Boolean(row.show_registration_number);
  return {
    id: row.id,
    slug: row.slug,
    brand: row.brand,
    model: row.model,
    variant: row.variant,
    manufacturing_year: row.manufacturing_year,
    registration_year: row.registration_year,
    price: row.price,
    kilometres_driven: row.kilometres_driven,
    fuel_type: row.fuel_type,
    transmission: row.transmission,
    ownership: row.ownership,
    body_type: row.body_type,
    colour: row.colour,
    registration_state: row.registration_state,
    registration_number: isAdmin || showReg ? row.registration_number : null,
    show_registration_number: showReg,
    engine_capacity: row.engine_capacity,
    insurance_validity: row.insurance_validity,
    description: row.description,
    features,
    inspection_report: inspectionReport,
    documentation_verified: Boolean(row.documentation_verified),
    documentation_notes: row.documentation_notes || '',
    featured: Boolean(row.featured),
    status: row.status,
    is_demo: Boolean(row.is_demo),
    created_at: row.created_at,
    updated_at: row.updated_at,
    images: images.map((img) => ({
      id: img.id,
      vehicle_id: img.vehicle_id,
      image_url: img.image_url,
      storage_path: img.storage_path,
      alt_text: img.alt_text,
      is_primary: Boolean(img.is_primary),
      sort_order: img.sort_order,
      created_at: img.created_at,
    })),
  };
}

function attachImagesToVehicles(rows, isAdmin = false) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => '?').join(',');
  const imgs = db
    .prepare(
      `SELECT * FROM vehicle_images WHERE vehicle_id IN (${placeholders}) ORDER BY is_primary DESC, sort_order ASC, created_at ASC`
    )
    .all(...ids);

  const byVehicle = new Map();
  for (const img of imgs) {
    if (!byVehicle.has(img.vehicle_id)) byVehicle.set(img.vehicle_id, []);
    byVehicle.get(img.vehicle_id).push(img);
  }
  return rows.map((row) => mapVehicleRow(row, byVehicle.get(row.id) || [], isAdmin));
}

function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function serveStaticFile(res, filePath) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return false;
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';

    // Serve uploaded media files
    if (pathname.startsWith('/uploads/') && method === 'GET') {
      const rel = path.normalize(pathname.replace(/^\/+/, ''));
      const abs = path.resolve(process.cwd(), 'public', rel);
      const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
      if (!abs.startsWith(uploadsRoot) || !serveStaticFile(res, abs)) {
        sendJson(res, 404, { error: 'Media not found' });
      }
      return;
    }

    // Health check
    if (pathname === '/api/health' && method === 'GET') {
      sendJson(res, 200, { ok: true, service: 'av-motors-api', timestamp: new Date().toISOString() });
      return;
    }

    // Site settings
    if (pathname === '/api/settings' && method === 'GET') {
      const row = db.prepare('SELECT * FROM site_settings WHERE id = 1').get();
      sendJson(res, 200, {
        ...row,
        show_demo_notice: Boolean(row.show_demo_notice),
      });
      return;
    }

    if (pathname === '/api/settings' && method === 'PUT') {
      const admin = getBearerAdmin(req, db);
      if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });
      const body = await readJsonBody(req);
      db.prepare(
        `UPDATE site_settings SET
          business_name = COALESCE(?, business_name),
          tagline = COALESCE(?, tagline),
          supporting_tagline = COALESCE(?, supporting_tagline),
          phone = COALESCE(?, phone),
          whatsapp_number = COALESCE(?, whatsapp_number),
          email = COALESCE(?, email),
          address = COALESCE(?, address),
          city = COALESCE(?, city),
          google_maps_url = COALESCE(?, google_maps_url),
          business_hours = COALESCE(?, business_hours),
          instagram_url = COALESCE(?, instagram_url),
          facebook_url = COALESCE(?, facebook_url),
          youtube_url = COALESCE(?, youtube_url),
          show_demo_notice = COALESCE(?, show_demo_notice),
          updated_at = datetime('now')
        WHERE id = 1`
      ).run(
        body.business_name ?? null,
        body.tagline ?? null,
        body.supporting_tagline ?? null,
        body.phone ?? null,
        body.whatsapp_number ?? null,
        body.email ?? null,
        body.address ?? null,
        body.city ?? null,
        body.google_maps_url ?? null,
        body.business_hours ?? null,
        body.instagram_url ?? null,
        body.facebook_url ?? null,
        body.youtube_url ?? null,
        typeof body.show_demo_notice === 'boolean' ? (body.show_demo_notice ? 1 : 0) : null
      );
      const updated = db.prepare('SELECT * FROM site_settings WHERE id = 1').get();
      sendJson(res, 200, { ...updated, show_demo_notice: Boolean(updated.show_demo_notice) });
      return;
    }

    // Auth endpoints (no public signup!)
    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await readJsonBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!email || !password) {
        return sendJson(res, 400, { error: 'Email and password are required.' });
      }
      const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email);
      if (!admin || !admin.is_active || !verifyPassword(password, admin.password_hash)) {
        return sendJson(res, 401, { error: 'Invalid credentials or inactive account.' });
      }
      const token = signToken({ sub: admin.id, email: admin.email, role: admin.role });
      sendJson(res, 200, {
        token,
        admin: {
          id: admin.id,
          email: admin.email,
          full_name: admin.full_name,
          role: admin.role,
          is_active: Boolean(admin.is_active),
        },
      });
      return;
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      const admin = getBearerAdmin(req, db);
      if (!admin) return sendJson(res, 401, { error: 'Unauthorized' });
      sendJson(res, 200, {
        admin: { ...admin, is_active: Boolean(admin.is_active) },
      });
      return;
    }

    // Admin Dashboard Overview KPIs
    if (pathname === '/api/admin/overview' && method === 'GET') {
      const admin = getBearerAdmin(req, db);
      if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });

      const vStats = db
        .prepare(
          `SELECT
            COUNT(*) AS total_vehicles,
            SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available_vehicles,
            SUM(CASE WHEN status = 'sold' THEN 1 ELSE 0 END) AS sold_vehicles,
            SUM(CASE WHEN featured = 1 AND status != 'draft' THEN 1 ELSE 0 END) AS featured_vehicles
          FROM vehicles`
        )
        .get();
      const eStats = db
        .prepare(
          `SELECT
            COUNT(*) AS total_enquiries,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_enquiries
          FROM enquiries`
        )
        .get();
      const tdStats = db
        .prepare(
          `SELECT
            COUNT(*) AS total_test_drives,
            SUM(CASE WHEN status = 'requested' THEN 1 ELSE 0 END) AS pending_test_drives
          FROM test_drive_bookings`
        )
        .get();
      const scStats = db
        .prepare(
          `SELECT
            COUNT(*) AS total_sell_requests,
            SUM(CASE WHEN status IN ('new', 'under_review') THEN 1 ELSE 0 END) AS pending_sell_requests
          FROM sell_car_requests`
        )
        .get();

      sendJson(res, 200, {
        total_vehicles: vStats.total_vehicles || 0,
        available_vehicles: vStats.available_vehicles || 0,
        sold_vehicles: vStats.sold_vehicles || 0,
        featured_vehicles: vStats.featured_vehicles || 0,
        total_enquiries: eStats.total_enquiries || 0,
        pending_enquiries: eStats.pending_enquiries || 0,
        test_drive_requests: tdStats.total_test_drives || 0,
        pending_test_drives: tdStats.pending_test_drives || 0,
        sell_car_requests: scStats.total_sell_requests || 0,
        pending_sell_requests: scStats.pending_sell_requests || 0,
      });
      return;
    }

    // Testimonials
    if (pathname === '/api/testimonials' && method === 'GET') {
      const admin = getBearerAdmin(req, db);
      const rows = admin
        ? db.prepare('SELECT * FROM testimonials ORDER BY sort_order ASC, created_at DESC').all()
        : db.prepare('SELECT * FROM testimonials WHERE is_published = 1 ORDER BY sort_order ASC, created_at DESC').all();
      sendJson(
        res,
        200,
        rows.map((r) => ({ ...r, is_demo: Boolean(r.is_demo), is_published: Boolean(r.is_published) }))
      );
      return;
    }

    // Vehicles list
    if (pathname === '/api/vehicles' && method === 'GET') {
      const admin = getBearerAdmin(req, db);
      const includeDrafts = Boolean(admin) && url.searchParams.get('includeDrafts') === 'true';

      const where = [];
      const params = [];

      if (!includeDrafts) {
        where.push("status IN ('available', 'sold', 'reserved')");
      }

      const statusParam = url.searchParams.get('status');
      if (statusParam && statusParam !== 'all') {
        where.push('status = ?');
        params.push(statusParam);
      }

      const search = (url.searchParams.get('search') || '').trim();
      if (search) {
        const pattern = `%${search.toLowerCase()}%`;
        where.push('(LOWER(brand) LIKE ? OR LOWER(model) LIKE ? OR LOWER(variant) LIKE ? OR LOWER(body_type) LIKE ?)');
        params.push(pattern, pattern, pattern, pattern);
      }

      const brand = (url.searchParams.get('brand') || '').trim();
      if (brand && brand !== 'all') {
        where.push('LOWER(brand) = ?');
        params.push(brand.toLowerCase());
      }

      const fuelType = (url.searchParams.get('fuelType') || '').trim();
      if (fuelType && fuelType !== 'all') {
        where.push('LOWER(fuel_type) = ?');
        params.push(fuelType.toLowerCase());
      }

      const transmission = (url.searchParams.get('transmission') || '').trim();
      if (transmission && transmission !== 'all') {
        where.push('LOWER(transmission) = ?');
        params.push(transmission.toLowerCase());
      }

      const ownership = (url.searchParams.get('ownership') || '').trim();
      if (ownership && ownership !== 'all') {
        where.push('LOWER(ownership) = ?');
        params.push(ownership.toLowerCase());
      }

      const bodyType = (url.searchParams.get('bodyType') || '').trim();
      if (bodyType && bodyType !== 'all') {
        where.push('LOWER(body_type) = ?');
        params.push(bodyType.toLowerCase());
      }

      const minPrice = Number(url.searchParams.get('minPrice'));
      if (!Number.isNaN(minPrice) && minPrice > 0) {
        where.push('price >= ?');
        params.push(minPrice);
      }

      const maxPrice = Number(url.searchParams.get('maxPrice'));
      if (!Number.isNaN(maxPrice) && maxPrice > 0) {
        where.push('price <= ?');
        params.push(maxPrice);
      }

      const minYear = Number(url.searchParams.get('minYear'));
      if (!Number.isNaN(minYear) && minYear > 0) {
        where.push('manufacturing_year >= ?');
        params.push(minYear);
      }

      const maxYear = Number(url.searchParams.get('maxYear'));
      if (!Number.isNaN(maxYear) && maxYear > 0) {
        where.push('manufacturing_year <= ?');
        params.push(maxYear);
      }

      const maxKm = Number(url.searchParams.get('maxKm'));
      if (!Number.isNaN(maxKm) && maxKm > 0) {
        where.push('kilometres_driven <= ?');
        params.push(maxKm);
      }

      if (url.searchParams.get('featured') === 'true') {
        where.push('featured = 1');
      }

      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const sortParam = url.searchParams.get('sort') || 'newest';
      let orderSql = 'ORDER BY created_at DESC';
      if (sortParam === 'price_asc') orderSql = 'ORDER BY price ASC, created_at DESC';
      else if (sortParam === 'price_desc') orderSql = 'ORDER BY price DESC, created_at DESC';
      else if (sortParam === 'featured_first') orderSql = 'ORDER BY featured DESC, created_at DESC';

      const page = Math.max(1, Number(url.searchParams.get('page') || 1));
      const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize') || 12)));
      const offset = (page - 1) * pageSize;

      const totalRow = db.prepare(`SELECT COUNT(*) AS total FROM vehicles ${whereSql}`).get(...params);
      const rows = db
        .prepare(`SELECT * FROM vehicles ${whereSql} ${orderSql} LIMIT ? OFFSET ?`)
        .all(...params, pageSize, offset);

      sendJson(res, 200, {
        items: attachImagesToVehicles(rows, Boolean(admin)),
        total: totalRow.total || 0,
        page,
        pageSize,
      });
      return;
    }

    // Create vehicle (admin)
    if (pathname === '/api/vehicles' && method === 'POST') {
      const admin = getBearerAdmin(req, db);
      if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });
      const b = await readJsonBody(req);

      const brand = String(b.brand || '').trim();
      const model = String(b.model || '').trim();
      if (!brand || !model || !b.price || !b.manufacturing_year) {
        return sendJson(res, 400, { error: 'Brand, model, year, and price are required.' });
      }

      const id = crypto.randomUUID();
      const shortId = id.slice(0, 6);
      const slug = `${b.manufacturing_year}-${slugify(brand)}-${slugify(model)}-${slugify(b.variant || 'std')}-${shortId}`;

      db.prepare(
        `INSERT INTO vehicles (
          id, slug, brand, model, variant, manufacturing_year, registration_year,
          price, kilometres_driven, fuel_type, transmission, ownership, body_type,
          colour, registration_state, registration_number, show_registration_number,
          engine_capacity, insurance_validity, description, features, inspection_report,
          documentation_verified, documentation_notes, featured, status, is_demo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        slug,
        brand,
        model,
        String(b.variant || '').trim(),
        Number(b.manufacturing_year),
        Number(b.registration_year || b.manufacturing_year),
        Number(b.price),
        Number(b.kilometres_driven || 0),
        b.fuel_type || 'Petrol',
        b.transmission || 'Manual',
        b.ownership || '1st Owner',
        b.body_type || 'SUV',
        String(b.colour || 'White').trim(),
        String(b.registration_state || 'Haryana').trim(),
        b.registration_number ? String(b.registration_number).trim() : null,
        b.show_registration_number ? 1 : 0,
        String(b.engine_capacity || '1498 cc').trim(),
        String(b.insurance_validity || 'Comprehensive').trim(),
        String(b.description || '').trim(),
        JSON.stringify(Array.isArray(b.features) ? b.features : []),
        b.inspection_report ? JSON.stringify(b.inspection_report) : null,
        b.documentation_verified ? 1 : 0,
        String(b.documentation_notes || '').trim(),
        b.featured ? 1 : 0,
        b.status || 'available',
        b.is_demo ? 1 : 0
      );

      if (Array.isArray(b.images) && b.images.length) {
        const insertImg = db.prepare(
          `INSERT INTO vehicle_images (id, vehicle_id, image_url, storage_path, alt_text, is_primary, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        );
        b.images.forEach((img, index) => {
          insertImg.run(
            crypto.randomUUID(),
            id,
            img.image_url,
            img.storage_path || null,
            img.alt_text || `${brand} ${model}`,
            index === 0 || img.is_primary ? 1 : 0,
            img.sort_order ?? index
          );
        });
      }

      const created = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id);
      const [mapped] = attachImagesToVehicles([created], true);
      sendJson(res, 201, mapped);
      return;
    }

    // Single vehicle GET / PUT / DELETE
    const vehicleMatch = pathname.match(/^\/api\/vehicles\/([^/]+)$/);
    if (vehicleMatch) {
      const idOrSlug = decodeURIComponent(vehicleMatch[1]);
      const admin = getBearerAdmin(req, db);

      if (method === 'GET') {
        const row = db
          .prepare('SELECT * FROM vehicles WHERE id = ? OR slug = ?')
          .get(idOrSlug, idOrSlug);
        if (!row || (row.status === 'draft' && !admin)) {
          return sendJson(res, 404, { error: 'Vehicle not found' });
        }
        const [mapped] = attachImagesToVehicles([row], Boolean(admin));
        sendJson(res, 200, mapped);
        return;
      }

      if (method === 'PUT') {
        if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });
        const existing = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(idOrSlug);
        if (!existing) return sendJson(res, 404, { error: 'Vehicle not found' });
        const b = await readJsonBody(req);

        db.prepare(
          `UPDATE vehicles SET
            brand = COALESCE(?, brand),
            model = COALESCE(?, model),
            variant = COALESCE(?, variant),
            manufacturing_year = COALESCE(?, manufacturing_year),
            registration_year = COALESCE(?, registration_year),
            price = COALESCE(?, price),
            kilometres_driven = COALESCE(?, kilometres_driven),
            fuel_type = COALESCE(?, fuel_type),
            transmission = COALESCE(?, transmission),
            ownership = COALESCE(?, ownership),
            body_type = COALESCE(?, body_type),
            colour = COALESCE(?, colour),
            registration_state = COALESCE(?, registration_state),
            registration_number = ?,
            show_registration_number = COALESCE(?, show_registration_number),
            engine_capacity = COALESCE(?, engine_capacity),
            insurance_validity = COALESCE(?, insurance_validity),
            description = COALESCE(?, description),
            features = COALESCE(?, features),
            inspection_report = ?,
            documentation_verified = COALESCE(?, documentation_verified),
            documentation_notes = COALESCE(?, documentation_notes),
            featured = COALESCE(?, featured),
            status = COALESCE(?, status),
            updated_at = datetime('now')
          WHERE id = ?`
        ).run(
          b.brand ?? null,
          b.model ?? null,
          b.variant ?? null,
          b.manufacturing_year !== undefined ? Number(b.manufacturing_year) : null,
          b.registration_year !== undefined ? Number(b.registration_year) : null,
          b.price !== undefined ? Number(b.price) : null,
          b.kilometres_driven !== undefined ? Number(b.kilometres_driven) : null,
          b.fuel_type ?? null,
          b.transmission ?? null,
          b.ownership ?? null,
          b.body_type ?? null,
          b.colour ?? null,
          b.registration_state ?? null,
          b.registration_number !== undefined ? b.registration_number : existing.registration_number,
          typeof b.show_registration_number === 'boolean' ? (b.show_registration_number ? 1 : 0) : null,
          b.engine_capacity ?? null,
          b.insurance_validity ?? null,
          b.description ?? null,
          b.features !== undefined ? JSON.stringify(b.features) : null,
          b.inspection_report !== undefined
            ? b.inspection_report
              ? JSON.stringify(b.inspection_report)
              : null
            : existing.inspection_report,
          typeof b.documentation_verified === 'boolean' ? (b.documentation_verified ? 1 : 0) : null,
          b.documentation_notes ?? null,
          typeof b.featured === 'boolean' ? (b.featured ? 1 : 0) : null,
          b.status ?? null,
          existing.id
        );

        if (Array.isArray(b.images)) {
          db.prepare('DELETE FROM vehicle_images WHERE vehicle_id = ?').run(existing.id);
          const insertImg = db.prepare(
            `INSERT INTO vehicle_images (id, vehicle_id, image_url, storage_path, alt_text, is_primary, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          );
          b.images.forEach((img, index) => {
            insertImg.run(
              img.id || crypto.randomUUID(),
              existing.id,
              img.image_url,
              img.storage_path || null,
              img.alt_text || `${b.brand || existing.brand} ${b.model || existing.model}`,
              index === 0 || img.is_primary ? 1 : 0,
              index
            );
          });
        }

        const updated = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(existing.id);
        const [mapped] = attachImagesToVehicles([updated], true);
        sendJson(res, 200, mapped);
        return;
      }

      if (method === 'DELETE') {
        if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });
        const result = db.prepare('DELETE FROM vehicles WHERE id = ?').run(idOrSlug);
        if (result.changes === 0) return sendJson(res, 404, { error: 'Vehicle not found' });
        sendJson(res, 200, { deleted: true });
        return;
      }
    }

    // Upload image endpoint (admin vehicles OR public sell-car requests)
    if (pathname === '/api/uploads' && method === 'POST') {
      const b = await readJsonBody(req, 12 * 1024 * 1024);
      const folder = String(b.folder || 'general').replace(/[^a-zA-Z0-9_-]/g, '');
      const admin = getBearerAdmin(req, db);
      if (folder !== 'sell-requests' && !admin) {
        return sendJson(res, 401, { error: 'Admin authentication required for inventory uploads' });
      }
      const mimeType = String(b.mimeType || '').toLowerCase();
      const ext = ALLOWED_IMAGE_MIMES[mimeType];
      if (!ext) {
        return sendJson(res, 400, { error: 'Only JPEG, PNG, and WebP images are supported.' });
      }
      const base64Data = String(b.dataBase64 || '').replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');
      if (!buffer.length || buffer.length > 6 * 1024 * 1024) {
        return sendJson(res, 400, { error: 'Image must be non-empty and under 6 MB.' });
      }
      const filename = `${crypto.randomUUID()}${ext}`;
      const relDir = path.join('uploads', folder || 'general');
      const targetDir = path.resolve(process.cwd(), 'public', relDir);
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, filename), buffer);

      const publicUrl = `/${relDir.replace(/\\/g, '/')}/${filename}`;
      sendJson(res, 201, { url: publicUrl, storage_path: `${folder}/${filename}` });
      return;
    }

    // Enquiries
    if (pathname === '/api/enquiries' && method === 'POST') {
      const b = await readJsonBody(req);
      const name = String(b.customer_name || '').trim();
      const phone = String(b.phone || '').trim();
      if (name.length < 2 || phone.length < 8) {
        return sendJson(res, 400, { error: 'Please provide your valid name and phone number.' });
      }
      const id = crypto.randomUUID();
      db.prepare(
        `INSERT INTO enquiries (id, vehicle_id, vehicle_title, customer_name, phone, email, source, message)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        b.vehicle_id || null,
        String(b.vehicle_title || 'General Dealership Enquiry').trim(),
        name,
        phone,
        b.email ? String(b.email).trim() : null,
        b.source || 'website',
        String(b.message || '').trim()
      );
      const created = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id);
      sendJson(res, 201, created);
      return;
    }

    if (pathname === '/api/enquiries' && method === 'GET') {
      const admin = getBearerAdmin(req, db);
      if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });
      const rows = db.prepare('SELECT * FROM enquiries ORDER BY created_at DESC').all();
      sendJson(res, 200, rows);
      return;
    }

    const enquiryMatch = pathname.match(/^\/api\/enquiries\/([^/]+)$/);
    if (enquiryMatch) {
      const admin = getBearerAdmin(req, db);
      if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });
      const id = enquiryMatch[1];
      if (method === 'PUT') {
        const b = await readJsonBody(req);
        db.prepare(
          `UPDATE enquiries SET
            status = COALESCE(?, status),
            internal_notes = COALESCE(?, internal_notes),
            updated_at = datetime('now')
          WHERE id = ?`
        ).run(b.status ?? null, b.internal_notes ?? null, id);
        const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id);
        if (!updated) return sendJson(res, 404, { error: 'Enquiry not found' });
        sendJson(res, 200, updated);
        return;
      }
      if (method === 'DELETE') {
        const r = db.prepare('DELETE FROM enquiries WHERE id = ?').run(id);
        if (r.changes === 0) return sendJson(res, 404, { error: 'Enquiry not found' });
        sendJson(res, 200, { deleted: true });
        return;
      }
    }

    // Test Drive Bookings
    if (pathname === '/api/test-drives' && method === 'POST') {
      const b = await readJsonBody(req);
      const name = String(b.customer_name || '').trim();
      const phone = String(b.phone || '').trim();
      const email = String(b.email || '').trim();
      const preferredDate = String(b.preferred_date || '').trim();
      const preferredTime = String(b.preferred_time || '').trim();
      const vehicleTitle = String(b.vehicle_title || '').trim();

      if (name.length < 2 || phone.length < 8 || !email.includes('@')) {
        return sendJson(res, 400, { error: 'Valid name, phone number, and email are required.' });
      }
      if (!vehicleTitle || !preferredDate || !preferredTime) {
        return sendJson(res, 400, { error: 'Vehicle, preferred date, and preferred time are required.' });
      }
      const today = getTodayIsoDate();
      if (preferredDate < today) {
        return sendJson(res, 400, { error: 'Test-drive date cannot be in the past.' });
      }

      const id = crypto.randomUUID();
      db.prepare(
        `INSERT INTO test_drive_bookings (id, vehicle_id, vehicle_title, customer_name, phone, email, preferred_date, preferred_time, message)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        b.vehicle_id || null,
        vehicleTitle,
        name,
        phone,
        email,
        preferredDate,
        preferredTime,
        String(b.message || '').trim()
      );
      const created = db.prepare('SELECT * FROM test_drive_bookings WHERE id = ?').get(id);
      sendJson(res, 201, created);
      return;
    }

    if (pathname === '/api/test-drives' && method === 'GET') {
      const admin = getBearerAdmin(req, db);
      if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });
      const rows = db.prepare('SELECT * FROM test_drive_bookings ORDER BY preferred_date ASC, created_at DESC').all();
      sendJson(res, 200, rows);
      return;
    }

    const tdMatch = pathname.match(/^\/api\/test-drives\/([^/]+)$/);
    if (tdMatch) {
      const admin = getBearerAdmin(req, db);
      if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });
      const id = tdMatch[1];
      if (method === 'PUT') {
        const b = await readJsonBody(req);
        db.prepare(
          `UPDATE test_drive_bookings SET
            status = COALESCE(?, status),
            internal_notes = COALESCE(?, internal_notes),
            updated_at = datetime('now')
          WHERE id = ?`
        ).run(b.status ?? null, b.internal_notes ?? null, id);
        const updated = db.prepare('SELECT * FROM test_drive_bookings WHERE id = ?').get(id);
        if (!updated) return sendJson(res, 404, { error: 'Test-drive booking not found' });
        sendJson(res, 200, updated);
        return;
      }
      if (method === 'DELETE') {
        const r = db.prepare('DELETE FROM test_drive_bookings WHERE id = ?').run(id);
        if (r.changes === 0) return sendJson(res, 404, { error: 'Booking not found' });
        sendJson(res, 200, { deleted: true });
        return;
      }
    }

    // Sell Car Requests
    if (pathname === '/api/sell-requests' && method === 'POST') {
      const b = await readJsonBody(req);
      const name = String(b.customer_name || '').trim();
      const phone = String(b.phone || '').trim();
      const brand = String(b.brand || '').trim();
      const model = String(b.model || '').trim();
      const city = String(b.city || '').trim();
      if (name.length < 2 || phone.length < 8 || !brand || !model || !city) {
        return sendJson(res, 400, { error: 'Please complete all required customer and vehicle fields.' });
      }
      const id = crypto.randomUUID();
      db.prepare(
        `INSERT INTO sell_car_requests (
          id, customer_name, phone, email, brand, model, variant,
          manufacturing_year, kilometres_driven, fuel_type, transmission,
          expected_price, city, additional_info, photo_urls
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        name,
        phone,
        b.email ? String(b.email).trim() : null,
        brand,
        model,
        String(b.variant || '').trim(),
        Number(b.manufacturing_year),
        Number(b.kilometres_driven),
        String(b.fuel_type || 'Petrol').trim(),
        String(b.transmission || 'Manual').trim(),
        Number(b.expected_price),
        city,
        String(b.additional_info || '').trim(),
        JSON.stringify(Array.isArray(b.photo_urls) ? b.photo_urls : [])
      );
      const created = db.prepare('SELECT * FROM sell_car_requests WHERE id = ?').get(id);
      sendJson(res, 201, { ...created, photo_urls: JSON.parse(created.photo_urls || '[]') });
      return;
    }

    if (pathname === '/api/sell-requests' && method === 'GET') {
      const admin = getBearerAdmin(req, db);
      if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });
      const rows = db.prepare('SELECT * FROM sell_car_requests ORDER BY created_at DESC').all();
      sendJson(
        res,
        200,
        rows.map((r) => ({ ...r, photo_urls: JSON.parse(r.photo_urls || '[]') }))
      );
      return;
    }

    const scMatch = pathname.match(/^\/api\/sell-requests\/([^/]+)$/);
    if (scMatch) {
      const admin = getBearerAdmin(req, db);
      if (!admin) return sendJson(res, 401, { error: 'Admin authentication required' });
      const id = scMatch[1];
      if (method === 'PUT') {
        const b = await readJsonBody(req);
        db.prepare(
          `UPDATE sell_car_requests SET
            status = COALESCE(?, status),
            internal_notes = COALESCE(?, internal_notes),
            updated_at = datetime('now')
          WHERE id = ?`
        ).run(b.status ?? null, b.internal_notes ?? null, id);
        const updated = db.prepare('SELECT * FROM sell_car_requests WHERE id = ?').get(id);
        if (!updated) return sendJson(res, 404, { error: 'Sell request not found' });
        sendJson(res, 200, { ...updated, photo_urls: JSON.parse(updated.photo_urls || '[]') });
        return;
      }
      if (method === 'DELETE') {
        const r = db.prepare('DELETE FROM sell_car_requests WHERE id = ?').run(id);
        if (r.changes === 0) return sendJson(res, 404, { error: 'Sell request not found' });
        sendJson(res, 200, { deleted: true });
        return;
      }
    }

    // Serve built SPA in production mode
    if (SERVE_DIST && !pathname.startsWith('/api/')) {
      const distDir = path.resolve(process.cwd(), 'dist');
      const requested = path.resolve(distDir, pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, ''));
      if (requested.startsWith(distDir) && serveStaticFile(res, requested)) return;
      const fallback = path.join(distDir, 'index.html');
      if (serveStaticFile(res, fallback)) return;
    }

    sendJson(res, 404, { error: 'Endpoint not found' });
  } catch (err) {
    console.error('[API Error]', err);
    sendJson(res, 500, { error: err?.message || 'Internal server error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`AV Motors API server listening on http://127.0.0.1:${PORT}`);
});
