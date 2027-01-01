-- Adopt the existing Pages database or initialize an empty local D1 database.
CREATE TABLE IF NOT EXISTS blog_posts (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '生活随笔',
  tags_json TEXT NOT NULL DEFAULT '[]',
  summary TEXT NOT NULL DEFAULT '',
  markdown TEXT NOT NULL,
  reading_time TEXT NOT NULL DEFAULT '2 分钟',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

ALTER TABLE blog_posts ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;
ALTER TABLE blog_posts ADD COLUMN related_tutoring_json TEXT;
CREATE INDEX blog_posts_order ON blog_posts(date DESC, created_at DESC, slug);
