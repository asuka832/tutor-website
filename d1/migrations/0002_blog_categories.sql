-- Manage blog categories dynamically instead of hardcoding fixed options.
CREATE TABLE IF NOT EXISTS blog_categories (
  name TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT OR IGNORE INTO blog_categories (name, sort_order) VALUES
  ('生活随笔', 1),
  ('讲题笔记', 2),
  ('生信与代码', 3);

INSERT OR IGNORE INTO blog_categories (name, sort_order)
SELECT DISTINCT trim(category), 100
FROM blog_posts
WHERE trim(category) != '';
