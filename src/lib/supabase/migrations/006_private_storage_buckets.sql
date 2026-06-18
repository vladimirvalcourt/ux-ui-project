-- Migration 006: Make storage buckets private
--
-- The `images` and `exports` buckets were created with public = true.
-- This means any person with the object path can fetch the file without
-- authentication.  Switch both buckets to private and use signed URLs
-- (created server-side) for all access.

UPDATE storage.buckets
SET public = false
WHERE id IN ('images', 'exports');
