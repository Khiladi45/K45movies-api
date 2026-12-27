import {
  EpisodeLink,
  Info,
  Link,
  Post,
  ProviderContext,
  Stream,
  TextTracks,
} from "./types";

/**
 * NetMirror / CNCVerse engine (site flow).
 *
 * The site asks each visitor to open one advert a day. The app shows the site's
 * own page for that and the user completes it; the site then sets the t_hash_t
 * session cookie, which every request below needs.
 *
 * Endpoints:
 *   GET  {base}/mobile/home?app=1                     -> HTML trays / the advert page
 *   GET  {base}/mobile/[pv|hs/]search.php?s=          -> { searchResult: [{id,t}] }
 *   GET  {base}/mobile/[pv|hs/]post.php?id=           -> title/desc/season/episodes
 *   GET  {base}/mobile/[pv|hs/]episodes.php?s=&series=&page=
 *   GET  {base}/mobile/[pv|hs/]playlist.php?id=&t=&tm= -> [{ sources:[{file,label}], tracks:[] }]
 *   POST {base}/mobile/hs/setting.php  studio=<id>    -> sets `studio` cookie (disney/marvel/pixar/starwars)
 *
 * One session serves every catalog; the `ott` cookie of each request picks it:
 * nf is Netflix, pv Prime, hs Hotstar and dp Disney+ (brand studios add the
 * `studio` cookie on top of ott=dp).
 */

export type NetMirrorOtt = "" | "pv" | "hs";

export interface StudioOptions {
  /** Session scope: nf | pv | hs | dp. Defaults from the prefix. */
  ottCookie?: string;
  /** Server-side studio cookie used by the hs path (disney|marvel|pixar|starwars). */
  studioCookie?: string;
}

// Mirrors what the current NetMirror app (package app.netmirror.netmirrornew)
// sends; the backend stopped trusting the old com.netmirror.app identity.
const MOBILE_UA =
  "Mozilla/5.0 (Linux; Android 13; Pixel 5 Build/TQ3A.230901.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/149.0.7827.91 Safari/537.36 /OS.Gatu v3.0";
// The site shows its advert page only to browsers that carry this app name.
const PAGE_UA =
  "Mozilla/5.0 (Linux; Android 12; RMX2117 Build/SP1A.210812.016; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/147.0.7727.55 Mobile Safari/537.36 /OS.Gatu v3.0";
const APP_PACKAGE = "app.netmirror.netmirrornew";
const SEC_CH_UA = '"Android WebView";v="149", "Chromium";v="149", "Not)A;Brand";v="24"';

/** The site's address for all seven providers. When it changes, edit only this line. */
export const DEFAULT_NET_MIRROR_BASE_URL = "https://net90.cc";

const TIMEOUT = 8000;
const TOKEN_TTL = 12 * 60 * 60 * 1000;
const TRAY_TTL = 15 * 60 * 1000;

/**
 * Where the site sent the user last time: it moves from net<N>.cc to the next.
 * It counts only for the address above that it was found from, so a newer app
 * with a new address there is never held back by an old saved one.
 */
interface MovedBase { from: string; to: string; }
const MOVED_BASE_KEY = "nm_moved_base";
const SITE_ORIGIN = /^https:\/\/net\d+\.cc$/;

export const getNetMirrorBaseUrl = async (
  providerContext?: ProviderContext
): Promise<string> => {
  try {
    const override = await providerContext?.kvStore?.get<string>("baseUrlOverride");
    const baseUrl = override?.trim().replace(/\/+$/, "");
    if (baseUrl && /^https?:\/\//i.test(baseUrl) && !/^https?:\/\/net52\.cc$/i.test(baseUrl)) {
      return baseUrl;
    }
    const moved = await providerContext?.kvStore?.get<MovedBase>(MOVED_BASE_KEY);
    if (moved?.from === DEFAULT_NET_MIRROR_BASE_URL && SITE_ORIGIN.test(moved.to)) {
      return moved.to;
    }
  } catch {}
  return DEFAULT_NET_MIRROR_BASE_URL;
};

export const getNetMirrorMobileHeaders = (baseUrl: string, cookieStr?: string) => {
  const headers: Record<string, string> = {
    "User-Agent": MOBILE_UA,
    Referer: `${baseUrl}/mobile/home?app=1`,
    Accept: "*/*",
    "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
    "X-Requested-With": APP_PACKAGE,
    "sec-ch-ua": SEC_CH_UA,
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Android"',
    "Sec-Fetch-Dest": "empty",
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Site": "same-origin",
  };
  if (cookieStr) headers["Cookie"] = cookieStr;
  return headers;
};

/**
 * Headers for HLS (.m3u8 / segment) requests. The CNCVerse player interceptor
 * replaces the whole Cookie header with just `hd=on` on playlist requests; the
 * session is already carried in the `in=` query parameter of every HLS URL.
 */
export const getNetMirrorHlsHeaders = (baseUrl: string): Record<string, string> => ({
  "User-Agent": MOBILE_UA,
  Referer: `${baseUrl}/`,
  Cookie: "hd=on",
});

