-- NerallSPOT Database Schema (SQLite-compatible)

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('tees', 'wall-art')),
  description TEXT NOT NULL,
  price_mad INTEGER NOT NULL CHECK (price_mad >= 0),
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  image_url TEXT NOT NULL DEFAULT '',
  image_back_url TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_products_price_mad ON products (price_mad);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  city TEXT NOT NULL,
  contact TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  items_json TEXT NOT NULL,
  total_mad INTEGER NOT NULL CHECK (total_mad >= 0),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at);

INSERT OR IGNORE INTO products (
  id,
  slug,
  title,
  category,
  description,
  price_mad,
  stock_qty,
  image_url,
  image_back_url
) VALUES
  (
    'ns-wounded-bloom-tee',
    'wounded-bloom-8oz-heavyweight-boxy-tee',
    'Wounded Bloom 8 oz Heavyweight Boxy Tee',
    'tees',
    '270 gsm 100% combed cotton boxy tee.',
    340,
    25,
    './front1.png',
    './back1.png'
  ),
  (
    'ns-love-through-thorns-print',
    'love-through-thorns-wall-art',
    'Love Through Thorns Wall Art',
    'wall-art',
    'A2 archival fine-art print on 300 gsm warm bone matte rag paper.',
    420,
    40,
    '',
    ''
  ),
  (
    'ns-obsidian-horizon-tee',
    'obsidian-horizon-boxy-tee',
    'Obsidian Horizon Boxy Tee',
    'tees',
    '270 gsm pitch-black heavyweight tee with dropped shoulders.',
    320,
    30,
    '',
    ''
  ),
  (
    'ns-ash-and-earth-print',
    'ash-and-earth-diptych-print',
    'Ash & Earth Diptych Print',
    'wall-art',
    'Set of two A3 minimalist pigment-ink plates.',
    560,
    20,
    '',
    ''
  ),
  (
    'ns-your-product-id',
    'your-product-slug',
    'Your Product Title',
    'tees',
    'Short description of fabric, fit, or print.',
    350,
    20,
    './front2.png',
    './back2.png'
  );