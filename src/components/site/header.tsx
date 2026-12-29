import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Copy, Menu, Phone } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSectionNav } from "@/components/site/motion";
import { useTutoringApi } from "@/components/site/tutoring-api";
import { profile } from "@/lib/content";
import { UI_COPY } from "@/lib/tutoring-i18n";
import { cn } from "@/lib/utils";

export function Header() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { activeSection, handleAnchorClick } = useSectionNav();
  const { lang, setLang, openBookingModal } = useTutoringApi();
  const tn = UI_COPY[lang].nav;

  const headerLinks = [
    { href: "#labs", label: tn.labs },
    { href: "#profile", label: tn.profile },
    { href: "#notes", label: tn.notes },
  ] as const;

  async function copyWechat() {
    try {
      await navigator.clipboard.writeText(profile.wechat);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* fallback ignored in restricted contexts */
    }
  }

  return (
    <header className="sticky top-0 z-40 px-4 pt-3.5 pb-2 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-3 rounded-full border border-black/[0.08] bg-white/95 px-4 shadow-[0_2px_14px_rgba(20,20,19,0.04)] backdrop-blur-md sm:px-6">
        {/* Left: Crisp Brilliant-style geometric brand wordmark + single-line nav links */}
        <div className="flex items-center gap-7 lg:gap-9">
          <a
            href="#top"
            onClick={(e) => handleAnchorClick(e, "#top")}
            className="br-brand inline-flex items-baseline gap-1.5 whitespace-nowrap text-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7CF6]"
          >
            <span className="text-[19px] font-extrabold tracking-[-0.03em]">
              {profile.alias}
            </span>
            {UI_COPY[lang].brandSub ? (
              <span className="text-xs font-semibold text-[#8E8E88]">
                {UI_COPY[lang].brandSub}
              </span>
            ) : null}
          </a>

          <nav className="hidden items-center gap-6 md:flex lg:gap-7" aria-label={tn.menuTitle}>
            {headerLinks.map((item) => {
              const isActive = `#${activeSection}` === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleAnchorClick(e, item.href)}
                  className={cn(
                    "whitespace-nowrap text-[14px] font-medium transition-colors duration-150",
                    isActive
                      ? "text-[#111111]"
                      : "text-[#5C5C57] hover:text-[#111111]",
                  )}
                >
                  {item.label}
                </a>
              );
            })}
            <Link
              to="/"
              className="whitespace-nowrap text-[14px] font-medium text-[#5C5C57] transition-colors duration-150 hover:text-[#111111]"
            >
              {tn.blog}
            </Link>
          </nav>
        </div>

        {/* Right: Restrained 中 / EN language toggle + Outlined white pill CTA */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div
            role="group"
            aria-label="Language switch"
            className="inline-flex h-8 items-center rounded-full border border-black/[0.09] bg-[#F4F4F0] p-0.5 text-[11.5px] font-bold"
          >
            <button
              type="button"
              aria-pressed={lang === "zh"}
              onClick={() => setLang("zh")}
              className={cn(
                "h-7 rounded-full px-2.5 transition-all duration-150",
                lang === "zh"
                  ? "bg-white text-[#111111] shadow-xs"
                  : "text-[#6B6B66] hover:text-[#111111]",
              )}
            >
              中
            </button>
            <button
              type="button"
              aria-pressed={lang === "en"}
              onClick={() => setLang("en")}
              className={cn(
                "h-7 rounded-full px-2.5 transition-all duration-150",
                lang === "en"
                  ? "bg-white text-[#111111] shadow-xs"
                  : "text-[#6B6B66] hover:text-[#111111]",
              )}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => openBookingModal({ tab: "book" })}
            className="hidden h-9 items-center whitespace-nowrap rounded-full border border-black/[0.12] bg-white px-5 text-[13.5px] font-semibold text-[#111111] shadow-[0_1px_0_rgba(17,17,17,0.06)] transition-all duration-150 hover:border-black/25 hover:bg-[#F7F7F5] active:translate-y-px md:inline-flex"
          >
            {tn.book}
          </button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-3 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#F7F7F5] md:hidden"
                aria-label={tn.menu}
              >
                <Menu className="size-4" />
                <span>{tn.menu}</span>
              </button>
            </SheetTrigger>
            <SheetContent className="border-black/10 bg-[#F7F7F5] p-7 text-[#111111]">
              <SheetTitle className="sr-only">{tn.menuTitle}</SheetTitle>
              <SheetDescription className="sr-only">{tn.menuDesc}</SheetDescription>
              <div className="mt-4 flex h-full flex-col justify-between">
                <div>
                  <p className="br-brand text-lg font-extrabold tracking-tight text-[#111111]">
                    {profile.alias}
                  </p>
                  <p className="mt-1 text-xs text-[#6B6B66]">{tn.roleSubtitle}</p>

                  <nav className="mt-7 flex flex-col gap-2" aria-label={tn.menuTitle}>
                    {headerLinks.map((item) => {
                      const isActive = `#${activeSection}` === item.href;
                      return (
                        <a
                          key={item.href}
                          href={item.href}
                          onClick={(e) =>
                            handleAnchorClick(e, item.href, () => setOpen(false))
                          }
                          className={cn(
                            "flex items-center justify-between rounded-2xl px-4 py-3.5 text-[15px] font-semibold transition-colors",
                            isActive
                              ? "bg-white text-[#111111] shadow-xs ring-1 ring-black/[0.06]"
                              : "text-[#5C5C57] hover:bg-white/70 hover:text-[#111111]",
                          )}
                        >
                          <span>{item.label}</span>
                        </a>
                      );
                    })}
                    <Link
                      to="/"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-2xl px-4 py-3.5 text-[15px] font-semibold text-[#5C5C57] transition-colors hover:bg-white/70 hover:text-[#111111]"
                    >
                      <ArrowLeft className="size-4" />
                      <span>{tn.backBlog}</span>
                    </Link>
                  </nav>
                </div>

                <div className="space-y-2.5 border-t border-black/[0.08] pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openBookingModal({ tab: "book" });
                    }}
                    className="br-btn-green flex h-11 w-full items-center justify-center rounded-full px-5 text-sm font-bold"
                  >
                    {tn.bookTrialFull}
                  </button>
                  <button
                    type="button"
                    onClick={copyWechat}
                    className="br-btn-white flex h-11 w-full items-center justify-between rounded-full px-5 text-sm font-semibold text-[#111111]"
                  >
                    <span>
                      {tn.wechatPrefix} {profile.wechat}
                    </span>
                    {copied ? <Check className="size-4 text-[#26C150]" /> : <Copy className="size-4" />}
                  </button>
                  <a
                    href={`tel:${profile.phone}`}
                    className="br-btn-white flex h-11 w-full items-center justify-between rounded-full px-5 text-sm font-semibold"
                  >
                    <span>{profile.phoneDisplay}</span>
                    <Phone className="size-4" />
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