const prefixToOtt = (prefix: NetMirrorOtt | string): string =>
  prefix === "pv" ? "pv" : prefix === "hs" ? "hs" : "nf";

const resolveUrl = (value: string, base: string): string => {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("//")) return `https:${value}`;
  try {
    if (value.startsWith("/")) {
      const origin = base.match(/^https?:\/\/[^/]+/)?.[0] || base;
      return origin + value;
    }
    const dir = base.replace(/[?#].*$/, "").replace(/\/[^/]*$/, "/");
    return dir + value.replace(/^\.\//, "");
  } catch {
    return value;
  }
};

const usableSessionToken = (value: unknown): string | undefined => {
  if (typeof value !== "string" || !value.trim()) return undefined;
  let token = value.trim();
  try {
    token = decodeURIComponent(token);
  } catch {}
  if (token.includes("::99")) return undefined;
  const timestamp = token.split("::")[2];
  if (timestamp && /^\d{10}$/.test(timestamp) &&
      Date.now() / 1000 - Number(timestamp) >= 43200) return undefined;
  return token;
};

interface CachedToken { token: string; ts: number; baseUrl: string; }

/** kvStore key of the one session token shared by every NetMirror provider. */
const SESSION_KEY = "t_hash_t_shared";

/**
 * When the advert page may open: "now" for a title or a provider's home that the
 * user opened, "never" for searches and background work.
 */
type Ask = "now" | "never";
/** Long enough that an automatic retry does not reopen what the user closed. */
const ASK_AGAIN = 15 * 1000;

const savedToken = async (
  { kvStore }: ProviderContext,
  baseUrl: string
): Promise<string | undefined> => {
  try {
    const manual = usableSessionToken(await kvStore?.get<string>("t_hash_t"));
    if (manual) return manual;
    const cached = await kvStore?.get<CachedToken>(SESSION_KEY);
    if (cached?.baseUrl === baseUrl && Date.now() - cached.ts < TOKEN_TTL) {
      return usableSessionToken(cached.token);
    }
  } catch {}
  return undefined;
};

/**
 * Shows the site's advert page and waits for the user to complete it. The app
 * shares one window and its answer between all seven providers.
 */
const askUserForSession = async (
  providerContext: ProviderContext,
  baseUrl: string,
  ask: Ask,
  rejectedCookie?: string
): Promise<string | undefined> => {
  let result: any;
  try {
    result = await providerContext.openWebView(`${baseUrl}/mobile/home?app=1`, {
      title: "Open today's advert",
      description:
        "This site asks for one advert a day. Tap its button, keep the advert open in your browser for 20 seconds, then come back here.",
      userAgent: PAGE_UA,
      waitForCookie: "t_hash_t",
      blockedText: "We Need Support",
      openLinksInBrowser: true,
      timeoutMs: 300000,
      reuseMs: TOKEN_TTL,
      askAgainMs: ASK_AGAIN,
      rejectedCookie,
    });
  } catch (err: any) {
    console.log("Advert page closed:", err?.message || err);
    return undefined;
  }
  const token = usableSessionToken(result?.cookieMap?.t_hash_t);
  if (!token) return undefined;

  const landed = String(result.url || "").match(/^https?:\/\/[^/]+/)?.[0] || "";
  const moved = SITE_ORIGIN.test(landed) && landed !== baseUrl;
  try {
    if (moved) await providerContext.kvStore?.set(MOVED_BASE_KEY, {
      from: DEFAULT_NET_MIRROR_BASE_URL,
      to: landed,
    });
    await providerContext.kvStore?.set(SESSION_KEY, {
      token,
      ts: Date.now(),
      baseUrl: moved ? landed : baseUrl,
    });
  } catch {}
  return token;
};

const hasSession = (cookies: string) => /(?:^|; )t_hash_t=[^;]+/.test(cookies);

class AdvertNeededError extends Error {
  constructor() {
    super("The site needs today's advert first. Try again, then open the advert on the page that appears.");
    this.name = "AdvertNeededError";
  }
}

/** The Cookie header of a request; without t_hash_t when there is no session. */
export const getNetMirrorCookie = async (
  providerContext: ProviderContext,
  ott: NetMirrorOtt,
  ask: Ask,
  options?: StudioOptions,
  rejectedCookies = ""
): Promise<string> => {
  const baseUrl = await getNetMirrorBaseUrl(providerContext);
  const rejected = rejectedCookies.match(/(?:^|; )t_hash_t=([^;]+)/)?.[1];
  let token = await savedToken(providerContext, baseUrl);
  if (token && token === rejected) token = undefined;
  if (!token && ask !== "never") {
    token = await askUserForSession(providerContext, baseUrl, ask, rejected);
  }
  return [
    token ? `t_hash_t=${token}` : "",
    "hd=on",
    `ott=${options?.ottCookie || prefixToOtt(ott)}`,
    options?.studioCookie ? `studio=${options.studioCookie}` : "",
  ].filter(Boolean).join("; ");
};

/**
 * Runs `request` with the user's session. `request` returns undefined when the
 * site no longer accepts it; the user is then asked once more.
 */
const withSession = async <T>(
  args: EngineArgs,
  ask: Ask,
  request: (cookies: string, baseUrl: string) => Promise<T | undefined>
): Promise<T> => {
  let rejected = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const cookies = await getNetMirrorCookie(
      args.providerContext, args.prefix, ask, args.studio, rejected
    );
    if (!hasSession(cookies)) break;
    if (args.signal?.aborted) throw new Error("canceled");
    // Read after asking: the site may have moved.
    const value = await request(cookies, await getNetMirrorBaseUrl(args.providerContext));
    if (value !== undefined) return value;
    rejected = cookies;
  }
  throw new AdvertNeededError();
};

const isInvalidUser = (data: any) =>
  data?.status === "n" && /invalid user/i.test(String(data?.error || ""));

/** Whether a session is ready. Used at launch, so it never opens the page. */
export const hasNetMirrorSession = async (
  providerContext: ProviderContext
): Promise<boolean> =>
  Boolean(await savedToken(providerContext, await getNetMirrorBaseUrl(providerContext)));

export const resolveNewTvApiBase = async (
  providerContext: ProviderContext
): Promise<string> => {
  const { axios, kvStore } = providerContext;
  try {
    const cached = await kvStore?.get<{ apiBase: string; ts: number }>("newtv_api_base");
    if (cached && cached.apiBase && Date.now() - cached.ts < 86400000) return cached.apiBase;
  } catch {}

  const domains = [
    "https://mobiledetects.com", "https://mobiledetect.app", "https://mobidetect.art",
    "https://mobidetect.cc", "https://mobidetect.shop", "https://mobidetects.top",
  ];
  for (const domain of domains) {
    try {
      const res = await axios.get(`${domain}/checknewtv.php`, {
        headers: {
          "X-Requested-With": "NetmirrorNewTV v1.0",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:136.0) Gecko/20100101 Firefox/136.0 /OS.GatuNewTV v1.0",
          Accept: "application/json, text/plain, */*",
        },
        timeout: 4000,
      });
      const tokenHash = res.data?.token_hash;
      if (tokenHash) {
        const decoded =
          typeof atob === "function"
            ? atob(tokenHash)
            : Buffer.from(tokenHash, "base64").toString("utf-8");
        const apiBase = decoded.trim().replace(/\/+$/, "");
        if (apiBase.startsWith("http")) {
          try {
            await kvStore?.set("newtv_api_base", { apiBase, ts: Date.now() });
          } catch {}
          return apiBase;
        }
      }
    } catch {}
  }
  return "https://tv.imgcdn.kim";
};

