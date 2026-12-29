import { createFileRoute } from "@tanstack/react-router";
import { BlogHome } from "@/components/blog/blog-home";
import { BlogShell } from "@/components/blog/blog-layout";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "梅杰 · Major — 个人博客与数理化辅导" },
      {
        name: "description",
        content:
          "华中科技大学 24 级生物信息学基地班梅杰（Major）的个人博客：讲题笔记、生信与代码、随笔与明日香状态表情，附高中数理化辅导独立入口。",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <BlogShell>
      <BlogHome />
    </BlogShell>
  );
}
