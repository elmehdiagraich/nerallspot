-- NerallSPOT Database Schema (SQLite-compatible)
-- Note: For PostgreSQL, adjust types/defaults/conflict clauses as noted in inline comments.

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  -- PostgreSQL: TEXT PRIMARY KEY (or UUID PRIMARY KEY DEFAULT gen_random_uuid())
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  -- PostgreSQL: TEXT CHECK (...) or a custom ENUM type
  category TEXT NOT NULL CHECK (category IN ('tees', 'wall-art')),
  description TEXT NOT NULL,
  -- Stored as whole Moroccan Dirhams (MAD); PostgreSQL: INTEGER
  price_mad INTEGER NOT NULL CHECK (price_mad >= 0),
  stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  -- PostgreSQL: TIMESTAMPTZ NOT NULL DEFAULT NOW()
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_products_price_mad ON products (price_mad);

-- ---------------------------------------------------------------------------
-- Orders (Morocco order requests & Cash on Delivery confirmation)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  -- PostgreSQL: TEXT PRIMARY KEY (or UUID PRIMARY KEY DEFAULT gen_random_uuid())
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  city TEXT NOT NULL,
  contact TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  -- JSON-serialized array of line items; PostgreSQL: JSONB NOT NULL
  items_json TEXT NOT NULL,
  -- Whole Moroccan Dirhams (MAD); PostgreSQL: INTEGER
  total_mad INTEGER NOT NULL CHECK (total_mad >= 0),
  -- PostgreSQL: TEXT CHECK (...) or a custom ENUM type
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  -- PostgreSQL: TIMESTAMPTZ NOT NULL DEFAULT NOW()
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at);

-- ---------------------------------------------------------------------------
-- Seed Data (Idempotent)
-- PostgreSQL equivalent: INSERT INTO products (...) VALUES (...) ON CONFLICT (slug) DO NOTHING;
-- ---------------------------------------------------------------------------
INSERT OR IGNORE INTO products (
  id,
  slug,
  title,
  category,
  description,
  price_mad,
  stock_qty
) VALUES
  (
    'ns-wounded-bloom-tee',
    'wounded-bloom-8oz-heavyweight-boxy-tee',
    'Wounded Bloom 8 oz Heavyweight Boxy Tee',
    'tees',
    '270 gsm 100% combed cotton boxy tee with botanical linework screen-printed in El Jadida for everyday structure.',
    340,
    25
  ),
  (
    'ns-love-through-thorns-print',
    'love-through-thorns-wall-art',
    'Love Through Thorns Wall Art',
    'wall-art',
    'A2 (42 x 59.4 cm) archival fine-art print on 300 gsm warm bone matte rag paper balancing tension and tenderness.',
    420,
    40
  ),
  (
    'ns-obsidian-horizon-tee',
    'obsidian-horizon-boxy-tee',
    'Obsidian Horizon Boxy Tee',
    'tees',
    '270 gsm pitch-black heavyweight tee with dropped shoulders, reinforced ribbed collar, and oxidized-rust horizon back graphic.',
    320,
    30
  ),
  (
    'ns-ash-and-earth-print',
    'ash-and-earth-diptych-print',
    'Ash & Earth Diptych Print',
    'wall-art',
    'Set of two A3 (29.7 x 42 cm) minimalist pigment-ink plates inspired by Atlantic stone walls and dusk light over coastal Morocco.',
    560,
    20
  );