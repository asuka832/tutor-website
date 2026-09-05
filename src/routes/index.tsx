import { createFileRoute } from "@tanstack/react-router";
import { BookProvider } from "@/components/site/forms";
import { Header } from "@/components/site/header";
import { Landing } from "@/components/site/landing";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <BookProvider>
      <div
        id="top"
        vaul-drawer-wrapper=""
        className="min-h-dvh bg-kraft pb-20 sm:pb-0"
      >
        <Header />
        <main>
          <Landing />
        </main>
      </div>
    </BookProvider>
  );
}
