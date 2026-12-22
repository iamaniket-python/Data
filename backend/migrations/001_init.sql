-- Up Migration
CREATE TYPE user_role AS ENUM ('ADMIN');
CREATE TYPE project_category AS ENUM ('FULL_STACK', 'BACKEND', 'FRONTEND', 'AI');

CREATE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role user_role NOT NULL DEFAULT 'ADMIN'
);

CREATE TABLE refresh_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  admin_id uuid NOT NULL REFERENCES admins(id) ON DELETE CASCADE
);

CREATE TABLE profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  title text NOT NULL,
  summary text NOT NULL,
  about text NOT NULL DEFAULT '',
  career_journey text NOT NULL DEFAULT '',
  interests text[] NOT NULL DEFAULT '{}',
  achievements text[] NOT NULL DEFAULT '{}',
  public_email text,
  github_username text,
  avatar_url text,
  avatar_public_id text,
  resume_url text,
  resume_public_id text,
  admin_id uuid NOT NULL UNIQUE REFERENCES admins(id) ON DELETE CASCADE
);

CREATE TABLE social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  platform text NOT NULL,
  url text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE (profile_id, platform)
);

CREATE TABLE skill_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL UNIQUE,
  icon text,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  icon text,
  level int CHECK (level BETWEEN 0 AND 100),
  sort_order int NOT NULL DEFAULT 0,
  category_id uuid NOT NULL REFERENCES skill_categories(id) ON DELETE RESTRICT,
  UNIQUE (category_id, name)
);

CREATE TABLE projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL,
  features text[] NOT NULL DEFAULT '{}',
  categories project_category[] NOT NULL DEFAULT '{}',
  thumbnail_url text,
  thumbnail_public_id text,
  repo_url text,
  live_url text,
  published boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE project_technologies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  UNIQUE (project_id, name)
);

CREATE TABLE experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  company text NOT NULL,
  role text NOT NULL,
  start_date date NOT NULL,
  end_date date,
  responsibilities text[] NOT NULL DEFAULT '{}',
  achievements text[] NOT NULL DEFAULT '{}'
);

CREATE TABLE experience_technologies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  experience_id uuid NOT NULL REFERENCES experiences(id) ON DELETE CASCADE,
  UNIQUE (experience_id, name)
);

CREATE TABLE educations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  degree text NOT NULL,
  institution text NOT NULL,
  start_year int,
  end_year int,
  details text
);

CREATE TABLE contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  name varchar(100) NOT NULL,
  email varchar(254) NOT NULL,
  subject varchar(200) NOT NULL,
  message varchar(5000) NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  ip_hash text
);

CREATE INDEX ON refresh_tokens (admin_id);
CREATE INDEX ON refresh_tokens (expires_at);
CREATE INDEX ON projects (published, sort_order);
CREATE INDEX ON projects USING gin (categories);
CREATE INDEX ON project_technologies (name);
CREATE INDEX ON experiences (start_date);
CREATE INDEX ON educations (end_year);
CREATE INDEX ON contact_messages (is_read, created_at);

-- Keep updated_at current on every table
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'admins', 'refresh_tokens', 'profiles', 'social_links',
    'skill_categories', 'skills', 'projects', 'project_technologies',
    'experiences', 'experience_technologies', 'educations', 'contact_messages'
  ]
  LOOP
    EXECUTE format('CREATE TRIGGER %I_updated_at BEFORE UPDATE ON %I
      FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t, t);
  END LOOP;
END;
$$;

-- Down Migration
DROP TABLE contact_messages, educations, experience_technologies, experiences,
  project_technologies, projects, skills, skill_categories, social_links,
  profiles, refresh_tokens, admins;
DROP FUNCTION set_updated_at();
DROP TYPE project_category;
DROP TYPE user_role;