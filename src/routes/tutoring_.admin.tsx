import { createFileRoute } from "@tanstack/react-router";
import { TutoringAdminConsole } from "@/components/site/tutoring-admin";

export const Route = createFileRoute("/tutoring_/admin")({
  head: () => ({
    meta: [
      { title: "Major · 老师接单后台" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: TutoringAdminPage,
});

function TutoringAdminPage() {
  return (
    <div className="tutoring-page min-h-dvh">
      <TutoringAdminConsole />
    </div>
  );
}
