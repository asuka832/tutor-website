import type { ReactNode } from "react";
import { Download, Phone } from "lucide-react";
import { AskForm, useBook } from "@/components/site/forms";
import { Button } from "@/components/ui/button";
import {
  contacts,
  facts,
  faqs,
  notes,
  site,
  subjects,
  voices,
} from "@/lib/content";

function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-page px-page ${className}`.trim()}>
      {children}
    </div>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-xs tracking-mark text-clay-dark uppercase">
      {children}
    </p>
  );
}

function Hero() {
  const { openBook } = useBook();

  return (
    <section className="mx-auto flex max-w-page flex-col items-center justify-between gap-12 px-page py-16 md:flex-row md:gap-16 md:py-24">
      <div className="flex min-w-0 max-w-xl flex-col gap-6">
        <Eyebrow>{site.eyebrow}</Eyebrow>
        <h1 className="font-serif text-display leading-display font-bold tracking-tight">
          {site.tutor}
        </h1>
        <p className="max-w-lg text-lede leading-relaxed text-stone">
          {site.lede}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button onClick={openBook}>预约试听</Button>
          <Button asChild variant="ghost">
            <a href="#notes">下载课件</a>
          </Button>
        </div>
        <div id="contact" className="scroll-mt-20 grid gap-1 text-sm">
          {contacts.map((item) => (
            <p key={item.label}>
              <span className="text-stone">{item.label}</span>
              <span className="mx-2 text-stone">·</span>
              {"href" in item && item.href ? (
                <a href={item.href} className="break-all hover:underline">
                  {item.value}
                </a>
              ) : (
                <span className="break-all">{item.value}</span>
              )}
            </p>
          ))}
        </div>
      </div>
      <div className="flex w-full max-w-sm flex-col items-center gap-3 md:w-80">
        <div
          className="grid aspect-square w-full place-items-end justify-center overflow-hidden rounded-sm border-2 border-line bg-linear-to-br from-portrait-from to-portrait-to shadow-hard"
          aria-hidden
        >
          <span className="mb-6 font-serif text-display font-bold leading-none">
            {site.portrait}
          </span>
        </div>
        <p className="text-center text-sm text-stone">{site.caption}</p>
      </div>
    </section>
  );
}

function Featured() {
  const { openBook } = useBook();

  return (
    <section>
      <Container className="pb-16">
        <button
          type="button"
          onClick={openBook}
          className="nudge grid w-full overflow-hidden rounded-sm border-2 border-line bg-card text-left shadow-hard transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 md:grid-cols-2"
        >
          <div className="flex flex-col gap-3 p-6 md:p-8">
            <Eyebrow>试听</Eyebrow>
            <h2 className="font-serif text-section">
              不合适不收费，留下则半价
            </h2>
            <p className="text-stone">
              一节 50 分钟。一对一或小班，线上或武汉、福泉面授。目前仍有名额。
            </p>
            <p className="text-sm text-stone">
              {facts.map((item, i) => (
                <span key={item.label}>
                  {i > 0 ? <span className="mx-2">·</span> : null}
                  {item.label} {item.value}
                </span>
              ))}
            </p>
            <span className="mt-2 font-semibold">去预约 →</span>
          </div>
          <div className="min-h-48 border-t-2 border-line md:border-t-0 md:border-l-2">
            <img
              src="/images/desk.jpg"
              alt=""
              className="h-full w-full object-cover"
              width={1792}
              height={1008}
            />
          </div>
        </button>
      </Container>
    </section>
  );
}

function Practice() {
  return (
    <section id="practice" className="scroll-mt-20 pb-16">
      <Container>
        <h2 className="font-serif text-section">授课</h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {subjects.map((item) => (
            <li
              key={item.index}
              className="rounded-sm border-2 border-line bg-card p-6 shadow-hard"
            >
              <Eyebrow>{item.meta}</Eyebrow>
              <h3 className="mt-3 font-serif text-2xl">{item.title}</h3>
              <p className="mt-3 text-stone">{item.body}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function Voices() {
  return (
    <section id="voices" className="scroll-mt-20 pb-16">
      <Container>
        <h2 className="font-serif text-section">评价</h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {voices.map((item) => (
            <li
              key={item.name}
              className="rounded-sm border-2 border-line bg-card p-6 shadow-hard"
            >
              <blockquote>
                <p className="font-serif text-xl leading-relaxed">
                  {item.quote}
                </p>
                <footer className="mt-4 text-sm text-stone">
                  {item.name}
                  <span className="mx-2">·</span>
                  {item.detail}
                </footer>
              </blockquote>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function Notes() {
  return (
    <section id="notes" className="scroll-mt-20 pb-16">
      <Container>
        <h2 className="font-serif text-section">课件与笔记</h2>
        <p className="mt-3 max-w-xl text-stone">
          公开讲义可以直接下载。完整课后资料发给在读学生。
        </p>
        <ul className="mt-8 divide-y divide-line-soft border-y border-line-soft">
          {notes.map((item) => (
            <li
              key={item.href}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{item.title}</p>
                <p className="mt-1 font-mono text-xs tracking-mark text-clay-dark">
                  {item.kind} · {item.pages} · {item.updated}
                </p>
              </div>
              <Button asChild variant="ghost" size="sm">
                <a href={item.href} download={item.filename}>
                  下载
                  <Download className="size-3.5" />
                </a>
              </Button>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function Ask() {
  return (
    <section id="ask" className="scroll-mt-20 pb-16">
      <Container>
        <div className="rounded-sm border-2 border-line bg-kraft p-6 shadow-hard md:p-8">
          <Eyebrow>提问</Eyebrow>
          <h2 className="mt-3 font-serif text-section">有问题直接写</h2>
          <p className="mt-3 max-w-xl text-stone">
            卡住的题、上课方式，都可以。着急就加微信 {site.wechat}，或打电话{" "}
            {site.phoneDisplay}。
          </p>
          <div className="mt-6">
            <AskForm />
          </div>
        </div>
      </Container>
    </section>
  );
}

function Faq() {
  return (
    <section className="pb-8">
      <Container>
        <h2 className="font-serif text-section">常见问题</h2>
        <div className="mt-6 divide-y divide-line-soft border-y border-line-soft">
          {faqs.map((item) => (
            <details key={item.q} className="group py-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-left font-medium [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="text-stone transition-transform duration-200 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-stone">{item.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mt-8 border-t-2 border-line bg-ink text-paper">
      <Container className="grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl font-bold">{site.tutor}</p>
          <p className="mt-2 text-sm text-paper/70">{site.school}</p>
        </div>
        <div className="text-sm">
          <p className="font-mono text-xs tracking-mark text-paper/50">联系</p>
          <ul className="mt-3 grid gap-1">
            {contacts.map((item) => (
              <li key={item.label}>
                {item.label}{" "}
                {"href" in item && item.href ? (
                  <a href={item.href} className="hover:underline">
                    {item.value}
                  </a>
                ) : (
                  item.value
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="text-sm text-paper/70">
          <p>{site.location} · 线上也可</p>
          <p className="mt-2">{site.seats}</p>
        </div>
      </Container>
    </footer>
  );
}

function MobileDock() {
  const { openBook } = useBook();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-line bg-paper pb-[env(safe-area-inset-bottom)] sm:hidden">
      <div className="grid grid-cols-2 gap-2 p-3">
        <Button asChild variant="ghost">
          <a href={`tel:${site.phone}`}>
            <Phone className="size-4" />
            打电话
          </a>
        </Button>
        <Button onClick={openBook}>预约试听</Button>
      </div>
    </div>
  );
}

export function Landing() {
  return (
    <>
      <Hero />
      <Featured />
      <Practice />
      <Notes />
      <Voices />
      <Ask />
      <Faq />
      <Footer />
      <MobileDock />
    </>
  );
}
