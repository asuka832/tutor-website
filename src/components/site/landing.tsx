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
import { cn } from "@/lib/utils";

function Wrap({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-3xl px-6 py-12 md:px-8", className)}>
      {children}
    </div>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-serif text-section font-normal tracking-tight">
      {children}
    </h2>
  );
}

function ContactList({ id }: { id?: string }) {
  return (
    <ul id={id} className="scroll-mt-20 grid gap-1 text-sm">
      {contacts.map((item) => (
        <li key={item.label}>
          <span className="text-stone">{item.label}</span>
          <span className="mx-2 text-dusk">·</span>
          {"href" in item && item.href ? (
            <a href={item.href} className="break-all underline-offset-4 hover:underline">
              {item.value}
            </a>
          ) : (
            <span className="break-all">{item.value}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

function Hero() {
  const { openBook } = useBook();

  return (
    <section>
      <Wrap className="pt-14 md:pt-20">
        <h1 className="font-serif text-display font-normal tracking-tight">
          {site.tutor}
        </h1>
        <p className="mt-3 text-stone">{site.school}</p>
        <p className="mt-6 font-serif text-lede leading-relaxed">{site.lede}</p>
        <p className="mt-4 max-w-xl font-serif leading-relaxed text-stone">
          {site.bio}
        </p>
        <div className="mt-8">
          <ContactList id="contact" />
        </div>
        <p className="mt-4 text-sm text-dusk">{site.seats}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button onClick={openBook}>预约试听</Button>
          <Button asChild variant="ghost">
            <a href="#notes">下载课件</a>
          </Button>
        </div>
        <p className="mt-8 text-sm text-stone">
          {facts.map((item, i) => (
            <span key={item.label}>
              {i > 0 ? <span className="mx-2 text-dusk">/</span> : null}
              {item.label} {item.value}
            </span>
          ))}
        </p>
      </Wrap>
    </section>
  );
}

function Practice() {
  return (
    <section id="practice" className="scroll-mt-20">
      <Wrap>
        <Heading>授课</Heading>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {subjects.map((item) => (
            <li key={item.index} className="py-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-medium">{item.title}</h3>
                <span className="shrink-0 text-xs text-dusk">{item.meta}</span>
              </div>
              <p className="mt-2 font-serif leading-relaxed text-stone">
                {item.body}
              </p>
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
}

function Voices() {
  return (
    <section id="voices" className="scroll-mt-20">
      <Wrap>
        <Heading>评价</Heading>
        <ul className="mt-6 grid gap-8">
          {voices.map((item) => (
            <li key={item.name}>
              <blockquote className="border-l border-line pl-4">
                <p className="font-serif leading-relaxed">
                  {item.quote}
                </p>
                <footer className="mt-3 text-sm text-stone">
                  {item.name}
                  <span className="mx-2 text-dusk">/</span>
                  {item.detail}
                </footer>
              </blockquote>
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
}

function Notes() {
  return (
    <section id="notes" className="scroll-mt-20">
      <Wrap>
        <Heading>课件与笔记</Heading>
        <p className="mt-3 font-serif leading-relaxed text-stone">
          公开讲义可以直接下载。完整课后资料发给在读学生。
        </p>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {notes.map((item) => (
            <li
              key={item.href}
              className="flex items-center justify-between gap-4 py-4"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p className="mt-1 text-xs text-dusk">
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
      </Wrap>
    </section>
  );
}

function Ask() {
  return (
    <section id="ask" className="scroll-mt-20">
      <Wrap>
        <Heading>提问</Heading>
        <p className="mt-3 font-serif leading-relaxed text-stone">
          卡住的题、上课方式，写在这里。着急就加微信 {site.wechat}，或打电话{" "}
          {site.phoneDisplay}。
        </p>
        <div className="mt-6">
          <AskForm />
        </div>
      </Wrap>
    </section>
  );
}

function Faq() {
  return (
    <section>
      <Wrap>
        <Heading>常见问题</Heading>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {faqs.map((item) => (
            <details key={item.q} className="group py-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-medium [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="text-dusk transition-transform duration-200 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 font-serif leading-relaxed text-stone">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </Wrap>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <Wrap className="border-t border-line py-10 text-sm text-stone">
        <p>
          {site.tutor} · {site.name} · {site.location}
        </p>
        <p className="mt-2 text-xs text-dusk">{site.school}</p>
      </Wrap>
    </footer>
  );
}

function MobileDock() {
  const { openBook } = useBook();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] sm:hidden">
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
      <Practice />
      <Voices />
      <Notes />
      <Ask />
      <Faq />
      <Footer />
      <MobileDock />
    </>
  );
}