export const getPosterUrl = (id: string, prefix: NetMirrorOtt): string => {
  if (prefix === "pv") {
    return id.length > 10
      ? `https://imgcdn.kim/pv/v/350/${id}.jpg`
      : `https://imgcdn.kim/pv/v/${id}.jpg`;
  }
  if (prefix === "hs") return `https://imgcdn.kim/hs/v/166/${id}.jpg`;
  return `https://imgcdn.kim/poster/v/${id}.jpg`;
};

export const getEpisodePosterUrl = (id: string, prefix: NetMirrorOtt): string => {
  if (prefix === "pv") return `https://imgcdn.kim/pvepimg/${id}.jpg`;
  if (prefix === "hs") return `https://imgcdn.kim/hsepimg/${id}.jpg`;
  return `https://imgcdn.kim/epimg/150/${id}.jpg`;
};

interface EngineArgs {
  providerContext: ProviderContext;
  signal?: AbortSignal;
  prefix: NetMirrorOtt;
  providerValue?: string;
  studio?: StudioOptions;
}

const pathFor = (prefix: NetMirrorOtt) => (prefix ? `${prefix}/` : "");

export const netMirrorSearch = async ({
  searchQuery,
  page,
  prefix,
  signal,
  providerContext,
  studio,
}: {
  searchQuery: string;
  page: number;
  prefix: NetMirrorOtt;
  providerValue?: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
  studio?: StudioOptions;
}): Promise<Post[]> => {
  try {
    if (page > 1) return [];
    const { axios } = providerContext;
    const query = searchQuery?.trim();
    if (!query) return [];

    const data = await withSession(
      { providerContext, prefix, signal, studio },
      "never",
      async (cookies, baseUrl) => {
        const t = Math.round(Date.now() / 1000);
        const url = `${baseUrl}/mobile/${pathFor(prefix)}search.php?s=${encodeURIComponent(query)}&t=${t}`;
        const res = await axios.get(url, {
          signal,
          headers: getNetMirrorMobileHeaders(baseUrl, cookies),
          timeout: TIMEOUT,
        });
        return isInvalidUser(res.data) ? undefined : res.data || {};
      }
    );

    // With nothing found the site lists its own top searches instead.
    if (data.status === "n" && /top searches/i.test(data.head || "")) return [];
    const results = data.searchResult || [];
    return results
      .filter((item: any) => item?.id)
      .map((item: any) => {
        const id = String(item.id);
        const title = item?.t || `ID: ${id}`;
        return {
          title,
          link: `${id}|${prefix}|${encodeURIComponent(title)}`,
          image: getPosterUrl(id, prefix),
          tag: item?.y || (item?.r && item.r !== "Series" ? item.r : undefined),
          aspectRatio: prefix === "pv" ? 16 / 9 : undefined,
        };
      });
  } catch (err) {
    if (err instanceof AdvertNeededError) return [];
    console.error(`netMirrorSearch error [${prefix}]:`, err);
    return [];
  }
};

