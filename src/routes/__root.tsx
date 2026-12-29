import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { AsukaCursorControl } from "@/components/site/asuka-cursor-control";
import appCss from "../styles.css?url";

const APP_NAME = "梅杰 · Major — 个人博客";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "华中科技大学 24 级生物信息学基地班梅杰（Major）的个人博客，记录代码、讲题笔记与日常，并提供高中数学、物理、化学辅导独立入口。",
      },
      { name: "theme-color", content: "#F6F2EC" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cardo:ital,wght@0,400;1,400&family=Jost:wght@300;400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,600;0,6..72,700;1,6..72,500;1,6..72,700&family=Noto+Sans+SC:wght@300;400;500;600;700&family=Noto+Serif+SC:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => (
    <html lang="zh-CN" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-dvh bg-paper text-ink">
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
          <AsukaCursorControl />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
