CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS categories (
  id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(100) NOT NULL UNIQUE,
  slug       VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id              UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(255)   NOT NULL,
  description     TEXT,
  -- numeric(10,2) stores exact decimal values; float arithmetic loses precision on large amounts
  price           NUMERIC(10, 2) NOT NULL,
  category_id     UUID           REFERENCES categories(id) ON DELETE SET NULL,
  inventory_count INTEGER        NOT NULL DEFAULT 0,
  is_active       BOOLEAN        NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ    NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ    NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category_id  ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active     ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_created_at    ON products(created_at);
