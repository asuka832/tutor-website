import { useState } from "react";
import { Menu, Phone } from "lucide-react";
import { useBook } from "@/components/site/forms";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { nav, site } from "@/lib/content";

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5 text-ink">
      <span className="size-2.5 bg-ink" aria-hidden />
      <span className="text-sm font-medium tracking-tight">{site.name}</span>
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
          className="text-sm text-stone transition-colors duration-150 hover:text-ink"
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
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-6 md:h-16 md:px-10">
        <Logo />
        <NavLinks className="hidden items-center gap-6 lg:flex" />
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="#contact"
            className="hidden font-mono text-xs text-stone transition-colors duration-150 hover:text-ink md:inline"
          >
            微信 {site.wechat}
          </a>
          <Button
            size="sm"
            className="hidden sm:inline-flex"
            onClick={openBook}
          >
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
                className="px-2 lg:hidden"
                aria-label="打开菜单"
              >
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <div className="mt-8 flex flex-col gap-8">
                <Logo />
                <NavLinks
                  className="flex flex-col gap-5 text-base"
                  onClick={() => setOpen(false)}
                />
                <div className="grid gap-2 text-sm">
                  <p>微信 {site.wechat}</p>
                  <a href={`tel:${site.phone}`}>电话 {site.phoneDisplay}</a>
                  <a href={`mailto:${site.email}`} className="break-all">
                    邮箱 {site.email}
                  </a>
                </div>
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
