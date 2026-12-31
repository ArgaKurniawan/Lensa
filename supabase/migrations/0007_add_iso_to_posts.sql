-- =========================================================
-- Lensa — Tambahan Kolom ISO pada Tabel Posts
-- =========================================================

alter table public.posts
  add column if not exists iso text;
