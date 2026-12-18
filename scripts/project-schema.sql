CREATE TABLE IF NOT EXISTS portfolio_projects (
  slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sort_order integer NOT NULL,
  status text NOT NULL CHECK (status IN ('published', 'in-progress')),
  live_url text,
  content jsonb NOT NULL CHECK (content ? 'en' AND content ? 'ar'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS portfolio_project_images (
  id text PRIMARY KEY CHECK (id ~ '^[a-f0-9]{64}$'),
  project_slug text NOT NULL REFERENCES portfolio_projects(slug),
  object_key text UNIQUE NOT NULL,
  sort_order integer NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('image/png','image/jpeg','image/webp')),
  byte_size integer NOT NULL CHECK (byte_size > 0),
  width integer NOT NULL CHECK (width > 0), height integer NOT NULL CHECK (height > 0),
  labels jsonb NOT NULL,
  illustrative boolean NOT NULL DEFAULT false,
  UNIQUE(project_slug, sort_order)
);
