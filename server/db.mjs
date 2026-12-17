import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { hashPassword } from './auth.mjs';
import { DEMO_TESTIMONIALS, DEMO_VEHICLES, DEFAULT_SITE_SETTINGS } from './seed-data.mjs';

let dbInstance = null;

export function getDb() {
  if (dbInstance) return dbInstance;
  const dbPath = path.resolve(process.cwd(), process.env.SQLITE_DB_PATH || './data/av_motors.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  fs.mkdirSync(path.resolve(process.cwd(), 'public', 'uploads'), { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  initSchema(db);
  seedDefaults(db);

  dbInstance = db;
  return db;
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'manager')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vehicles (
      id TEXT PRIMARY KEY,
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
      show_registration_number INTEGER NOT NULL DEFAULT 0,
      engine_capacity TEXT NOT NULL,
      insurance_validity TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      features TEXT NOT NULL DEFAULT '[]',
      inspection_report TEXT,
      documentation_verified INTEGER NOT NULL DEFAULT 0,
      documentation_notes TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold', 'reserved', 'draft')),
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_vehicles_status_featured ON vehicles (status, featured, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_vehicles_brand ON vehicles (brand);
    CREATE INDEX IF NOT EXISTS idx_vehicles_price ON vehicles (price);
    CREATE INDEX IF NOT EXISTS idx_vehicles_year ON vehicles (manufacturing_year);

    CREATE TABLE IF NOT EXISTS vehicle_images (
      id TEXT PRIMARY KEY,
      vehicle_id TEXT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      storage_path TEXT,
      alt_text TEXT NOT NULL DEFAULT '',
      is_primary INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_vehicle_images_vehicle ON vehicle_images (vehicle_id, sort_order ASC);

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      vehicle_id TEXT REFERENCES vehicles(id) ON DELETE SET NULL,
      vehicle_title TEXT NOT NULL DEFAULT 'General Dealership Enquiry',
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      source TEXT NOT NULL DEFAULT 'website' CHECK (source IN ('website', 'whatsapp', 'call_request', 'vehicle_page', 'contact_page')),
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'converted', 'closed')),
      internal_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries (status, created_at DESC);

    CREATE TABLE IF NOT EXISTS test_drive_bookings (
      id TEXT PRIMARY KEY,
      vehicle_id TEXT REFERENCES vehicles(id) ON DELETE SET NULL,
      vehicle_title TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      preferred_time TEXT NOT NULL,
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'approved', 'completed', 'cancelled')),
      internal_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_test_drive_status ON test_drive_bookings (status, preferred_date ASC);

    CREATE TABLE IF NOT EXISTS sell_car_requests (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      brand TEXT NOT NULL,
      model TEXT NOT NULL,
      variant TEXT NOT NULL DEFAULT '',
      manufacturing_year INTEGER NOT NULL,
      kilometres_driven INTEGER NOT NULL,
      fuel_type TEXT NOT NULL,
      transmission TEXT NOT NULL,
      expected_price INTEGER NOT NULL,
      city TEXT NOT NULL,
      additional_info TEXT NOT NULL DEFAULT '',
      photo_urls TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'contacted', 'inspected', 'closed')),
      internal_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_sell_car_status ON sell_car_requests (status, created_at DESC);

    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      city TEXT NOT NULL,
      vehicle_purchased TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
      quote TEXT NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
      business_name TEXT NOT NULL DEFAULT 'AV MOTORS',
      tagline TEXT NOT NULL DEFAULT 'Find Your Next Drive.',
      supporting_tagline TEXT NOT NULL DEFAULT 'Quality Pre-Owned Cars. Trusted Deals.',
      phone TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      google_maps_url TEXT NOT NULL DEFAULT '',
      business_hours TEXT NOT NULL,
      instagram_url TEXT NOT NULL DEFAULT '',
      facebook_url TEXT NOT NULL DEFAULT '',
      youtube_url TEXT NOT NULL DEFAULT '',
      show_demo_notice INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export function seedDefaults(db, forceDemo = false) {
  const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count;
  if (adminCount === 0) {
    const email = (process.env.ADMIN_SEED_EMAIL || 'admin@avmotors.in').toLowerCase();
    const password = process.env.ADMIN_SEED_PASSWORD || 'AvMotors@2026!';
    const fullName = process.env.ADMIN_SEED_NAME || 'AV Motors Dealership Owner';
    db.prepare(
      `INSERT INTO admins (id, email, full_name, password_hash, role, is_active) VALUES (?, ?, ?, ?, 'super_admin', 1)`
    ).run(crypto.randomUUID(), email, fullName, hashPassword(password));
  }

  const settingsCount = db.prepare('SELECT COUNT(*) AS count FROM site_settings').get().count;
  if (settingsCount === 0) {
    const s = DEFAULT_SITE_SETTINGS;
    db.prepare(
      `INSERT INTO site_settings (
        id, business_name, tagline, supporting_tagline, phone, whatsapp_number,
        email, address, city, google_maps_url, business_hours,
        instagram_url, facebook_url, youtube_url, show_demo_notice
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      s.business_name,
      s.tagline,
      s.supporting_tagline,
      s.phone,
      s.whatsapp_number,
      s.email,
      s.address,
      s.city,
      s.google_maps_url,
      s.business_hours,
      s.instagram_url,
      s.facebook_url,
      s.youtube_url,
      s.show_demo_notice ? 1 : 0
    );
  }

  const testimonialCount = db.prepare('SELECT COUNT(*) AS count FROM testimonials').get().count;
  if (testimonialCount === 0 || forceDemo) {
    const insertTestimonial = db.prepare(
      `INSERT OR IGNORE INTO testimonials (id, customer_name, city, vehicle_purchased, rating, quote, is_demo, is_published, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const t of DEMO_TESTIMONIALS) {
      insertTestimonial.run(
        t.id,
        t.customer_name,
        t.city,
        t.vehicle_purchased,
        t.rating,
        t.quote,
        t.is_demo ? 1 : 0,
        t.is_published ? 1 : 0,
        t.sort_order
      );
    }
  }

  const vehicleCount = db.prepare('SELECT COUNT(*) AS count FROM vehicles').get().count;
  if (vehicleCount === 0 || forceDemo) {
    const insertVehicle = db.prepare(
      `INSERT OR IGNORE INTO vehicles (
        id, slug, brand, model, variant, manufacturing_year, registration_year,
        price, kilometres_driven, fuel_type, transmission, ownership, body_type,
        colour, registration_state, registration_number, show_registration_number,
        engine_capacity, insurance_validity, description, features, inspection_report,
        documentation_verified, documentation_notes, featured, status, is_demo, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertImage = db.prepare(
      `INSERT OR IGNORE INTO vehicle_images (id, vehicle_id, image_url, storage_path, alt_text, is_primary, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );

    for (const v of DEMO_VEHICLES) {
      insertVehicle.run(
        v.id,
        v.slug,
        v.brand,
        v.model,
        v.variant,
        v.manufacturing_year,
        v.registration_year,
        v.price,
        v.kilometres_driven,
        v.fuel_type,
        v.transmission,
        v.ownership,
        v.body_type,
        v.colour,
        v.registration_state,
        v.registration_number,
        v.show_registration_number ? 1 : 0,
        v.engine_capacity,
        v.insurance_validity,
        v.description,
        JSON.stringify(v.features),
        v.inspection_report ? JSON.stringify(v.inspection_report) : null,
        v.documentation_verified ? 1 : 0,
        v.documentation_notes,
        v.featured ? 1 : 0,
        v.status,
        v.is_demo ? 1 : 0,
        v.created_at
      );

      for (const img of v.images) {
        insertImage.run(
          img.id,
          v.id,
          img.image_url,
          img.storage_path || null,
          img.alt_text,
          img.is_primary ? 1 : 0,
          img.sort_order
        );
      }
    }
  }
}
