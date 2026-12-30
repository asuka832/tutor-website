import type { ErrorComponentProps } from "@tanstack/react-router";

export function AppErrorComponent({ error }: ErrorComponentProps) {
  return (
    <main className="blog-garden flex min-h-dvh flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-[540px]">
        <p className="font-mono text-xs text-[var(--fg-muted)]">ERROR</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--fg-heading)]">
          页面出现了一点状况
        </h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          可以刷新页面重试，或者返回首页继续浏览。
        </p>

        <pre className="mt-6 overflow-x-auto rounded-md border border-[var(--border-hairline)] bg-[var(--code-bg)] p-4 font-mono text-xs text-[var(--fg-body)]">
          {error.message || "An unexpected error occurred."}
        </pre>

        <div className="mt-6 flex items-center gap-5 text-sm">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="garden-link"
          >
            刷新页面
          </button>
          <a
            href="/"
            className="text-[var(--fg-muted)] transition-colors hover:text-[var(--fg-heading)]"
          >
            回到首页
          </a>
        </div>
      </div>
    </main>
  );
}