interface HomeTrayItem { id: string; image: string; alt?: string; }
interface HomeTray { title: string; items: HomeTrayItem[]; }

const homeTrayCache = new Map<string, { trays: HomeTray[]; timestamp: number }>();
const titleCache = new Map<string, string>();

/**
 * Home tray items carry no title, so each one costs a post.php call. Titles
 * never change, so keep them across app restarts: rows then render at once.
 */
const SAVED_TITLES_KEY = "nm_titles_v1";
const SAVED_TITLES_MAX = 4000;
let savedTitles: Map<string, string> | null = null;
let savedTitlesLoad: Promise<Map<string, string>> | null = null;
const savedTitleKey = (prefix: NetMirrorOtt, id: string) => `${prefix || "nf"}:${id}`;

const loadSavedTitles = (providerContext: ProviderContext): Promise<Map<string, string>> => {
  if (savedTitles) return Promise.resolve(savedTitles);
  if (!savedTitlesLoad) {
    savedTitlesLoad = (async () => {
      let entries: [string, string][] = [];
      try {
        const raw = await providerContext.kvStore?.get<Record<string, string>>(SAVED_TITLES_KEY);
        if (raw && typeof raw === "object") entries = Object.entries(raw);
      } catch {}
      savedTitles = new Map(entries);
      return savedTitles;
    })();
  }
  return savedTitlesLoad;
};

const persistSavedTitles = async (providerContext: ProviderContext) => {
  if (!savedTitles) return;
  while (savedTitles.size > SAVED_TITLES_MAX) {
    const oldest = savedTitles.keys().next().value;
    if (oldest === undefined) break;
    savedTitles.delete(oldest);
  }
  try {
    await providerContext.kvStore?.set(SAVED_TITLES_KEY, Object.fromEntries(savedTitles));
  } catch {}
};

const homeScopeKey = (baseUrl: string, prefix: NetMirrorOtt, studio?: StudioOptions) =>
  `${baseUrl}:${studio?.ottCookie || prefixToOtt(prefix)}:${studio?.studioCookie || ""}`;

const studioSpotlights: Record<string, string> = {
  disney: "pv",
  pixar: "pixar",
  starwars: "starwars",
  marvel: "marvel",
};

const parseHtmlTrays = (html: string, cheerio: any): HomeTray[] => {
  const trays: HomeTray[] = [];
  if (!html || typeof html !== "string") return trays;

  if (cheerio && typeof cheerio.load === "function") {
    try {
      const $ = cheerio.load(html);
      $(".tray-container").each((_i: number, el: any) => {
        const title = $(el).find("h2").first().text().trim();
        const items: HomeTrayItem[] = [];
        $(el).find("article").each((_j: number, art: any) => {
          const a = $(art).find("a[data-post]").first();
          const id = a.attr("data-post") || $(art).attr("data-post");
          const img = $(art).find("img").attr("data-src") || $(art).find("img").attr("src");
          const alt = $(art).find("img").attr("alt") || "";
          if (id) items.push({ id, image: img || "", alt });
        });
        if (title && items.length > 0) trays.push({ title, items });
      });
      $("#top10, .top10").each((_i: number, el: any) => {
        const title = $(el).find("span").first().text().trim() || "Top 10 Today";
        const items: HomeTrayItem[] = [];
        $(el).find(".top10-post, article").each((_j: number, art: any) => {
          const a = $(art).find("a[data-post]").first();
          const id = a.attr("data-post") || $(art).attr("data-post");
          const poster = $(art).find("img").last();
          const img = poster.attr("data-src") || poster.attr("src");
          if (id) items.push({ id, image: img || "", alt: "" });
        });
        if (title && items.length > 0 &&
            !trays.some((t) => t.title.toLowerCase() === title.toLowerCase())) {
          trays.push({ title, items });
        }
      });
      if (trays.length > 0) return trays;
    } catch {}
  }

  const sections = html.split(/class="[^"]*tray-container[^"]*"/);
  for (let i = 1; i < sections.length; i++) {
    const sec = sections[i];
    const title = sec.match(/<h2[^>]*>([^<]+)<\/h2>/)?.[1]?.trim() || "";
    const items: HomeTrayItem[] = [];
    for (const art of sec.match(/<article[\s\S]*?<\/article>/g) || []) {
      const id = art.match(/data-post="([^"]+)"/)?.[1];
      const img = art.match(/data-src="([^"]+)"/)?.[1] || art.match(/src="([^"]+)"/)?.[1] || "";
      const alt = art.match(/alt="([^"]*)"/)?.[1] || "";
      if (id) items.push({ id, image: img, alt });
    }
    if (title && items.length > 0 &&
        !trays.some((t) => t.title.toLowerCase() === title.toLowerCase())) {
      trays.push({ title, items });
    }
  }
  return trays;
};

