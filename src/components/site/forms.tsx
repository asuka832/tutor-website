import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { site, slotOptions, subjectOptions } from "@/lib/content";
import { cn } from "@/lib/utils";

type BookFields = {
  name: string;
  contact: string;
  subject: string;
  slot: string;
  note: string;
};

const emptyBook: BookFields = {
  name: "",
  contact: "",
  subject: subjectOptions[0],
  slot: slotOptions[0],
  note: "",
};

const BookCtx = createContext<{ openBook: () => void }>({
  openBook: () => {},
});

export function useBook() {
  return useContext(BookCtx);
}

function persist(key: string, row: Record<string, string>) {
  try {
    const prev = JSON.parse(localStorage.getItem(key) ?? "[]") as unknown[];
    localStorage.setItem(
      key,
      JSON.stringify([...prev, { ...row, at: new Date().toISOString() }]),
    );
  } catch {
    /* ignore quota / private mode */
  }
}

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function SelectField({
  id,
  value,
  onChange,
  options,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-11 w-full items-center justify-between rounded-md border border-line bg-paper px-3 text-left text-sm outline-none transition-[transform,border-color,box-shadow] duration-150 ease-snappy focus-visible:border-ink focus-visible:ring-2 focus-visible:ring-ink/15 active:scale-[0.99]"
        onClick={() => setOpen((v) => !v)}
      >
        <span>{value}</span>
        <ChevronDown
          className={cn(
            "size-4 text-dusk transition-transform duration-200 ease-snappy",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <ul
          role="listbox"
          className="menu-enter absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-line bg-paper py-1 shadow-hard"
        >
          {options.map((item) => (
            <li key={item}>
              <button
                type="button"
                role="option"
                aria-selected={item === value}
                className={cn(
                  "flex min-h-10 w-full items-center px-3 text-left text-sm transition-colors duration-150 ease-snappy hover:bg-kraft",
                  item === value && "bg-kraft font-medium",
                )}
                onClick={() => {
                  onChange(item);
                  setOpen(false);
                }}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function BookForm() {
  const [fields, setFields] = useState<BookFields>(emptyBook);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!fields.name.trim() || !fields.contact.trim()) {
      setError("请填写姓名与联系方式。");
      return;
    }
    persist("chengtang-bookings", fields);
    setSent(true);
    setError("");
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-line bg-kraft px-4 py-5" role="status">
        <p className="text-sm font-medium">已收到。会在一天内回复你。</p>
        <p className="mt-2 text-sm text-stone">
          试听 50 分钟。不合适不收费；若继续上课，试听按半价计。
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <Field id="book-name" label="姓名">
        <Input
          id="book-name"
          value={fields.name}
          autoComplete="name"
          onChange={(e) => setFields({ ...fields, name: e.target.value })}
        />
      </Field>
      <Field id="book-contact" label="微信 / 手机">
        <Input
          id="book-contact"
          value={fields.contact}
          autoComplete="tel"
          onChange={(e) => setFields({ ...fields, contact: e.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="book-subject" label="科目">
          <SelectField
            id="book-subject"
            value={fields.subject}
            onChange={(subject) => setFields({ ...fields, subject })}
            options={subjectOptions}
          />
        </Field>
        <Field id="book-slot" label="时段">
          <SelectField
            id="book-slot"
            value={fields.slot}
            onChange={(slot) => setFields({ ...fields, slot })}
            options={slotOptions}
          />
        </Field>
      </div>
      <Field id="book-note" label="想先说的（选填）">
        <Textarea
          id="book-note"
          rows={3}
          className="min-h-24"
          value={fields.note}
          onChange={(e) => setFields({ ...fields, note: e.target.value })}
        />
      </Field>
      {error ? (
        <p className="text-sm text-clay" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="w-full sm:w-auto">
        提交预约
      </Button>
    </form>
  );
}

export function BookProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [formId, setFormId] = useState(0);

  return (
    <BookCtx.Provider
      value={{
        openBook: () => {
          setFormId((n) => n + 1);
          setOpen(true);
        },
      }}
    >
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>预约试听</DialogTitle>
            <DialogDescription>
              留联系方式即可。试听 50 分钟：不合适不收费，继续则按半价。
            </DialogDescription>
          </DialogHeader>
          <BookForm key={formId} />
        </DialogContent>
      </Dialog>
    </BookCtx.Provider>
  );
}

export function AskForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!question.trim() || !contact.trim()) {
      setError("请填写联系方式与问题。");
      return;
    }
    persist("chengtang-asks", { name, contact, question });
    setSent(true);
    setError("");
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-line bg-kraft px-4 py-5" role="status">
        <p className="text-sm font-medium">问题已记下。</p>
        <p className="mt-2 text-sm text-stone">
          会按收到的顺序回复。着急的话，也可以直接发微信 {site.wechat}。
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="ask-name" label="姓名（选填）">
          <Input
            id="ask-name"
            value={name}
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field id="ask-contact" label="微信 / 邮箱">
          <Input
            id="ask-contact"
            value={contact}
            autoComplete="email"
            onChange={(e) => setContact(e.target.value)}
          />
        </Field>
      </div>
      <Field id="ask-q" label="问题">
        <Textarea
          id="ask-q"
          placeholder="卡住的题、授课方式，或想先了解的事。"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
      </Field>
      {error ? (
        <p className="text-sm text-clay" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit">送出问题</Button>
    </form>
  );
}
