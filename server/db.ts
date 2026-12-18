import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import { VEHICLES_CATALOG } from '../src/data/vehicles';
import type {
  VehiclePriceChangeRecord,
  VehicleRecord,
  VehicleVariant,
} from '../src/types/vehicle';
import { env } from './config';

const nodeRequire = createRequire(import.meta.url);
const { DatabaseSync: SqliteDatabaseSync } = nodeRequire('node:sqlite') as typeof import('node:sqlite');

export function createDatabase(dbPath: string = env.dbPath): DatabaseSync {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new SqliteDatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  initSchema(db);
  return db;
}

export function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vehicles (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      condition TEXT NOT NULL,
      brand TEXT NOT NULL,
      brand_ar TEXT NOT NULL,
      model TEXT NOT NULL,
      model_ar TEXT NOT NULL,
      year INTEGER NOT NULL,
      trim TEXT,
      price_egp INTEGER,
      official_price_min INTEGER,
      official_price_max INTEGER,
      market_price_egp INTEGER,
      market_price_min INTEGER,
      market_price_max INTEGER,
      body_type TEXT NOT NULL,
      mileage_km INTEGER,
      engine_capacity TEXT,
      transmission TEXT,
      fuel_type TEXT,
      exterior_color TEXT,
      exterior_color_hex TEXT,
      interior_color TEXT,
      warranty TEXT,
      condition_summary_ar TEXT,
      service_history_ar TEXT,
      availability TEXT NOT NULL DEFAULT 'available',
      featured INTEGER NOT NULL DEFAULT 0,
      best_seller_demo INTEGER NOT NULL DEFAULT 0,
      is_real_dealership_showcase INTEGER NOT NULL DEFAULT 0,
      data_disclaimer_ar TEXT,
      showroom_offer_note_ar TEXT,
      images_json TEXT NOT NULL,
      specs_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vehicle_variants (
      id TEXT PRIMARY KEY,
      vehicle_id TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      official_price_egp INTEGER,
      market_price_egp INTEGER,
      market_price_min INTEGER,
      market_price_max INTEGER,
      down_payment_egp INTEGER,
      lowest_installment_egp INTEGER,
      transmission TEXT,
      engine TEXT,
      highlights_json TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS vehicle_price_history (
      id TEXT PRIMARY KEY,
      vehicle_id TEXT NOT NULL,
      variant_name_ar TEXT NOT NULL,
      previous_price_egp INTEGER NOT NULL,
      new_price_egp INTEGER NOT NULL,
      change_amount_egp INTEGER NOT NULL,
      date_iso TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      reference_id TEXT NOT NULL UNIQUE,
      user_id TEXT,
      purpose TEXT NOT NULL,
      vehicle_id TEXT NOT NULL,
      vehicle_title TEXT NOT NULL,
      vehicle_price_display TEXT NOT NULL,
      variant_name TEXT,
      branch_id TEXT NOT NULL,
      branch_name_ar TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      preferred_time TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT,
      purchase_preference TEXT,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'pending_confirmation',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      reference_id TEXT NOT NULL UNIQUE,
      user_id TEXT,
      vehicle_id TEXT,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      message TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'contact_page',
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS favorites (
      user_id TEXT NOT NULL,
      vehicle_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, vehicle_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS installment_quotes (
      id TEXT PRIMARY KEY,
      reference_id TEXT NOT NULL UNIQUE,
      user_id TEXT,
      vehicle_id TEXT NOT NULL,
      vehicle_title TEXT NOT NULL,
      variant_id TEXT,
      variant_name TEXT,
      vehicle_price_egp INTEGER NOT NULL,
      down_payment_egp INTEGER NOT NULL,
      down_payment_percent INTEGER NOT NULL,
      months INTEGER NOT NULL,
      monthly_installment_egp INTEGER NOT NULL,
      program_id TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_vehicles_condition ON vehicles(condition);
    CREATE INDEX IF NOT EXISTS idx_vehicles_brand ON vehicles(brand);
    CREATE INDEX IF NOT EXISTS idx_variants_vehicle ON vehicle_variants(vehicle_id);
    CREATE INDEX IF NOT EXISTS idx_price_history_vehicle ON vehicle_price_history(vehicle_id);
    CREATE INDEX IF NOT EXISTS idx_appointments_user ON appointments(user_id);
    CREATE INDEX IF NOT EXISTS idx_appointments_phone ON appointments(customer_phone);
    CREATE INDEX IF NOT EXISTS idx_quotes_user ON installment_quotes(user_id);
  `);
}

export function insertVehicleRecord(db: DatabaseSync, vehicle: VehicleRecord): void {
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO vehicles (
      id, slug, condition, brand, brand_ar, model, model_ar, year, trim,
      price_egp, official_price_min, official_price_max,
      market_price_egp, market_price_min, market_price_max,
      body_type, mileage_km, engine_capacity, transmission, fuel_type,
      exterior_color, exterior_color_hex, interior_color, warranty,
      condition_summary_ar, service_history_ar, availability,
      featured, best_seller_demo, is_real_dealership_showcase,
      data_disclaimer_ar, showroom_offer_note_ar,
      images_json, specs_json, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?, ?,
      ?, ?, ?, ?
    )
  `).run(
    vehicle.id,
    vehicle.slug,
    vehicle.condition,
    vehicle.brand,
    vehicle.brandAr,
    vehicle.model,
    vehicle.modelAr,
    vehicle.year,
    vehicle.trim ?? null,
    vehicle.priceEGP ?? null,
    vehicle.officialPriceRangeEGP?.[0] ?? null,
    vehicle.officialPriceRangeEGP?.[1] ?? null,
    vehicle.marketPriceEGP ?? null,
    vehicle.marketPriceRangeEGP?.[0] ?? null,
    vehicle.marketPriceRangeEGP?.[1] ?? null,
    vehicle.bodyType,
    vehicle.mileageKm ?? null,
    vehicle.engineCapacity ?? null,
    vehicle.transmission ?? null,
    vehicle.fuelType ?? null,
    vehicle.exteriorColor ?? null,
    vehicle.exteriorColorHex ?? null,
    vehicle.interiorColor ?? null,
    vehicle.warranty ?? null,
    vehicle.conditionSummaryAr ?? null,
    vehicle.serviceHistoryAr ?? null,
    vehicle.availability,
    vehicle.featured ? 1 : 0,
    vehicle.bestSellerDemo ? 1 : 0,
    vehicle.isRealDealershipShowcase ? 1 : 0,
    vehicle.dataDisclaimerAr ?? null,
    vehicle.showroomOfferNoteAr ?? null,
    JSON.stringify(vehicle.images ?? []),
    JSON.stringify(vehicle.specs ?? []),
    now,
    now
  );

  const insertVariant = db.prepare(`
    INSERT INTO vehicle_variants (
      id, vehicle_id, name_ar, name_en, official_price_egp, market_price_egp,
      market_price_min, market_price_max, down_payment_egp, lowest_installment_egp,
      transmission, engine, highlights_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  (vehicle.variants ?? []).forEach((v, idx) => {
    insertVariant.run(
      v.id,
      vehicle.id,
      v.nameAr,
      v.nameEn,
      v.officialPriceEGP ?? null,
      v.marketPriceEGP ?? null,
      v.marketPriceRangeEGP?.[0] ?? null,
      v.marketPriceRangeEGP?.[1] ?? null,
      v.downPaymentEGP ?? null,
      v.lowestInstallmentEGP ?? null,
      v.transmission ?? null,
      v.engine ?? null,
      JSON.stringify(v.highlightsAr ?? []),
      idx
    );
  });

  const insertPriceHistory = db.prepare(`
    INSERT INTO vehicle_price_history (
      id, vehicle_id, variant_name_ar, previous_price_egp,
      new_price_egp, change_amount_egp, date_iso, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  (vehicle.priceHistory ?? []).forEach((ph) => {
    insertPriceHistory.run(
      ph.id,
      vehicle.id,
      ph.variantNameAr,
      ph.previousPriceEGP,
      ph.newPriceEGP,
      ph.changeAmountEGP,
      ph.dateIso,
      now
    );
  });
}

export function seedDatabase(db: DatabaseSync): { seededVehicles: number; seededAdmin: boolean } {
  let seededVehicles = 0;
  let seededAdmin = false;

  const vehicleCountRow = db.prepare('SELECT COUNT(*) as count FROM vehicles').get() as {
    count: number;
  };

  if (vehicleCountRow.count === 0) {
    db.exec('BEGIN');
    try {
      for (const vehicle of VEHICLES_CATALOG) {
        insertVehicleRecord(db, vehicle);
        seededVehicles++;
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  const adminRow = db.prepare('SELECT id FROM users WHERE email = ?').get(env.adminEmail);
  if (!adminRow) {
    const hash = bcrypt.hashSync(env.adminPassword, 10);
    db.prepare(`
      INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?, 'admin', ?)
    `).run(
      'usr_admin_luxurygb',
      'إدارة Luxury GB Auto',
      env.adminEmail,
      '01273872335',
      hash,
      new Date().toISOString()
    );
    seededAdmin = true;
  }

  return { seededVehicles, seededAdmin };
}

type RawRow = Record<string, unknown>;

export function loadAllVehicles(db: DatabaseSync): VehicleRecord[] {
  const vehicleRows = db
    .prepare('SELECT * FROM vehicles ORDER BY rowid ASC')
    .all() as RawRow[];
  const variantRows = db
    .prepare('SELECT * FROM vehicle_variants ORDER BY sort_order ASC')
    .all() as RawRow[];
  const historyRows = db
    .prepare('SELECT * FROM vehicle_price_history ORDER BY date_iso DESC, rowid ASC')
    .all() as RawRow[];

  const variantsByVehicle = new Map<string, VehicleVariant[]>();
  for (const row of variantRows) {
    const vehicleId = String(row.vehicle_id);
    const list = variantsByVehicle.get(vehicleId) ?? [];
    list.push({
      id: String(row.id),
      nameAr: String(row.name_ar),
      nameEn: String(row.name_en),
      officialPriceEGP: row.official_price_egp === null ? null : Number(row.official_price_egp),
      marketPriceEGP: row.market_price_egp === null ? null : Number(row.market_price_egp),
      marketPriceRangeEGP:
        row.market_price_min !== null && row.market_price_max !== null
          ? [Number(row.market_price_min), Number(row.market_price_max)]
          : null,
      downPaymentEGP: row.down_payment_egp === null ? null : Number(row.down_payment_egp),
      lowestInstallmentEGP:
        row.lowest_installment_egp === null ? null : Number(row.lowest_installment_egp),
      transmission: row.transmission ? String(row.transmission) : undefined,
      engine: row.engine ? String(row.engine) : undefined,
      highlightsAr: row.highlights_json ? JSON.parse(String(row.highlights_json)) : [],
    });
    variantsByVehicle.set(vehicleId, list);
  }

  const historyByVehicle = new Map<string, VehiclePriceChangeRecord[]>();
  for (const row of historyRows) {
    const vehicleId = String(row.vehicle_id);
    const list = historyByVehicle.get(vehicleId) ?? [];
    list.push({
      id: String(row.id),
      variantNameAr: String(row.variant_name_ar),
      previousPriceEGP: Number(row.previous_price_egp),
      newPriceEGP: Number(row.new_price_egp),
      changeAmountEGP: Number(row.change_amount_egp),
      dateIso: String(row.date_iso),
    });
    historyByVehicle.set(vehicleId, list);
  }

  return vehicleRows.map((row) => {
    const id = String(row.id);
    return {
      id,
      slug: String(row.slug),
      condition: String(row.condition) as VehicleRecord['condition'],
      brand: String(row.brand),
      brandAr: String(row.brand_ar),
      model: String(row.model),
      modelAr: String(row.model_ar),
      year: Number(row.year),
      trim: row.trim ? String(row.trim) : undefined,
      priceEGP: row.price_egp === null ? null : Number(row.price_egp),
      officialPriceRangeEGP:
        row.official_price_min !== null && row.official_price_max !== null
          ? [Number(row.official_price_min), Number(row.official_price_max)]
          : null,
      marketPriceEGP: row.market_price_egp === null ? null : Number(row.market_price_egp),
      marketPriceRangeEGP:
        row.market_price_min !== null && row.market_price_max !== null
          ? [Number(row.market_price_min), Number(row.market_price_max)]
          : null,
      bodyType: String(row.body_type) as VehicleRecord['bodyType'],
      mileageKm: row.mileage_km === null ? null : Number(row.mileage_km),
      engineCapacity: row.engine_capacity ? String(row.engine_capacity) : undefined,
      transmission: row.transmission ? String(row.transmission) : undefined,
      fuelType: row.fuel_type ? String(row.fuel_type) : undefined,
      exteriorColor: row.exterior_color ? String(row.exterior_color) : undefined,
      exteriorColorHex: row.exterior_color_hex ? String(row.exterior_color_hex) : undefined,
      interiorColor: row.interior_color ? String(row.interior_color) : undefined,
      warranty: row.warranty ? String(row.warranty) : undefined,
      conditionSummaryAr: row.condition_summary_ar ? String(row.condition_summary_ar) : undefined,
      serviceHistoryAr: row.service_history_ar ? String(row.service_history_ar) : undefined,
      availability: String(row.availability) as VehicleRecord['availability'],
      featured: Boolean(row.featured),
      bestSellerDemo: Boolean(row.best_seller_demo),
      isRealDealershipShowcase: Boolean(row.is_real_dealership_showcase),
      dataDisclaimerAr: row.data_disclaimer_ar ? String(row.data_disclaimer_ar) : undefined,
      showroomOfferNoteAr: row.showroom_offer_note_ar
        ? String(row.showroom_offer_note_ar)
        : undefined,
      images: JSON.parse(String(row.images_json)),
      specs: JSON.parse(String(row.specs_json)),
      variants: variantsByVehicle.get(id) ?? [],
      priceHistory: historyByVehicle.get(id) ?? [],
    };
  });
}

export function loadVehicleByIdOrSlug(
  db: DatabaseSync,
  idOrSlug: string
): VehicleRecord | undefined {
  return loadAllVehicles(db).find((v) => v.id === idOrSlug || v.slug === idOrSlug);
}
