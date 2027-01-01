import {
  getFallbackDailyQuote,
  getTodayShanghaiDate,
  type DailyQuote,
} from "@/lib/daily-quote";

interface ShanbayQuoteResponse {
  content?: string;
  translation?: string;
  author?: string;
  assign_date?: string;
  origin_img_urls?: string[];
}

interface IcibaQuoteResponse {
  content?: string;
  note?: string;
  dateline?: string;
  picture2?: string;
  picture?: string;
}

const REQUEST_TIMEOUT_MS = 2800;

let cachedQuote: DailyQuote | null = null;
let cachedDate: string | null = null;
let inflightPromise: Promise<DailyQuote> | null = null;

async function fetchJsonWithTimeout<T>(url: string): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchFromShanbay(today: string): Promise<DailyQuote | null> {
  const data = await fetchJsonWithTimeout<ShanbayQuoteResponse>(
    "https://apiv3.shanbay.com/weapps/dailyquote/quote",
  );
  const content = data?.content?.trim();
  const translation = data?.translation?.trim();
  if (!content || !translation) return null;

  return {
    content,
    translation,
    author: data?.author?.trim() || null,
    date: data?.assign_date?.trim() || today,
    imageUrl: data?.origin_img_urls?.[0]?.trim() || null,
    source: "shanbay",
  };
}

async function fetchFromIciba(today: string): Promise<DailyQuote | null> {
  const data = await fetchJsonWithTimeout<IcibaQuoteResponse>(
    "https://open.iciba.com/dsapi/",
  );
  const content = data?.content?.trim();
  const translation = data?.note?.trim();
  if (!content || !translation) return null;

  return {
    content,
    translation,
    author: null,
    date: data?.dateline?.trim() || today,
    imageUrl: data?.picture2?.trim() || data?.picture?.trim() || null,
    source: "iciba",
  };
}

/**
 * Fetches today's bilingual quote with process-level daily caching.
 * Priority: Shanbay -> iCIBA -> local deterministic fallback.
 */
export async function getDailyQuote(): Promise<DailyQuote> {
  const today = getTodayShanghaiDate();
  if (cachedQuote && cachedDate === today && cachedQuote.source !== "fallback") {
    return cachedQuote;
  }
  if (inflightPromise) return inflightPromise;

  inflightPromise = (async () => {
    const shanbay = await fetchFromShanbay(today);
    if (shanbay) {
      cachedQuote = shanbay;
      cachedDate = today;
      return shanbay;
    }

    const iciba = await fetchFromIciba(today);
    if (iciba) {
      cachedQuote = iciba;
      cachedDate = today;
      return iciba;
    }

    return getFallbackDailyQuote(today);
  })().finally(() => {
    inflightPromise = null;
  });

  return inflightPromise;
}