/**
 * Home rows are kept on the device, so a provider's home page renders at once
 * even when the shared session has expired. Stale rows are refreshed in the
 * background while there is a session.
 */
const SAVED_HOME_PREFIX = "nm_home_v1:";
const SAVED_HOME_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const homeRefreshes = new Map<string, Promise<HomeTray[]>>();

const refreshHomeTrays = (
  providerContext: ProviderContext,
  prefix: NetMirrorOtt,
  studio: StudioOptions | undefined,
  baseUrl: string,
  cacheKey: string,
  ask: Ask,
  signal?: AbortSignal
): Promise<HomeTray[]> => {
  let promise = homeRefreshes.get(cacheKey);
  if (!promise) {
    promise = fetchHomeTrays(providerContext, prefix, studio, cacheKey, ask, signal)
      .then(async (trays) => {
        try {
          await providerContext.kvStore?.set(SAVED_HOME_PREFIX + cacheKey, {
            trays,
            timestamp: Date.now(),
          });
        } catch {}
        return trays;
      })
      .finally(() => homeRefreshes.delete(cacheKey));
    homeRefreshes.set(cacheKey, promise);
  }
  return promise;
};

export const getCachedHomeTrays = async (
  providerContext: ProviderContext,
  prefix: NetMirrorOtt,
  studio?: StudioOptions,
  signal?: AbortSignal
): Promise<HomeTray[]> => {
  const baseUrl = await getNetMirrorBaseUrl(providerContext);
  const cacheKey = homeScopeKey(baseUrl, prefix, studio);
  let cached = homeTrayCache.get(cacheKey);
  if (!cached) {
    try {
      const saved = await providerContext.kvStore?.get<{ trays: HomeTray[]; timestamp: number }>(
        SAVED_HOME_PREFIX + cacheKey
      );
      if (saved && Array.isArray(saved.trays) && saved.trays.length &&
          Date.now() - saved.timestamp < SAVED_HOME_MAX_AGE) {
        cached = saved;
        homeTrayCache.set(cacheKey, saved);
      }
    } catch {}
  }
  if (cached) {
    if (Date.now() - cached.timestamp >= TRAY_TTL) {
      // Not tied to the caller's signal: leaving the screen must not waste it.
      refreshHomeTrays(providerContext, prefix, studio, baseUrl, cacheKey, "never").catch(() => {});
    }
    return cached.trays;
  }
  return refreshHomeTrays(providerContext, prefix, studio, baseUrl, cacheKey, "now", signal);
};

const fetchHomeTrays = async (
  providerContext: ProviderContext,
  prefix: NetMirrorOtt,
  studio: StudioOptions | undefined,
  cacheKey: string,
  ask: Ask,
  signal?: AbortSignal
): Promise<HomeTray[]> => {
  const ottCookie = studio?.ottCookie || prefixToOtt(prefix);
  const { axios, cheerio } = providerContext;
  const fetchHome = async (cookies: string, baseUrl: string) => {
    const res = await axios.get(`${baseUrl}/mobile/home?app=1`, {
      signal,
      withCredentials: false,
      headers: {
        ...getNetMirrorMobileHeaders(baseUrl, cookies),
        "Cache-Control": "no-cache",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
        "X-Requested-With": "XMLHttpRequest",
        Referer: `${baseUrl}/mobile/home?app=1`,
      },
      timeout: 10000,
    });
    const html = typeof res.data === "string" ? res.data : "";
    const isAdvertPage = html.includes("data-addhash") && !parseHtmlTrays(html, cheerio).length;
    return isAdvertPage ? undefined : html;
  };

  {
    const html = await withSession({ providerContext, prefix, signal, studio }, ask, fetchHome);
    // The home endpoint can return Netflix even with a session cookie. The
    // poster paths identify the OTT, and the spotlight identifies each studio.
    const spotlight = html.match(/\/mobile\/img\/(pv|pixar|starwars|marvel)-bg\.jpg\b/i)?.[1];
    const expectedSpotlight = studio?.studioCookie && studioSpotlights[studio.studioCookie];
    if ((expectedSpotlight && spotlight !== expectedSpotlight) ||
        (ottCookie === "hs" && spotlight)) {
      throw new Error("The catalog response did not match this studio. Try again.");
    }
    const posterScope = prefix || "nf";
    const trays = parseHtmlTrays(html, cheerio).flatMap(({ title, items }) => {
      const scopedItems = items.filter(({ image }) =>
        image.startsWith(`https://imgcdn.kim/${posterScope}/`) ||
        image.startsWith(`//imgcdn.kim/${posterScope}/`)
      );
      return scopedItems.length ? [{ title, items: scopedItems }] : [];
    });
    if (!trays.length) {
      throw new Error("The catalog response did not match this provider. Try again.");
    }
    homeTrayCache.set(cacheKey, { trays, timestamp: Date.now() });
    return trays;
  }
};

