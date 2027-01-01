# Major — 个人博客与高中数理化辅导

华中科技大学 24 级生物信息学基地班 Major 的个人博客与教学站点。

## 页面结构

- `/`：个人博客首页（近况、折腾与入口、文章索引与明日香状态表情演示）
- `/posts/`：按年份分组的文章归档，支持分类筛选与关键词搜索
- `/posts/$slug`：文章详情页，含阅读进度条、关联家教入口与上下篇跳转
- `/write`：站长登录后可以发布新文章，或在「全部文章」中查看、编辑和删除文章
- `/tutoring`：高中数学、物理、化学辅导独立入口（一对一与小班，线上或武汉 / 贵州福泉面授）

## 内容维护

- 博客文章统一保存在 Cloudflare D1 的 `blog_posts` 表。日常维护只需使用 `/write`，改标题不改变链接。删除后不会随重启或部署恢复。
- 正文支持 Markdown 段落、标题、列表、引用和代码块。用 `> [!NOTE] 标题` 和下一行的 `> 正文` 添加提示框。摘要和文末家教入口可在编辑页修改。
- 站点身份与文章类型位于 [`src/lib/blog-content.ts`](src/lib/blog-content.ts)。
- 家教页面文案与数据结构集中在 [`src/lib/content.ts`](src/lib/content.ts)
- 公开讲义位于 `public/resources/`

## 博客开发与发布

- `npm run dev` 使用 Wrangler 本地 D1，首次启动建空表。生产数据不会自动复制到本地。
- `npm run test:blog` 使用独立的临时 D1 测试编辑、排序与删除。
- Pages 使用 [`wrangler.json`](wrangler.json) 中的 `DB` 绑定，站长口令由 Pages 密钥 `TUTORING_ADMIN_PASSWORD` 提供。仅在有新表结构变更时执行 `npx wrangler d1 migrations apply DB --remote --config wrangler.json`，迁移目录为 `d1/migrations`，不包含文章数据。
- 设置 `NITRO_PRESET=cloudflare-pages` 后执行 `npm run build`，用 `npx wrangler pages deploy dist --project-name major-tutor --branch main` 发布。
