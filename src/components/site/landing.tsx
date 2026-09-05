import type { ReactNode } from "react";
import { ArrowDown, Download, Phone } from "lucide-react";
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
    <div
      className={cn(
        "mx-auto w-full max-w-6xl px-6 py-16 md:px-10 md:py-24",
        className,
      )}
    >
      {children}
    </div>
  );
}

function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("font-mono text-micro tracking-wide text-dusk", className)}>
      {children}
    </p>
  );
}

function ContactStrip({
  inverse = false,
  id,
}: {
  inverse?: boolean;
  id?: string;
}) {
  return (
    <dl
      id={id}
      className={cn(
        "scroll-mt-20 grid gap-6 sm:grid-cols-3",
        inverse ? "text-paper" : "text-ink",
      )}
    >
      {contacts.map((item) => (
        <div key={item.label}>
          <dt
            className={cn(
              "font-mono text-micro tracking-wide",
              inverse ? "text-dusk" : "text-dusk",
            )}
          >
            {item.label}
          </dt>
          <dd className="mt-1 text-sm break-all">
            {"href" in item && item.href ? (
              <a
                href={item.href}
                className={cn(
                  "underline-offset-4 hover:underline",
                  inverse ? "hover:text-paper" : "hover:text-ink",
                )}
              >
                {item.value}
              </a>
            ) : (
              item.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Hero() {
  const { openBook } = useBook();

  return (
    <section className="border-b border-line">
      <Wrap className="py-12 md:py-20">
        <Eyebrow className="rise">
          {site.name} · {site.tutor}
        </Eyebrow>
        <h1 className="rise-1 mt-5 max-w-4xl font-sans text-display leading-display font-medium tracking-tight">
          高中数学、物理、化学
        </h1>
        <p className="rise-2 mt-6 max-w-xl font-serif text-lede leading-relaxed text-stone">
          {site.lede}
        </p>
        <div className="rise-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button size="lg" onClick={openBook}>
            预约试听
          </Button>
          <Button asChild variant="ghost" size="lg">
            <a href="#notes">
              下载课件
              <ArrowDown className="size-4" />
            </a>
          </Button>
        </div>
        <div className="rise-4 mt-12 border-t border-line pt-8">
          <ContactStrip id="contact" />
        </div>
        <dl className="rise-4 mt-12 grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
          {facts.map((item) => (
            <div key={item.label} className="bg-paper pr-4 pb-6 sm:pb-0">
              <dt className="font-mono text-micro tracking-wide text-dusk">
                {item.label}
              </dt>
              <dd className="mt-2 text-sm text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Wrap>
    </section>
  );
}

function About() {
  return (
    <section className="bg-ink text-paper">
      <Wrap className="grid gap-12 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-5">
          <Eyebrow className="text-dusk">关于老师</Eyebrow>
          <h2 className="mt-4 font-serif text-section leading-tight font-normal">
            {site.tutor}
            <br />
            {site.school}
          </h2>
          <img
            src="/images/mark.jpg"
            alt="纸上的墨圈"
            className="mt-10 hidden aspect-square w-40 object-cover outline outline-1 -outline-offset-1 outline-paper/10 md:block"
            width={1408}
            height={1408}
          />
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <p className="font-serif text-lg leading-relaxed text-paper/80">
            高考后开始上课，到现在两年多，带过十几个学生。小班和一对一都有。武汉、贵州福泉可以面授，也可以线上。
          </p>
          <ol className="mt-10 grid gap-4 border-t border-line-ink pt-8">
            {["先问清卡在哪", "把概念画清楚", "再做题"].map((step, i) => (
              <li key={step} className="flex gap-4 text-sm">
                <span className="font-mono text-micro text-dusk">0{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </Wrap>
    </section>
  );
}

function Portrait() {
  return (
    <section className="border-b border-line">
      <figure className="relative">
        <img
          src="/images/desk.jpg"
          alt="课桌上的讲义、钢笔与笔记本"
          className="aspect-video w-full object-cover outline outline-1 -outline-offset-1 outline-ink/10"
          width={1792}
          height={1008}
        />
        <figcaption className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3 md:px-10">
          <span className="font-mono text-micro tracking-wide text-dusk">
            课桌
          </span>
          <span className="font-mono text-micro text-dusk">{site.seats}</span>
        </figcaption>
      </figure>
    </section>
  );
}

function Practice() {
  return (
    <section id="practice" className="scroll-mt-20 border-b border-line">
      <Wrap>
        <Eyebrow>授课</Eyebrow>
        <h2 className="mt-3 font-serif text-section">高一到高三</h2>
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {subjects.map((item) => (
            <li
              key={item.index}
              className="grid gap-3 py-8 md:grid-cols-12 md:items-baseline md:gap-6 md:py-10"
            >
              <span className="font-mono text-micro tracking-wide text-dusk md:col-span-2">
                {item.index}
              </span>
              <h3 className="text-xl font-medium tracking-tight md:col-span-3">
                {item.title}
              </h3>
              <p className="font-serif text-base leading-relaxed text-stone md:col-span-5">
                {item.body}
              </p>
              <p className="font-mono text-micro text-dusk md:col-span-2 md:text-right">
                {item.meta}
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
    <section id="voices" className="scroll-mt-20 bg-kraft">
      <Wrap>
        <Eyebrow>学生评价</Eyebrow>
        <h2 className="mt-3 font-serif text-section">听过课的人</h2>
        <ul className="mt-10 grid gap-px bg-line sm:grid-cols-2">
          {voices.map((item) => (
            <li key={item.name} className="bg-kraft p-6 md:p-8">
              <blockquote>
                <p className="font-serif text-xl leading-relaxed md:text-2xl">
                  <span className="text-clay">「</span>
                  {item.quote}
                  <span className="text-clay">」</span>
                </p>
                <footer className="mt-6 flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center bg-ink font-mono text-micro text-paper">
                    {item.name.slice(0, 1)}
                  </span>
                  <span className="text-sm">
                    {item.name}
                    <span className="mx-2 text-dusk">/</span>
                    <span className="text-stone">{item.detail}</span>
                  </span>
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
    <section id="notes" className="scroll-mt-20 bg-ink text-paper">
      <Wrap>
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Eyebrow className="text-dusk">资料</Eyebrow>
            <h2 className="mt-3 font-serif text-section">课件与笔记</h2>
            <p className="mt-4 max-w-sm font-serif text-base leading-relaxed text-paper/70">
              公开讲义可以直接下载。完整课后资料发给在读学生。
            </p>
            <img
              src="/images/notes.jpg"
              alt="摊开的笔记与讲义"
              className="mt-8 hidden aspect-4/3 w-full object-cover outline outline-1 -outline-offset-1 outline-paper/10 md:block"
              width={1600}
              height={1200}
            />
          </div>
          <ul className="md:col-span-7">
            {notes.map((item) => (
              <li
                key={item.href}
                className="flex items-center justify-between gap-4 border-b border-line-ink py-5 first:border-t"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium md:text-base">
                    {item.title}
                  </p>
                  <p className="mt-1 font-mono text-micro tracking-wide text-dusk">
                    {item.kind} · {item.pages} · {item.updated}
                  </p>
                </div>
                <Button asChild variant="ghostInverse" size="sm">
                  <a href={item.href} download={item.filename}>
                    下载
                    <Download className="size-3.5" />
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </Wrap>
    </section>
  );
}

function Ask() {
  return (
    <section id="ask" className="scroll-mt-20 border-b border-line">
      <Wrap className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Eyebrow>提问</Eyebrow>
          <h2 className="mt-3 font-serif text-section">有问题直接写</h2>
          <p className="mt-4 font-serif text-lg leading-relaxed text-stone">
            卡住的题、上课方式，都可以。不是即时回复，但会看完再回。
          </p>
          <p className="mt-6 text-sm text-stone">
            着急就加微信 {site.wechat}，或打电话 {site.phoneDisplay}。
          </p>
        </div>
        <div className="rounded-xl bg-kraft p-6 md:col-span-7 md:p-8">
          <AskForm />
        </div>
      </Wrap>
    </section>
  );
}

function Faq() {
  return (
    <section className="border-b border-line">
      <Wrap className="py-14 md:py-20">
        <Eyebrow>说明</Eyebrow>
        <h2 className="mt-3 font-serif text-section">常见问题</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {faqs.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-medium [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="text-dusk transition-transform duration-200 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl font-serif text-base leading-relaxed text-stone">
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
  const { openBook } = useBook();

  return (
    <footer className="bg-ink text-paper">
      <Wrap className="grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 bg-paper" aria-hidden />
            <span className="text-sm font-medium">{site.name}</span>
          </div>
          <p className="mt-5 max-w-sm font-serif text-2xl leading-snug">
            {site.tutor} · {site.tagline}
          </p>
          <Button variant="inverse" className="mt-8" onClick={openBook}>
            预约试听
          </Button>
        </div>
        <div className="grid gap-8 text-sm md:col-span-7">
          <div>
            <p className="font-mono text-micro tracking-wide text-dusk">联系</p>
            <div className="mt-4">
              <ContactStrip inverse />
            </div>
            <p className="mt-6 text-paper/80">{site.location} · 线上也可</p>
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-line-ink pt-8 text-xs text-dusk md:col-span-12 md:flex-row md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name} {site.tutor}
          </p>
          <p>{site.school}</p>
        </div>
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
      <About />
      <Portrait />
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