export const netMirrorGetPosts = async ({
  filter,
  page,
  prefix,
  signal,
  providerContext,
  studio,
}: {
  filter: string;
  page: number;
  prefix: NetMirrorOtt;
  providerValue?: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
  studio?: StudioOptions;
}): Promise<Post[]> => {
  try {
    if (page > 1) return [];
    const { axios } = providerContext;
    const prefixPath = pathFor(prefix);
    const t = Math.round(Date.now() / 1000);
    const cleanFilter = (filter || "").trim().toLowerCase();
    const trays = await getCachedHomeTrays(providerContext, prefix, studio, signal);
    const baseUrl = await getNetMirrorBaseUrl(providerContext);
    const matchedTray = trays.find((tray) => tray.title.toLowerCase() === cleanFilter);
    if (!matchedTray) return [];

    const cookies = await getNetMirrorCookie(providerContext, prefix, "never", studio);
    const saved = await loadSavedTitles(providerContext);
    let learned = 0;
    const posts = await Promise.all(matchedTray.items.map(async ({ id, alt, image }) => {
      const titleKey = `${homeScopeKey(baseUrl, prefix, studio)}:${id}`;
      const persistKey = savedTitleKey(prefix, id);
      let title = titleCache.get(titleKey) || saved.get(persistKey) || alt?.trim();
      if (!title) {
        try {
          const { data } = await axios.get(
            `${baseUrl}/mobile/${prefixPath}post.php?id=${encodeURIComponent(id)}&t=${t}`,
            { signal, withCredentials: false, headers: getNetMirrorMobileHeaders(baseUrl, cookies), timeout: 6000 }
          );
          title = typeof data?.title === "string" ? data.title.trim() : "";
          if (title) {
            saved.set(persistKey, title);
            learned++;
          }
        } catch {}
      }
      if (title) titleCache.set(titleKey, title);
      if (!title) return null;
      return {
        title,
        link: `${id}|${prefix}|${encodeURIComponent(title)}`,
        image: resolveUrl(image, baseUrl),
        aspectRatio: prefix === "pv" ? 16 / 9 : undefined,
      };
    }));
    if (learned > 0) await persistSavedTitles(providerContext);
    return posts.filter((post) => post !== null);
  } catch (err) {
    console.error(`netMirrorGetPosts error [${prefix}]:`, err);
    return [];
  }
};

export const netMirrorGetMeta = async ({
  link,
  prefix: defaultPrefix,
  providerContext,
  studio,
}: {
  link: string;
  prefix: NetMirrorOtt;
  providerContext: ProviderContext;
  studio?: StudioOptions;
}): Promise<Info> => {
  const { axios } = providerContext;

  let id = "";
  let prefix: NetMirrorOtt = defaultPrefix;
  let titleFromLink = "";

  if (link.includes("|")) {
    const parts = link.split("|");
    id = parts[0];
    prefix = (parts[1] as NetMirrorOtt) || defaultPrefix;
    if (parts[2]) {
      try {
        titleFromLink = decodeURIComponent(parts[2]);
      } catch {
        titleFromLink = parts[2];
      }
    }
  } else if (link.includes("id=")) {
    id = link.split("id=")[1].split("&")[0];
    if (link.includes("title=")) {
      titleFromLink = decodeURIComponent(link.split("title=")[1].split("&")[0]);
    }
  } else {
    id = link;
  }

  const prefixPath = pathFor(prefix);
  const t = Math.round(Date.now() / 1000);

  let title = titleFromLink;
  let synopsis = "";
  const image = getPosterUrl(id, prefix);
  const poster = prefix === "pv" ? `https://imgcdn.kim/pv/v/350/${id}.jpg` : undefined;
  let cast: string[] = [];
  const tags: string[] = [];
  let imdbId = "";
  let type = "movie";
  const linkList: Link[] = [];

  try {
    const data = await withSession(
      { providerContext, prefix, studio },
      "now",
      async (cookies, baseUrl) => {
        const res = await axios.get(
          `${baseUrl}/mobile/${prefixPath}post.php?id=${id}&t=${t}`,
          { headers: getNetMirrorMobileHeaders(baseUrl, cookies), timeout: TIMEOUT }
        );
        return isInvalidUser(res.data) ? undefined : res.data || null;
      }
    );

    if (data) {
      title = data.title || title;
      synopsis = data.desc || "";
      if (data.year) tags.push(String(data.year));
      if (typeof data.genre === "string") {
        data.genre.split(",").forEach((g: string) => {
          const trimmed = g.trim();
          if (trimmed) tags.push(trimmed);
        });
      }
      if (typeof data.match === "string" && data.match.includes("IMDb")) tags.push(data.match);
      if (typeof data.cast === "string") {
        cast = data.cast.split(",").map((c: string) => c.trim()).filter(Boolean);
      }

      const hasActualEpisodes =
        Array.isArray(data.episodes) && data.episodes.some((ep: any) => ep?.id);

      if (Array.isArray(data.season) && data.season.length > 0) {
        type = "series";
        data.season.forEach((s: any) => {
          const sNum = String(s.s || s.name || "1").replace(/[^0-9]/g, "") || "1";
          linkList.push({
            title: `Season ${s.s || s.name || "1"}`,
            episodesLink: `${s.id}|${id}|${prefix}|${encodeURIComponent(title)}|${sNum}`,
          });
        });
      } else if (hasActualEpisodes) {
        type = "series";
        linkList.push({
          title: "Season 1",
          episodesLink: `${id}|${id}|${prefix}|${encodeURIComponent(title)}|1`,
        });
      }
    }
  } catch (err) {
    if (err instanceof AdvertNeededError) throw err;
    console.error(`netMirrorGetMeta post.php error [${prefix}]:`, err);
  }

  if (linkList.length === 0) {
    linkList.push({
      title: title || "Movie",
      directLinks: [
        {
          title: title || "Movie",
          link: `${id}|${prefix}|${encodeURIComponent(title)}`,
          type: "movie",
        },
      ],
    });
  }

  return {
    title: title || "Unknown Title",
    synopsis: synopsis || "",
    image,
    poster,
    imdbId,
    type,
    cast: cast.length > 0 ? cast : undefined,
    tags: tags.length > 0 ? tags : undefined,
    linkList,
  };
};

