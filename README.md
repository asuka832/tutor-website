# 梅杰 · Major — 个人博客与高中数理化辅导

华中科技大学 24 级生物信息学基地班梅杰（Major）的个人博客与教学站点。

## 页面结构

- `/`：个人博客首页（近况、折腾与入口、文章索引与明日香状态表情演示）
- `/posts/`：按年份分组的文章归档，支持分类筛选与关键词搜索
- `/posts/$slug`：文章详情页，含阅读进度条、关联家教入口与上下篇跳转
- `/tutoring`：高中数学、物理、化学辅导独立入口（一对一与小班，线上或武汉 / 贵州福泉面授）

## 内容维护

- 博客近况、入口卡片、明日香状态配置与文章数据位于 [`src/lib/blog-content.ts`](src/lib/blog-content.ts) 与 [`src/lib/asuka-moods.ts`](src/lib/asuka-moods.ts)
- 家教页面文案与数据结构集中在 [`src/lib/content.ts`](src/lib/content.ts)
- 公开占位讲义位于 `public/resources/`
