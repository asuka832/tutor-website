import { useState } from "react";
import { Menu, Phone } from "lucide-react";
import { useBook } from "@/components/site/forms";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { nav, site } from "@/lib/content";

function Logo() {
  return (
    <a href="#top" className="text-sm font-semibold tracking-tight text-ink">
      {site.tutorEn}
    </a>
  );
}

function NavLinks({
  onClick,
  className,
}: {
  onClick?: () => void;
  className?: string;
}) {
  return (
    <nav className={className} aria-label="页面导航">
      {nav.map((item) => (
        <a
          key={item.href}
          href={item.href}
          onClick={onClick}
          className="inline-flex min-h-10 items-center text-sm text-stone transition-colors duration-150 ease-snappy hover:text-ink"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { openBook } = useBook();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-page items-center justify-between gap-4 px-page">
        <Logo />
        <NavLinks className="hidden items-center gap-5 sm:flex" />
        <div className="flex items-center gap-2">
          <Button size="sm" className="hidden sm:inline-flex" onClick={openBook}>
            预约试听
          </Button>
          <Button asChild variant="ghost" size="sm" className="px-2 sm:hidden">
            <a href={`tel:${site.phone}`} aria-label="打电话">
              <Phone className="size-4" />
            </a>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="px-2 sm:hidden"
                aria-label="打开菜单"
              >
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <div className="mt-8 flex flex-col gap-8">
                <Logo />
                <NavLinks
                  className="flex flex-col gap-1 text-base"
                  onClick={() => setOpen(false)}
                />
                <Button
                  className="w-full"
                  onClick={() => {
                    setOpen(false);
                    openBook();
                  }}
                >
                  预约试听
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
