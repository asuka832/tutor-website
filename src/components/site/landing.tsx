import type { ReactNode } from "react";
import {
  BookOpen,
  Download,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Users,
} from "lucide-react";
import { AskForm, useBook } from "@/components/site/forms";
import { Button } from "@/components/ui/button";
import { contacts, faqs, gaokao, notes, site, subjects, voices } from "@/lib/content";

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-page flex-col gap-4 px-page py-4 md:py-8">
      {children}
    </div>
  );
}

function Panel({
  children,
  title,
  id,
}: {
  children: ReactNode;
  title?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-16 overflow-hidden rounded-xl border border-line bg-paper"
    >
      {title ? (
        <div className="border-b border-line px-4 py-2.5">
          <h2 className="text-sm font-medium">{title}</h2>
        </div>
      ) : null}
      {children}
    </section>
  );
}

function Hero() {
  const { openBook } = useBook();

  return (
    <Panel>
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-2">
        <span className="size-2.5 rounded-full bg-stop" aria-hidden />
        <span className="size-2.5 rounded-full bg-wait" aria-hidden />
        <span className="size-2.5 rounded-full bg-go" aria-hidden />
        <span className="ml-auto font-mono text-xs text-dusk">简介</span>
      </div>
      <div className="flex gap-4 p-5">
        <div
          className="grid size-24 shrink-0 place-items-center rounded-lg bg-kraft text-3xl font-semibold"
          aria-hidden
        >
          {site.portrait}
        </div>
        <div className="min-w-0">
          <p className="text-sm text-stone">你好 👋</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{site.tutor}</h1>
          <p className="mt-1 font-serif text-sm text-stone italic">
            {site.lede}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={openBook}>
              预约试听
            </Button>
            <Button asChild variant="ghost" size="sm">
              <a href="#notes">下载课件</a>
            </Button>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function Overview() {
  const rows = [
    { icon: GraduationCap, label: site.school },
    { icon: BookOpen, label: site.eyebrow },
    { icon: Users, label: "一对一 / 小班 · 50 分钟" },
    { icon: MapPin, label: `${site.location} · 线上也可` },
    { icon: MessageCircle, label: `微信 ${site.wechat}` },
    {
      icon: Phone,
      label: site.phoneDisplay,
      href: `tel:${site.phone}`,
    },
    {
      icon: Mail,
      label: site.email,
      href: `mailto:${site.email}`,
    },
  ];

  return (
    <Panel title="概况" id="contact">
      <ul>
        {rows.map((row) => {
          const Icon = row.icon;
          const inner = (
            <>
              <Icon className="size-4 shrink-0 text-dusk" aria-hidden />
              <span className="min-w-0 break-all">{row.label}</span>
            </>
          );
          return (
            <li key={row.label} className="border-b border-line last:border-b-0">
              {"href" in row && row.href ? (
                <a
                  href={row.href}
                  className="flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-150 ease-snappy hover:bg-kraft"
                >
                  {inner}
                </a>
              ) : (
                <div className="flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm">
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function About() {
  return (
    <Panel title="关于" id="about">
      <div className="px-4 py-4">
        <p className="text-sm leading-relaxed text-stone">{site.bio}</p>
      </div>
      <div className="border-t border-line px-4 py-4">
        <p className="text-xs text-dusk">高考</p>
        <p className="mt-2 text-sm">
          {gaokao.year} · {gaokao.province} · {gaokao.school}
        </p>
        <p className="mt-1 text-sm text-stone">{gaokao.result}</p>
        {gaokao.scores.length > 0 ? (
          <dl className="mt-3 grid grid-cols-3 gap-3">
            {gaokao.scores.map((item) => (
              <div key={item.label}>
                <dt className="text-xs text-dusk">{item.label}</dt>
                <dd className="text-sm font-medium">{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </Panel>
  );
}

function Chips() {
  return (
    <Panel title="联系">
      <div className="flex flex-wrap gap-2 p-4">
        {contacts.map((item) =>
          "href" in item && item.href ? (
            <a
              key={item.label}
              href={item.href}
              className="inline-flex h-9 items-center rounded-full border border-line px-3 text-sm transition-colors duration-150 ease-snappy hover:bg-kraft"
            >
              {item.label} {item.value}
            </a>
          ) : (
            <span
              key={item.label}
              className="inline-flex h-9 items-center rounded-full border border-line px-3 text-sm"
            >
              {item.label} {item.value}
            </span>
          ),
        )}
      </div>
    </Panel>
  );
}

function Practice() {
  return (
    <Panel title="授课" id="practice">
      <ul>
        {subjects.map((item) => (
          <li
            key={item.index}
            className="border-b border-line px-4 py-4 last:border-b-0"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-sm font-medium">{item.title}</h3>
              <span className="text-xs text-dusk">{item.meta}</span>
            </div>
            <p className="mt-1 text-sm text-stone">{item.body}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Notes() {
  return (
    <Panel title="课件与笔记" id="notes">
      <ul>
        {notes.map((item) => (
          <li
            key={item.href}
            className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 last:border-b-0"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{item.title}</p>
              <p className="text-xs text-dusk">
                {item.kind} · {item.pages}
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
    </Panel>
  );
}

function Voices() {
  return (
    <Panel title="评价" id="voices">
      <ul>
        {voices.map((item) => (
          <li
            key={item.name}
            className="border-b border-line px-4 py-4 last:border-b-0"
          >
            <blockquote>
              <p className="font-serif text-sm italic leading-relaxed">
                {item.quote}
              </p>
              <footer className="mt-2 text-xs text-dusk">
                {item.name} · {item.detail}
              </footer>
            </blockquote>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Ask() {
  return (
    <Panel title="提问" id="ask">
      <div className="p-4">
        <p className="mb-4 text-sm text-stone">
          卡住的题、上课方式，写在这里。着急加微信 {site.wechat}，或打电话{" "}
          {site.phoneDisplay}。
        </p>
        <AskForm />
      </div>
    </Panel>
  );
}

function Faq() {
  return (
    <Panel title="常见问题">
      <div>
        {faqs.map((item) => (
          <details
            key={item.q}
            className="group border-b border-line last:border-b-0"
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
              {item.q}
              <span className="text-dusk transition-transform duration-200 ease-snappy group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="px-4 pb-3 text-sm text-stone">{item.a}</p>
          </details>
        ))}
      </div>
    </Panel>
  );
}

function Footer() {
  return (
    <p className="px-1 pb-4 text-center text-xs text-dusk">
      {site.tutor} · {site.name} · {site.school}
    </p>
  );
}

function MobileDock() {
  const { openBook } = useBook();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden">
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
      <Shell>
        <Hero />
        <Overview />
        <About />
        <Chips />
        <Practice />
        <Notes />
        <Voices />
        <Ask />
        <Faq />
        <Footer />
      </Shell>
      <MobileDock />
    </>
  );
}