export const netMirrorGetEpisodes = async ({
  seasonId,
  prefix: defaultPrefix,
  signal,
  providerContext,
  studio,
}: {
  seasonId: string;
  prefix: NetMirrorOtt;
  signal?: AbortSignal;
  providerContext: ProviderContext;
  studio?: StudioOptions;
}): Promise<EpisodeLink[]> => {
  const { axios } = providerContext;
  const t = Math.round(Date.now() / 1000);

  let sid = seasonId;
  let seriesId = seasonId;
  let prefix = defaultPrefix;
  let seriesTitle = "";
  let seasonNumber = 1;

  if (seasonId.includes("|")) {
    const parts = seasonId.split("|");
    sid = parts[0];
    seriesId = parts[1] || sid;
    prefix = (parts[2] as NetMirrorOtt) || defaultPrefix;
    if (parts[3]) {
      try {
        seriesTitle = decodeURIComponent(parts[3]);
      } catch {
        seriesTitle = parts[3];
      }
    }
    if (parts[4]) seasonNumber = parseInt(parts[4], 10) || 1;
  }

  const cookies = await getNetMirrorCookie(providerContext, prefix, "now", studio);
  if (!hasSession(cookies)) throw new AdvertNeededError();
  const baseUrl = await getNetMirrorBaseUrl(providerContext);
  const prefixPath = pathFor(prefix);
  const episodeList: EpisodeLink[] = [];

  let page = 1;
  let hasMorePages = true;
  while (hasMorePages && page <= 20) {
    try {
      const res = await axios.get(
        `${baseUrl}/mobile/${prefixPath}episodes.php?s=${sid}&series=${seriesId}&t=${t}&page=${page}`,
        { signal, headers: getNetMirrorMobileHeaders(baseUrl, cookies), timeout: TIMEOUT }
      );
      const data = res.data;
      const episodes = Array.isArray(data?.episodes) ? data.episodes : [];
      if (episodes.length === 0) break;

      episodes.forEach((episode: any) => {
        if (!episode?.id) return;
        const epNum =
          String(episode?.ep || "").replace(/[^0-9]/g, "").trim() ||
          `${episodeList.length + 1}`;
        const sNum =
          String(episode?.s || "").replace(/[^0-9]/g, "").trim() || `${seasonNumber}`;
        const epTitle = episode?.t ? `Episode ${epNum}: ${episode.t}` : `Episode ${epNum}`;
        episodeList.push({
          title: epTitle,
          link: `${episode.id}|${prefix}|${encodeURIComponent(seriesTitle)}|${sNum}|${epNum}`,
          description: episode?.ep_desc || undefined,
          image: getEpisodePosterUrl(episode.id, prefix),
        });
      });

      if (data?.nextPageShow && data.nextPageShow > 0) page++;
      else hasMorePages = false;
    } catch (err) {
      console.error(`netMirrorGetEpisodes error [${prefix}]:`, err);
      break;
    }
  }

  if (episodeList.length === 0 && sid) {
    episodeList.push({
      title: "Episode 1",
      link: `${sid}|${prefix}|${encodeURIComponent(seriesTitle)}|${seasonNumber}|1`,
      image: getEpisodePosterUrl(sid, prefix),
    });
  }

  return episodeList;
};

const subtitlesFromTracks = (tracks: any[]): TextTracks => {
  const subtitles: TextTracks = [];
  for (const track of tracks || []) {
    let uri = track?.file || "";
    if (!uri) continue;
    if (uri.startsWith("//")) uri = `https:${uri}`;
    const isVtt = /\.vtt$/i.test(uri);
    subtitles.push({
      title: track?.label || "Subtitle",
      language: track?.label || "Unknown",
      type: isVtt ? "text/vtt" : "application/x-subrip",
      uri,
    });
  }
  return subtitles;
};

