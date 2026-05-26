import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'luxury.db');

// Ensure data directory exists
import fs from 'fs';
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    icon TEXT,
    image_url TEXT,
    display_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    short_description TEXT,
    full_description TEXT,
    image_url TEXT,
    gallery TEXT, -- JSON array of image URLs
    price_from REAL,
    price_to REAL,
    price_unit TEXT DEFAULT 'USD',
    pricing_type TEXT DEFAULT 'range', -- fixed, range, quote
    features TEXT, -- JSON array of features
    is_featured INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    display_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS suppliers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    company TEXT,
    specialization TEXT,
    rating REAL DEFAULT 5.0,
    total_jobs INTEGER DEFAULT 0,
    commission_rate REAL DEFAULT 20.0,
    notes TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS supplier_services (
    id TEXT PRIMARY KEY,
    supplier_id TEXT NOT NULL,
    service_id TEXT NOT NULL,
    supplier_price REAL,
    notes TEXT,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (service_id) REFERENCES services(id)
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    client_phone TEXT,
    service_id TEXT,
    category_id TEXT,
    message TEXT,
    budget TEXT,
    urgency TEXT DEFAULT 'normal', -- low, normal, high, urgent
    status TEXT DEFAULT 'new', -- new, contacted, quoted, accepted, rejected, completed
    quoted_price REAL,
    supplier_id TEXT,
    supplier_cost REAL,
    profit REAL,
    admin_notes TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (service_id) REFERENCES services(id),
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id TEXT PRIMARY KEY,
    client_name TEXT NOT NULL,
    client_title TEXT,
    content TEXT NOT NULL,
    rating INTEGER DEFAULT 5,
    image_url TEXT,
    is_featured INTEGER DEFAULT 1,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT,
    role TEXT DEFAULT 'admin',
    is_active INTEGER DEFAULT 1,
    last_login TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS activity_log (
    id TEXT PRIMARY KEY,
    admin_id TEXT,
    admin_name TEXT,
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    entity_name TEXT,
    details TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS media (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    url TEXT NOT NULL,
    mime_type TEXT,
    size INTEGER,
    alt_text TEXT,
    folder TEXT DEFAULT 'general',
    uploaded_by TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

// Seed default data if empty - use a flag table to avoid duplicate seeding
db.exec(`CREATE TABLE IF NOT EXISTS _seed_done (id INTEGER PRIMARY KEY)`);
const seedDone = db.prepare('SELECT COUNT(*) as count FROM _seed_done').get() as { count: number };

if (seedDone.count === 0) {
  db.prepare('INSERT INTO _seed_done (id) VALUES (1)').run();
  const { v4: uuidv4 } = require('uuid');
  const categories = [
    { name: 'Luxury Shopping', slug: 'luxury-shopping', description: 'Curated access to the world\'s finest fashion houses, jewelers, and artisans. Personal shopping with white-glove service.', icon: 'ShoppingBag', display_order: 1 },
    { name: 'Concierge Services', slug: 'concierge-services', description: 'Your personal gateway to impossible reservations, exclusive events, and bespoke lifestyle management.', icon: 'Crown', display_order: 2 },
    { name: 'Luxury Travel', slug: 'luxury-travel', description: 'Private jets, superyachts, palatial villas, and journeys crafted for the most discerning travelers.', icon: 'Plane', display_order: 3 },
    { name: 'Elite Marketing', slug: 'elite-marketing', description: 'Premium brand strategy, high-end digital campaigns, and influencer partnerships for luxury brands.', icon: 'Megaphone', display_order: 4 },
    { name: 'Premium Content', slug: 'premium-content', description: 'Exclusive masterclasses, investment insights, and curated knowledge for high-net-worth individuals.', icon: 'BookOpen', display_order: 5 },
    { name: 'AI Personalization', slug: 'ai-personalization', description: 'Bespoke AI-powered styling, interior design, wellness, and lifestyle optimization services.', icon: 'Sparkles', display_order: 6 },
    { name: 'Lifestyle Management', slug: 'lifestyle-management', description: 'Complete lifestyle orchestration — from property management to family office services.', icon: 'Home', display_order: 7 },
  ];

  const insertCategory = db.prepare(
    'INSERT INTO categories (id, name, slug, description, icon, display_order) VALUES (?, ?, ?, ?, ?, ?)'
  );

  for (const cat of categories) {
    insertCategory.run(uuidv4(), cat.name, cat.slug, cat.description, cat.icon, cat.display_order);
  }

  // Seed some services
  const allCategories = db.prepare('SELECT * FROM categories').all() as any[];
  const insertService = db.prepare(
    'INSERT INTO services (id, category_id, name, slug, short_description, price_from, price_to, pricing_type, features, is_featured, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );

  const services = [
    { cat: 'luxury-shopping', name: 'Personal Styling', slug: 'personal-styling', desc: 'A dedicated stylist curates your wardrobe from the world\'s top fashion houses.', from: 5000, to: 50000, type: 'range', features: JSON.stringify(['Dedicated personal stylist', 'Access to pre-release collections', 'Private showroom appointments', 'Worldwide delivery']), featured: 1, order: 1 },
    { cat: 'luxury-shopping', name: 'Fine Jewelry Sourcing', slug: 'fine-jewelry-sourcing', desc: 'Rare gems and bespoke pieces from master jewelers worldwide.', from: 10000, to: 500000, type: 'range', features: JSON.stringify(['GIA-certified stones', 'Custom design consultation', 'Master craftsman creation', 'Insurance & authentication']), featured: 1, order: 2 },
    { cat: 'concierge-services', name: 'Restaurant Reservations', slug: 'restaurant-reservations', desc: 'Tables at the world\'s most exclusive Michelin-starred restaurants, even when fully booked.', from: 500, to: 5000, type: 'range', features: JSON.stringify(['Same-day reservations', '3-star Michelin access', 'Private dining arrangements', 'Chef\'s table experiences']), featured: 1, order: 1 },
    { cat: 'concierge-services', name: 'Event Access', slug: 'event-access', desc: 'VIP access to sold-out galas, fashion weeks, film festivals, and exclusive gatherings.', from: 2000, to: 100000, type: 'range', features: JSON.stringify(['Front-row seats', 'Backstage passes', 'Private meet & greets', 'After-party access']), featured: 0, order: 2 },
    { cat: 'luxury-travel', name: 'Private Jet Charter', slug: 'private-jet-charter', desc: 'Fly anywhere in the world on your schedule with our fleet of ultra-long-range jets.', from: 15000, to: 250000, type: 'range', features: JSON.stringify(['24/7 availability', 'Custom catering', 'Ground transportation', 'International clearance']), featured: 1, order: 1 },
    { cat: 'luxury-travel', name: 'Yacht Charter', slug: 'yacht-charter', desc: 'Superyachts with full crew for Mediterranean, Caribbean, and exotic destinations.', from: 50000, to: 1000000, type: 'range', features: JSON.stringify(['Full crew included', 'Custom itineraries', 'Water toys & tenders', 'Gourmet chef onboard']), featured: 1, order: 2 },
    { cat: 'elite-marketing', name: 'Brand Strategy', slug: 'brand-strategy', desc: 'Premium brand positioning for luxury houses and high-end startups.', from: 25000, to: 150000, type: 'range', features: JSON.stringify(['Market analysis', 'Brand identity design', 'Positioning strategy', 'Launch campaign']), featured: 0, order: 1 },
    { cat: 'premium-content', name: 'Executive Masterclass', slug: 'executive-masterclass', desc: 'One-on-one sessions with industry titans and thought leaders.', from: 10000, to: 75000, type: 'range', features: JSON.stringify(['Private sessions', 'Custom curriculum', 'Lifetime access', 'Networking introductions']), featured: 1, order: 1 },
    { cat: 'ai-personalization', name: 'AI Personal Stylist', slug: 'ai-personal-stylist', desc: 'AI-powered wardrobe curation tailored to your style DNA and lifestyle.', from: 2000, to: 15000, type: 'range', features: JSON.stringify(['Style DNA analysis', 'Season-by-season updates', 'Brand matching', 'Occasion planning']), featured: 1, order: 1 },
    { cat: 'lifestyle-management', name: 'Property Management', slug: 'property-management', desc: 'Full-service management for luxury residences worldwide.', from: 5000, to: 50000, type: 'range', features: JSON.stringify(['24/7 maintenance', 'Staff management', 'Renovation oversight', 'Security coordination']), featured: 0, order: 1 },
  ];

  for (const svc of services) {
    const cat = allCategories.find((c: any) => c.slug === svc.cat);
    if (cat) {
      insertService.run(uuidv4(), cat.id, svc.name, svc.slug, svc.desc, svc.from, svc.to, svc.type, svc.features, svc.featured, svc.order);
    }
  }

  // Seed testimonials
  const insertTestimonial = db.prepare(
    'INSERT INTO testimonials (id, client_name, client_title, content, rating) VALUES (?, ?, ?, ?, ?)'
  );
  insertTestimonial.run(uuidv4(), 'Alexander R.', 'CEO, Private Equity', 'Exceptional service. They secured a table at Noma with 24 hours notice and arranged private jet transfers seamlessly.', 5);
  insertTestimonial.run(uuidv4(), 'Victoria S.', 'Art Collector', 'The personal styling service transformed my wardrobe. Access to pieces before they hit the market is priceless.', 5);
  insertTestimonial.run(uuidv4(), 'James W.', 'Tech Founder', 'Their AI personalization service understood my preferences better than any human stylist I\'ve worked with.', 5);

  // Seed admin user (password: admin123)
  const bcrypt = require('bcryptjs');
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO admin_users (id, username, password_hash, name) VALUES (?, ?, ?, ?)').run(
    uuidv4(), 'admin', hash, 'Administrator'
  );

  // Seed site settings
  const insertSetting = db.prepare('INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)');
  insertSetting.run('site_name', 'LUXE ELITE');
  insertSetting.run('tagline', 'Where Extraordinary Becomes Everyday');
  insertSetting.run('hero_title', 'The Art of Extraordinary Living');
  insertSetting.run('hero_subtitle', 'Access the world\'s most exclusive services, curated for those who demand nothing less than perfection.');
  insertSetting.run('contact_email', 'concierge@luxeelite.com');
  insertSetting.run('contact_phone', '+1 (888) 999-LUXE');
  insertSetting.run('whatsapp', '+18889990000');
}

export default db;
