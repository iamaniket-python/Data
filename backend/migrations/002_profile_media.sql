-- Up Migration
ALTER TABLE profiles
  ADD COLUMN banner_url text,
  ADD COLUMN banner_public_id text,
  ADD COLUMN video_url text,
  ADD COLUMN video_public_id text;

-- Down Migration
ALTER TABLE profiles
  DROP COLUMN banner_url,
  DROP COLUMN banner_public_id,
  DROP COLUMN video_url,
  DROP COLUMN video_public_id;