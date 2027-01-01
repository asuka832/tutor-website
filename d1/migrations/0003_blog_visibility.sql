-- Add visibility support ('public' | 'private') for private blog posts.
ALTER TABLE blog_posts ADD COLUMN visibility TEXT NOT NULL DEFAULT 'public';
CREATE INDEX IF NOT EXISTS blog_posts_visibility_order
  ON blog_posts(visibility, date DESC, created_at DESC, slug);
