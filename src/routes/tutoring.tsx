import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/header";
import { Landing } from "@/components/site/landing";
import { NavigationTransitionProvider } from "@/components/site/motion";
import { TutoringDataProvider } from "@/components/site/tutoring-api";

export const Route = createFileRoute("/tutoring")({
  head: () => ({
    meta: [
      { title: "Major · 高中数理化辅导" },
      {
        name: "description",
        content:
          "Major，华中科技大学（985、双一流）24 级生物信息学基地班。高中数学、物理、化学辅导，一对一或小班，线上及武汉、贵州福泉面授。",
      },
    ],
  }),
  component: TutoringPage,
});

function TutoringPage() {
  return (
    <NavigationTransitionProvider>
      <TutoringDataProvider>
        <div className="tutoring-page min-h-dvh">
          <Header />
          <main>
            <Landing />
          </main>
        </div>
      </TutoringDataProvider>
    </NavigationTransitionProvider>
  );
}
