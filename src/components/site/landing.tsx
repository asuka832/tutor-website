import type { ReactNode } from "react";
import { ArrowDown, Download } from "lucide-react";
import { AskForm, useBook } from "@/components/site/forms";
import { Button } from "@/components/ui/button";
import { facts, faqs, notes, site, subjects, voices } from "@/lib/content";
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
        "mx-auto w-full max-w-6xl px-6 py-20 md:px-10 md:py-28",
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
    <p
      className={cn(
        "font-mono text-micro tracking-mark text-dusk uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}

function Hero() {
  const { openBook } = useBook();

  return (
    <section className="border-b border-line">
      <Wrap className="py-16 md:py-24">
        <Eyebrow className="rise">Private tutoring</Eyebrow>
        <h1 className="rise-1 mt-6 max-w-4xl font-sans text-display leading-display font-medium tracking-tight">
          把难，
          <br />
          讲清楚。
        </h1>
        <p className="rise-2 mt-8 max-w-xl font-serif text-lede leading-relaxed text-stone">
          {site.lede}
        </p>
        <div className="rise-3 mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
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
        <dl className="rise-4 mt-16 grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
          {facts.map((item) => (
            <div key={item.label} className="bg-paper pr-4 pb-6 sm:pb-0">
              <dt className="font-mono text-micro tracking-mark text-dusk uppercase">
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
          <span className="font-mono text-micro tracking-mark text-dusk uppercase">
            At the desk
          </span>
          <span className="font-mono text-micro text-dusk">{site.seats}</span>
        </figcaption>
      </figure>
    </section>
  );
}

function About() {
  return (
    <section className="bg-ink text-paper">
      <Wrap className="grid gap-12 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-5">
          <Eyebrow className="text-dusk">The studio</Eyebrow>
          <h2 className="mt-5 font-serif text-section leading-tight font-normal">
            不是补课工厂。
            <br />
            是一间可以把课讲完的工作室。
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
            {site.tutor}，{site.school}。高考结束后开始授课，两年有余，带过十余名学生。
            {site.name}做小班与一对一，线上或面授都可以。
          </p>
          <p className="mt-6 font-serif text-lg leading-relaxed text-paper/80">
            不贩卖焦虑，不堆练习册。先搞懂，再变快。
          </p>
          <ol className="mt-10 grid gap-4 border-t border-line-ink pt-8">
            {[
              "先听完卡住的地方",
              "画出来，让对象站稳",
              "再做题，只做有用的",
            ].map((step, i) => (
              <li key={step} className="flex gap-4 text-sm">
                <span className="font-mono text-micro text-dusk">
                  0{i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </Wrap>
    </section>
  );
}

function Practice() {
  return (
    <section id="practice" className="border-b border-line">
      <Wrap>
        <Eyebrow>Practice</Eyebrow>
        <h2 className="mt-4 font-serif text-section">授课</h2>
        <ul className="mt-12 divide-y divide-line border-y border-line">
          {subjects.map((item) => (
            <li
              key={item.index}
              className="grid gap-3 py-8 md:grid-cols-12 md:items-baseline md:gap-6 md:py-10"
            >
              <span className="font-mono text-micro tracking-mark text-dusk md:col-span-2">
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
    <section id="voices" className="bg-kraft">
      <Wrap>
        <Eyebrow>Students</Eyebrow>
        <h2 className="mt-4 font-serif text-section">听过课的人</h2>
        <ul className="mt-12 grid gap-px bg-line sm:grid-cols-2">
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
    <section id="notes" className="bg-ink text-paper">
      <Wrap>
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Eyebrow className="text-dusk">Library</Eyebrow>
            <h2 className="mt-4 font-serif text-section">课件与笔记</h2>
            <p className="mt-5 max-w-sm font-serif text-base leading-relaxed text-paper/70">
              公开的讲义可以随时下载。完整课后资料会发给在读学生。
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
                  <p className="mt-1 font-mono text-micro tracking-mark text-dusk uppercase">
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
    <section id="ask" className="border-b border-line">
      <Wrap className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Eyebrow>Ask</Eyebrow>
          <h2 className="mt-4 font-serif text-section">提问</h2>
          <p className="mt-5 font-serif text-lg leading-relaxed text-stone">
            有卡住的题，或想了解授课方式，写在这里。不是即时答疑，但会认真看完再回。
          </p>
          <dl className="mt-10 grid gap-5">
            <div>
              <dt className="font-mono text-micro tracking-mark text-dusk uppercase">
                WeChat
              </dt>
              <dd className="mt-1 text-sm">{site.wechat}</dd>
            </div>
            <div>
              <dt className="font-mono text-micro tracking-mark text-dusk uppercase">
                Phone
              </dt>
              <dd className="mt-1 text-sm">
                <a href={`tel:${site.phone}`} className="hover:text-ink">
                  {site.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-micro tracking-mark text-dusk uppercase">
                Email
              </dt>
              <dd className="mt-1 text-sm">
                <a href={`mailto:${site.email}`} className="hover:text-ink">
                  {site.email}
                </a>
              </dd>
            </div>
          </dl>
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
      <Wrap className="py-16 md:py-20">
        <Eyebrow>Notes</Eyebrow>
        <h2 className="mt-4 font-serif text-section">常见问题</h2>
        <div className="mt-10 divide-y divide-line border-y border-line">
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
        <div className="md:col-span-6">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 bg-paper" aria-hidden />
            <span className="text-sm font-medium">{site.name}</span>
          </div>
          <p className="mt-6 max-w-sm font-serif text-2xl leading-snug">
            先搞懂，再变快。
          </p>
          <Button variant="inverse" className="mt-8" onClick={openBook}>
            预约试听
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm md:col-span-6 md:grid-cols-3">
          <div>
            <p className="font-mono text-micro tracking-mark text-dusk uppercase">
              Studio
            </p>
            <p className="mt-3 text-paper/80">{site.tagline}</p>
            <p className="mt-1 text-paper/80">{site.location}</p>
          </div>
          <div>
            <p className="font-mono text-micro tracking-mark text-dusk uppercase">
              Contact
            </p>
            <p className="mt-3 text-paper/80">{site.wechat}</p>
            <p className="mt-1 text-paper/80">
              <a href={`tel:${site.phone}`} className="hover:text-paper">
                {site.phoneDisplay}
              </a>
            </p>
            <p className="mt-1 break-all text-paper/80">
              <a href={`mailto:${site.email}`} className="hover:text-paper">
                {site.email}
              </a>
            </p>
          </div>
          <div>
            <p className="font-mono text-micro tracking-mark text-dusk uppercase">
              On this page
            </p>
            <ul className="mt-3 grid gap-2 text-paper/80">
              <li>
                <a href="#practice" className="hover:text-paper">
                  授课
                </a>
              </li>
              <li>
                <a href="#voices" className="hover:text-paper">
                  评价
                </a>
              </li>
              <li>
                <a href="#notes" className="hover:text-paper">
                  资料
                </a>
              </li>
              <li>
                <a href="#ask" className="hover:text-paper">
                  提问
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-line-ink pt-8 text-xs text-dusk md:col-span-12 md:flex-row md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name} {site.nameEn}
          </p>
          <p>{site.school}</p>
        </div>
      </Wrap>
    </footer>
  );
}

export function Landing() {
  return (
    <>
      <Hero />
      <Portrait />
      <About />
      <Practice />
      <Voices />
      <Notes />
      <Ask />
      <Faq />
      <Footer />
    </>
  );
}
