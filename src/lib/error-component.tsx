import type { ErrorComponentProps } from "@tanstack/react-router";
import { AsukaReaction } from "@/components/blog/asuka-reaction";

export function AppErrorComponent({ error }: ErrorComponentProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-paper px-5 py-16 text-ink">
      <div className="w-full max-w-[42rem]">
        <AsukaReaction
          mood="error"
          title="页面出了一点状况"
          message="别慌，先把下面的报错记一下，点刷新或者回首页重新试一次。"
          onRetry={() => window.location.reload()}
          actions={
            <a
              href="/"
              className="inline-flex h-9 items-center border border-line-strong bg-paper px-4 text-xs tracking-[0.1em] text-ink transition-colors hover:border-ink"
            >
              回到首页
            </a>
          }
        />

        <p className="mt-4 border border-line bg-kraft/60 px-4 py-3 font-mono text-xs break-words text-stone">
          {error.message || "An unexpected error occurred. Try reloading the page."}
        </p>
      </div>
    </main>
  );
}
