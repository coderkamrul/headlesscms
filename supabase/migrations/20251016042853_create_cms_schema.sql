/*
  # Headless CMS Database Schema

  ## Overview
  This migration creates the complete database structure for a dynamic headless CMS system.

  ## New Tables

  ### 1. users
  Stores user accounts with role-based access control
  - `id` (uuid, primary key) - User identifier
  - `email` (text, unique) - User email address
  - `password_hash` (text) - Encrypted password
  - `name` (text) - User display name
  - `role` (text) - User role: 'admin', 'editor', or 'viewer'
  - `avatar_url` (text, nullable) - Profile picture URL
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. collections
  Defines dynamic content type schemas
  - `id` (uuid, primary key) - Collection identifier
  - `name` (text, unique) - Collection name (e.g., 'Products', 'Posts')
  - `slug` (text, unique) - URL-friendly identifier
  - `description` (text, nullable) - Collection description
  - `icon` (text) - Icon name for UI display
  - `fields` (jsonb) - Array of field definitions with types and validation rules
  - `created_by` (uuid) - User who created the collection
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. content
  Stores all dynamic content entries
  - `id` (uuid, primary key) - Content entry identifier
  - `collection_id` (uuid) - Reference to parent collection
  - `data` (jsonb) - Actual content data matching collection schema
  - `status` (text) - Publication status: 'draft', 'published', 'archived'
  - `published_at` (timestamptz, nullable) - Publication timestamp
  - `created_by` (uuid) - User who created the content
  - `updated_by` (uuid) - User who last updated the content
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. media
  Manages uploaded media assets via Cloudinary
  - `id` (uuid, primary key) - Media identifier
  - `public_id` (text) - Cloudinary public ID
  - `url` (text) - Full asset URL
  - `secure_url` (text) - HTTPS asset URL
  - `resource_type` (text) - Asset type: 'image', 'video', 'raw'
  - `format` (text) - File format (jpg, png, mp4, etc.)
  - `width` (integer, nullable) - Asset width in pixels
  - `height` (integer, nullable) - Asset height in pixels
  - `size` (bigint) - File size in bytes
  - `folder` (text, nullable) - Organization folder
  - `tags` (text[], nullable) - Searchable tags
  - `uploaded_by` (uuid) - User who uploaded the asset
  - `created_at` (timestamptz) - Upload timestamp

  ### 5. settings
  Stores global system configuration
  - `id` (uuid, primary key) - Settings identifier
  - `key` (text, unique) - Setting key (e.g., 'cloudinary', 'site')
  - `value` (jsonb) - Setting value (encrypted for sensitive data)
  - `category` (text) - Setting category: 'integration', 'site', 'theme'
  - `is_encrypted` (boolean) - Whether value contains encrypted data
  - `updated_by` (uuid) - User who last updated the setting
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Admin role has full access to all operations
  - Editor role can create/edit content but not modify collections or settings
  - Viewer role has read-only access
  - Public access is completely restricted
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer')),
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create collections table
CREATE TABLE IF NOT EXISTS collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  icon text DEFAULT 'database',
  fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create content table
CREATE TABLE IF NOT EXISTS content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create media table
CREATE TABLE IF NOT EXISTS media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  public_id text NOT NULL,
  url text NOT NULL,
  secure_url text NOT NULL,
  resource_type text NOT NULL DEFAULT 'image' CHECK (resource_type IN ('image', 'video', 'raw')),
  format text NOT NULL,
  width integer,
  height integer,
  size bigint NOT NULL,
  folder text,
  tags text[],
  uploaded_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  category text NOT NULL DEFAULT 'site' CHECK (category IN ('integration', 'site', 'theme')),
  is_encrypted boolean DEFAULT false,
  updated_by uuid REFERENCES users(id) ON DELETE SET NULL,
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_collections_slug ON collections(slug);
CREATE INDEX IF NOT EXISTS idx_content_collection_id ON content(collection_id);
CREATE INDEX IF NOT EXISTS idx_content_status ON content(status);
CREATE INDEX IF NOT EXISTS idx_content_created_at ON content(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_resource_type ON media(resource_type);
CREATE INDEX IF NOT EXISTS idx_media_uploaded_by ON media(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_settings_category ON settings(category);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE content ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Admins can manage all users"
  ON users FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() AND u.role = 'admin'
    )
  );

CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = (SELECT role FROM users WHERE id = auth.uid()));

-- RLS Policies for collections table
CREATE POLICY "Admins can manage collections"
  ON collections FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

CREATE POLICY "Editors and viewers can view collections"
  ON collections FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role IN ('admin', 'editor', 'viewer')
    )
  );

-- RLS Policies for content table
CREATE POLICY "Admins and editors can manage content"
  ON content FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role IN ('admin', 'editor')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role IN ('admin', 'editor')
    )
  );

CREATE POLICY "Viewers can view published content"
  ON content FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role = 'viewer'
    ) AND status = 'published'
  );

-- RLS Policies for media table
CREATE POLICY "Authenticated users can view media"
  ON media FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid()
    )
  );

CREATE POLICY "Admins and editors can upload media"
  ON media FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role IN ('admin', 'editor')
    )
  );

CREATE POLICY "Admins can delete media"
  ON media FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

CREATE POLICY "Editors can delete their own media"
  ON media FOR DELETE
  TO authenticated
  USING (
    uploaded_by = auth.uid() AND
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role = 'editor'
    )
  );

-- RLS Policies for settings table
CREATE POLICY "Admins can manage settings"
  ON settings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

CREATE POLICY "Editors and viewers can view settings"
  ON settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() AND users.role IN ('admin', 'editor', 'viewer')
    )
  );

-- Insert default settings
INSERT INTO settings (key, value, category, is_encrypted) VALUES
  ('cloudinary', '{"cloud_name":"","api_key":"","api_secret":""}'::jsonb, 'integration', true),
  ('site', '{"title":"Headless CMS","logo":"","frontend_url":"","meta_description":"A powerful dynamic headless CMS"}'::jsonb, 'site', false),
  ('theme', '{"mode":"light","primary_color":"blue"}'::jsonb, 'theme', false)
ON CONFLICT (key) DO NOTHING;
