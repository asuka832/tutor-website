import type { ReactNode } from "react";
import {
  ChevronRight,
  Download,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { AskForm, useBook } from "@/components/site/forms";
import { Button } from "@/components/ui/button";
import { faqs, gaokao, notes, site, subjects, voices } from "@/lib/content";

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-page flex-col gap-8 px-page py-6 md:py-10">
      {children}
    </div>
  );
}

function Group({
  children,
  title,
  id,
}: {
  children: ReactNode;
  title?: string;
  id?: string;
}) {
  return (
    <section id={id} className="scroll-mt-20">
      {title ? (
        <h2 className="mb-2 px-1 text-[13px] font-medium text-stone">{title}</h2>
      ) : null}
      <div className="overflow-hidden rounded-[20px] bg-paper">{children}</div>
    </section>
  );
}

function Hero() {
  const { openBook } = useBook();

  return (
    <section className="pt-4">
      <p className="text-[17px] text-stone">你好 👋</p>
      <div className="mt-2 flex items-end justify-between gap-4">
        <h1 className="whitespace-nowrap text-[44px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[56px]">
          {site.tutor}
        </h1>
        <div
          className="grid size-[72px] shrink-0 place-items-center rounded-full bg-line-soft text-[28px] font-semibold tracking-[-0.03em] sm:size-20 sm:text-[32px]"
          aria-hidden
        >
          {site.portrait}
        </div>
      </div>
      <p className="mt-4 max-w-md text-[19px] leading-snug text-stone">
        {site.lede}
      </p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        <Button onClick={openBook}>预约试听</Button>
        <Button asChild variant="ghost">
          <a href="#notes">下载课件</a>
        </Button>
      </div>
    </section>
  );
}

function Contact() {
  const rows = [
    {
      icon: Phone,
      label: "电话",
      value: site.phoneDisplay,
      href: `tel:${site.phone}`,
    },
    {
      icon: MessageCircle,
      label: "微信",
      value: site.wechat,
    },
    {
      icon: Mail,
      label: "邮箱",
      value: site.email,
      href: `mailto:${site.email}`,
    },
  ];

  return (
    <Group title="联系" id="contact">
      <ul>
        {rows.map((row) => {
          const Icon = row.icon;
          const inner = (
            <>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-kraft text-tint">
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] text-stone">{row.label}</span>
                <span className="block truncate text-[15px]">{row.value}</span>
              </span>
              {"href" in row && row.href ? (
                <ChevronRight className="size-4 text-dusk" aria-hidden />
              ) : null}
            </>
          );
          return (
            <li key={row.label} className="border-b border-line-soft last:border-b-0">
              {"href" in row && row.href ? (
                <a
                  href={row.href}
                  className="flex min-h-14 items-center gap-3 px-4 py-2.5 active:bg-kraft"
                >
                  {inner}
                </a>
              ) : (
                <div className="flex min-h-14 items-center gap-3 px-4 py-2.5">
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Group>
  );
}

function Overview() {
  const rows = [
    { icon: GraduationCap, label: site.school },
    { icon: MapPin, label: `${site.location} · 线上也可` },
  ];

  return (
    <Group title="概况">
      <ul>
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <li
              key={row.label}
              className="flex items-start gap-3 border-b border-line-soft px-4 py-3.5 last:border-b-0"
            >
              <Icon className="mt-0.5 size-4 shrink-0 text-dusk" aria-hidden />
              <span className="text-[15px] leading-snug">{row.label}</span>
            </li>
          );
        })}
      </ul>
    </Group>
  );
}

function About() {
  return (
    <Group title="关于" id="about">
      <div className="px-4 py-4">
        <p className="text-[15px] leading-relaxed text-stone">{site.bio}</p>
      </div>
      <div className="border-t border-line-soft px-4 py-4">
        <p className="text-[13px] text-stone">高考</p>
        <p className="mt-1 text-[15px] font-medium">
          {gaokao.year} · {gaokao.province} · {gaokao.school}
        </p>
        <p className="mt-0.5 text-[15px] text-stone">{gaokao.result}</p>
        {gaokao.scores.length > 0 ? (
          <dl className="mt-4 grid grid-cols-3 gap-2">
            {gaokao.scores.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-kraft px-3 py-3 text-center"
              >
                <dt className="text-[11px] tracking-wide text-stone">
                  {item.label}
                </dt>
                <dd className="mt-0.5 text-[21px] font-semibold tracking-[-0.03em]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </Group>
  );
}

function Practice() {
  return (
    <Group title="授课" id="practice">
      <ul>
        {subjects.map((item) => (
          <li
            key={item.index}
            className="border-b border-line-soft px-4 py-4 last:border-b-0"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-[17px] font-semibold tracking-[-0.015em]">
                {item.title}
              </h3>
              <span className="text-[13px] text-dusk">{item.meta}</span>
            </div>
            <p className="mt-1 text-[15px] leading-relaxed text-stone">
              {item.body}
            </p>
          </li>
        ))}
      </ul>
    </Group>
  );
}

function Notes() {
  return (
    <Group title="课件与笔记" id="notes">
      <ul>
        {notes.map((item) => (
          <li key={item.href} className="border-b border-line-soft last:border-b-0">
            <a
              href={item.href}
              download={item.filename}
              className="flex min-h-14 items-center gap-3 px-4 py-3 active:bg-kraft"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-kraft text-tint">
                <Download className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">
                  {item.title}
                </span>
                <span className="block text-[13px] text-dusk">
                  {item.kind} · {item.pages}
                </span>
              </span>
              <ChevronRight className="size-4 text-dusk" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </Group>
  );
}

function Voices() {
  return (
    <Group title="评价" id="voices">
      <ul>
        {voices.map((item) => (
          <li
            key={item.name}
            className="border-b border-line-soft px-4 py-4 last:border-b-0"
          >
            <blockquote>
              <p className="text-[15px] leading-relaxed">{item.quote}</p>
              <footer className="mt-2 text-[13px] text-dusk">
                {item.name} · {item.detail}
              </footer>
            </blockquote>
          </li>
        ))}
      </ul>
    </Group>
  );
}

function Ask() {
  return (
    <Group title="提问" id="ask">
      <div className="p-4">
        <p className="mb-4 text-[15px] leading-relaxed text-stone">
          卡住的题、上课方式，写在这里。着急加微信 {site.wechat}，或打电话{" "}
          {site.phoneDisplay}。
        </p>
        <AskForm />
      </div>
    </Group>
  );
}

function Faq() {
  return (
    <Group title="常见问题">
      <div>
        {faqs.map((item) => (
          <details
            key={item.q}
            className="group border-b border-line-soft last:border-b-0"
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronRight className="size-4 shrink-0 text-dusk transition-transform duration-200 group-open:rotate-90" />
            </summary>
            <p className="px-4 pb-4 text-[15px] leading-relaxed text-stone">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </Group>
  );
}

function Footer() {
  return (
    <p className="px-1 pb-6 text-center text-[12px] text-dusk">
      {site.tutor} · {site.name}
    </p>
  );
}

function MobileDock() {
  const { openBook } = useBook();

  return (
    <div className="glass fixed inset-x-0 bottom-0 z-40 bg-kraft/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-[20px] backdrop-saturate-150 sm:hidden">
      <div className="grid grid-cols-2 gap-2 px-4 py-3">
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
        <Contact />
        <Overview />
        <About />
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