const looksAbusive = (text: string) =>
  text.includes("220884") || text.includes("Only Valid Users Allowed");

const fetchPlaylist = async (
  axios: any,
  baseUrl: string,
  prefix: NetMirrorOtt,
  id: string,
  title: string,
  cookies: string,
  signal?: AbortSignal
): Promise<any> => {
  const tm = Math.round(Date.now() / 1000);
  const urls = [
    `${baseUrl}/mobile/${pathFor(prefix)}playlist.php?id=${id}&t=${encodeURIComponent(title || "Title")}&tm=${tm}`,
    `${baseUrl}/mobile/playlist.php?id=${id}&t=${encodeURIComponent(title || "Title")}&tm=${tm}`,
  ];
  for (const url of urls) {
    try {
      const res = await axios.get(url, {
        signal,
        headers: getNetMirrorMobileHeaders(baseUrl, cookies),
        timeout: TIMEOUT,
      });
      const data = Array.isArray(res.data) ? res.data[0] : res.data;
      if (data && Array.isArray(data.sources) && data.sources.length > 0) return data;
    } catch {}
  }
  return null;
};

export const netMirrorGetStream = async ({
  id: rawId,
  type,
  prefix: defaultPrefix,
  signal,
  providerContext,
  studio,
}: {
  id: string;
  type?: string;
  prefix: NetMirrorOtt;
  signal?: AbortSignal;
  providerContext: ProviderContext;
  isDownload?: boolean;
  studio?: StudioOptions;
}): Promise<Stream[]> => {
  const { axios } = providerContext;

  let id = rawId;
  let prefix = defaultPrefix;
  let title = "";

  if (rawId.includes("|")) {
    const parts = rawId.split("|");
    id = parts[0];
    prefix = (parts[1] as NetMirrorOtt) || defaultPrefix;
    if (parts[2]) {
      try {
        title = decodeURIComponent(parts[2]);
      } catch {
        title = parts[2];
      }
    }
  }

  const serverName = prefix === "pv" ? "Prime Video" : prefix === "hs" ? "Disney+/Hotstar" : "Netflix";
  const streamLinks: Stream[] = [];

  if (!title) {
    const baseUrl = await getNetMirrorBaseUrl(providerContext);
    const cachedTitle = titleCache.get(`${homeScopeKey(baseUrl, prefix, studio)}:${id}`);
    if (cachedTitle) title = cachedTitle;
  }

  /** undefined when the site did not accept the session. */
  const buildStreams = async (
    cookies: string,
    baseUrl: string
  ): Promise<Stream[] | undefined> => {
    const playlist = await fetchPlaylist(axios, baseUrl, prefix, id, title, cookies, signal);
    if (!playlist) return [];

    const subtitles = subtitlesFromTracks(playlist.tracks);
    const headers = getNetMirrorHlsHeaders(baseUrl);

    const streams: Stream[] = [];
    let refused = false;
    const seen = new Set<string>();
    const push = (link: string, quality: Stream["quality"], server: string) => {
      if (!link || looksAbusive(link) || seen.has(link)) return;
      seen.add(link);
      streams.push({
        server,
        link,
        type: "m3u8",
        quality,
        subtitles: subtitles.length > 0 ? subtitles : undefined,
        headers,
      });
    };

    // Like CNCVerse, hand the playlist's own HLS URLs straight to the player
    // (it picks variants itself) instead of downloading every master first,
    // which cost ~1s per source before playback could start.
    for (const source of playlist.sources) {
      const rawFile = source?.file;
      if (!rawFile) continue;
      // in=unknown means the server did not accept the session: these URLs
      // only serve the 220884 teaser, so the user has to open the advert again.
      if (/[?&]in=unknown\b/i.test(rawFile)) {
        refused = true;
        continue;
      }
      const sourceUrl = resolveUrl(rawFile, baseUrl);
      const quality: Stream["quality"] =
        (rawFile.match(/[?&]q=(\d{3,4})p/)?.[1] as Stream["quality"]) ||
        (/full\s*hd|1080/i.test(source?.label || "") ? "1080" :
         /mid|720/i.test(source?.label || "") ? "720" :
         /low|480/i.test(source?.label || "") ? "480" : "1080");
      const label = String(source?.label || "Auto").trim() || "Auto";
      push(sourceUrl, quality, `${serverName} ${label}`);
    }
    return streams.length === 0 && refused ? undefined : streams;
  };

  try {
    streamLinks.push(
      ...(await withSession({ providerContext, prefix, signal, studio }, "now", buildStreams))
    );
  } catch (err) {
    if (err instanceof AdvertNeededError) throw err;
    console.log(`NetMirror playlist flow failed for ${id}:`, err);
  }

  streamLinks.sort((a, b) => {
    const qA = parseInt(a.quality || "0", 10);
    const qB = parseInt(b.quality || "0", 10);
    return qB - qA;
  });

  return streamLinks;
};
