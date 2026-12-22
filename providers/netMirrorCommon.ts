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
 * Live-verified endpoints (2026-11-13):
 *   GET  {base}/mobile/home?app=1                     -> HTML trays / ad-verification form
 *   POST {base}/mobile/verify2.php  verify=<addhash>  -> sets t_hash_t after ~25s
 *   GET  {base}/mobile/[pv|hs/]search.php?s=          -> { searchResult: [{id,t}] }
 *   GET  {base}/mobile/[pv|hs/]post.php?id=           -> title/desc/season/episodes
 *   GET  {base}/mobile/[pv|hs/]episodes.php?s=&series=&page=
 *   GET  {base}/mobile/[pv|hs/]playlist.php?id=&t=&tm= -> [{ sources:[{file,label}], tracks:[] }]
 *   POST {base}/mobile/hs/setting.php  studio=<id>    -> sets `studio` cookie (disney/marvel/pixar/starwars)
 *
 * Sessions are scoped by the `ott` cookie: a token unlocked with ott=nf plays
 * Netflix, ott=pv plays Prime, ott=hs plays Hotstar and ott=dp plays Disney+
 * (brand studios add the `studio` cookie on top of ott=dp).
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
const UNLOCK_UA =
  "Mozilla/5.0 (Linux; Android 12; RMX2117 Build/SP1A.210812.016; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/147.0.7727.55 Mobile Safari/537.36 /OS.Gatu v3.0";
const APP_PACKAGE = "app.netmirror.netmirrornew";
const SEC_CH_UA = '"Android WebView";v="149", "Chromium";v="149", "Not)A;Brand";v="24"';

export const DEFAULT_NET_MIRROR_BASE_URL = "https://net89.cc";

const TIMEOUT = 8000;
const TOKEN_TTL = 12 * 60 * 60 * 1000;
const TOKEN_REFRESH_AFTER = 10 * 60 * 60 * 1000;
const TRAY_TTL = 15 * 60 * 1000;

export const getNetMirrorBaseUrl = async (
  providerContext?: ProviderContext
): Promise<string> => {
  try {
    const override = await providerContext?.kvStore?.get<string>("baseUrlOverride");
    const baseUrl = override?.trim().replace(/\/+$/, "");
    if (baseUrl && /^https?:\/\//i.test(baseUrl) && !/^https?:\/\/net52\.cc$/i.test(baseUrl)) {
      return baseUrl;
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

/**
 * Builds the ad-click URL the same way the page does:
 *   var Vsite2 = "userver"; var Qury = "ffr455"; Msite = "https://"+Vsite2+".<host>/"
 * Falls back to today's values when the page markup changes.
 */
const adClickUrl = (html: string, hostDomain: string, addhash: string): string => {
  const jsVar = (name: string) =>
    html.match(new RegExp(`var\\s+${name}\\s*=\\s*["']([^"']+)["']`))?.[1];
  const sub = jsVar("Vsite2") || "userver";
  const query = jsVar("Qury") || "ffr455";
  let site = `https://${sub}.${hostDomain}/`;
  const msite = html.match(/var\s+Msite\s*=\s*([^;]+);/)?.[1];
  if (msite) {
    const literal = msite.replace(/\s*\+?\s*Vsite2\s*\+?\s*/, sub).replace(/["']/g, "").trim();
    if (/^https?:\/\//.test(literal)) site = literal.replace(/\/*$/, "/");
  }
  return `${site}?${query}=${encodeURIComponent(addhash)}&a=y&t=${Math.random()}`;
};

const prefixToOtt = (prefix: NetMirrorOtt | string): string =>
  prefix === "pv" ? "pv" : prefix === "hs" ? "hs" : "nf";

const ottToPrefix = (ott: string): NetMirrorOtt =>
  ott === "pv" ? "pv" : ott === "hs" || ott === "dp" ? "hs" : "";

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

const unlockLocks = new Map<string, Promise<string | undefined>>();

const readSetCookies = (res: any): string[] => {
  const raw = res?.headers?.["set-cookie"] || res?.headers?.["x-set-cookie"] || [];
  return (Array.isArray(raw) ? raw : [raw]).filter(Boolean).map((c: any) => String(c));
};

const extractToken = (setCookies: string[]): string | undefined => {
  for (const cookie of setCookies) {
    const match = cookie.match(/t_hash_t=([^;]+)/);
    const token = match ? usableSessionToken(match[1]) : undefined;
    if (token) return token;
  }
  return undefined;
};

/** kvStore key of the one session token shared by every NetMirror provider. */
const SESSION_KEY = "t_hash_t_shared";
/** verify2.php poll interval; the server flips to "All Done" ~25s after the ad click. */
const POLL_MS = 1200;

/**
 * Runs the ad-verification unlock. The resulting token works for every OTT;
 * the per-request ott=/studio= cookies select the catalog.
 */
export const unlockNetMirrorMobileSession = async (
  providerContext: ProviderContext,
  baseUrl: string,
  ottCookie: string = "nf"
): Promise<string | undefined> => {
  const { axios, kvStore } = providerContext;
  const scopeCookie = `hd=on; ott=${ottCookie}`;
  try {
    const homeRes = await axios.get(`${baseUrl}/mobile/home?app=1`, {
      withCredentials: false,
      headers: {
        "User-Agent": UNLOCK_UA,
        "X-Requested-With": APP_PACKAGE,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        Cookie: scopeCookie,
      },
      timeout: TIMEOUT,
    });

    const cookiesArr = readSetCookies(homeRes);
    const initialCookie = cookiesArr
      .map((c) => c.split(";")[0])
      .filter(Boolean)
      .join("; ");

    const alreadyValid = extractToken(cookiesArr);
    if (alreadyValid) {
      try {
        await kvStore?.set(SESSION_KEY, { token: alreadyValid, ts: Date.now(), baseUrl });
      } catch {}
      return alreadyValid;
    }

    const html = typeof homeRes.data === "string" ? homeRes.data : "";
    const addhash = html.match(/data-addhash=["']([^"']+)["']/)?.[1];
    if (!addhash) return undefined;

    const hostDomain = baseUrl.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    await axios
      .get(adClickUrl(html, hostDomain, addhash), {
        headers: {
          "User-Agent": UNLOCK_UA,
          "X-Requested-With": APP_PACKAGE,
          Referer: `${baseUrl}/mobile/home?app=1`,
          Cookie: [initialCookie, scopeCookie].filter(Boolean).join("; "),
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
        maxRedirects: 0,
        withCredentials: false,
        validateStatus: () => true,
        timeout: 8000,
      })
      .catch(() => {});

    const pollCookie = [
      "ext_name=ojplmecpdpgccookcobabopnaifgidhf",
      `addhash=${encodeURIComponent(addhash)}`,
      scopeCookie,
      initialCookie,
    ]
      .filter(Boolean)
      .join("; ");

    const start = Date.now();
    while (Date.now() - start < 48000) {
      await new Promise((r) => setTimeout(r, POLL_MS));
      try {
        const vRes = await axios.post(
          `${baseUrl}/mobile/verify2.php`,
          `verify=${encodeURIComponent(addhash)}`,
          {
            headers: {
              "User-Agent": UNLOCK_UA,
              "X-Requested-With": "XMLHttpRequest",
              "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
              Referer: `${baseUrl}/mobile/home`,
              Origin: baseUrl,
              Cookie: pollCookie,
            },
            validateStatus: () => true,
            withCredentials: false,
            timeout: 8000,
          }
        );

        const token = extractToken(readSetCookies(vRes));
        if (token) {
          if (kvStore) {
            await kvStore.set(SESSION_KEY, { token, ts: Date.now(), baseUrl });
          }
          return token;
        }

        if (vRes.data?.statusup === "All Done") {
          const reloadRes = await axios
            .get(`${baseUrl}/mobile/home?app=1`, {
              headers: {
                "User-Agent": UNLOCK_UA,
                "X-Requested-With": APP_PACKAGE,
                Cookie: pollCookie,
              },
              timeout: TIMEOUT,
              withCredentials: false,
            })
            .catch(() => null);
          const reloadToken = reloadRes ? extractToken(readSetCookies(reloadRes)) : undefined;
          if (reloadToken && kvStore) {
            await kvStore.set(SESSION_KEY, { token: reloadToken, ts: Date.now(), baseUrl });
          }
          return reloadToken;
        }
      } catch {}
    }
  } catch (err: any) {
    console.log("Mobile ad verification notice:", err?.message || err);
  }
  return undefined;
};

// One session serves every OTT: the scope travels in the ott=/studio= cookies
// of each request, as in CNCVerse. So all seven providers share one unlock.
const unlockSharedSession = (
  providerContext: ProviderContext,
  baseUrl: string
): Promise<string | undefined> => {
  const key = baseUrl;
  let promise = unlockLocks.get(key);
  if (!promise) {
    promise = unlockNetMirrorMobileSession(providerContext, baseUrl, "nf").finally(() => {
      unlockLocks.delete(key);
    });
    unlockLocks.set(key, promise);
  }
  return promise;
};

export const getNetMirrorCookie = async (
  providerContext: ProviderContext,
  ott: NetMirrorOtt,
  unlockIfMissing = true,
  options?: StudioOptions
): Promise<string> => {
  const { kvStore } = providerContext;
  const baseUrl = await getNetMirrorBaseUrl(providerContext);
  const ottCookie = options?.ottCookie || prefixToOtt(ott);

  let token: string | undefined;
  try {
    const manual = usableSessionToken(await kvStore?.get<string>("t_hash_t"));
    const cached = await kvStore?.get<CachedToken>(SESSION_KEY);
    if (manual) {
      token = manual;
    } else if (cached?.baseUrl === baseUrl && Date.now() - cached.ts < TOKEN_TTL) {
      token = usableSessionToken(cached.token);
      // Renew well before the 12h expiry, in the background, so a returning
      // user never sits through the ~30s ad verification.
      if (token && unlockIfMissing && Date.now() - cached.ts > TOKEN_REFRESH_AFTER) {
        unlockSharedSession(providerContext, baseUrl).catch(() => {});
      }
    }
  } catch {}

  if (!token && unlockIfMissing) {
    token = await unlockSharedSession(providerContext, baseUrl);
  }

  const parts = [
    token ? `t_hash_t=${token}` : "",
    "hd=on",
    `ott=${ottCookie}`,
    options?.studioCookie ? `studio=${options.studioCookie}` : "",
  ].filter(Boolean);
  return parts.join("; ");
};

/**
 * Makes sure the shared session is usable for the next few hours. The app
 * calls this at launch, so the ~35s server-side ad verification runs in the
 * background instead of while the user waits for a home page or a video.
 */
export const ensureNetMirrorSession = async (
  providerContext: ProviderContext
): Promise<boolean> => {
  const { kvStore } = providerContext;
  const baseUrl = await getNetMirrorBaseUrl(providerContext);
  try {
    if (usableSessionToken(await kvStore?.get<string>("t_hash_t"))) return true;
    const cached = await kvStore?.get<CachedToken>(SESSION_KEY);
    if (cached?.baseUrl === baseUrl && usableSessionToken(cached.token) &&
        Date.now() - cached.ts < TOKEN_REFRESH_AFTER) {
      return true;
    }
  } catch {}
  return Boolean(await unlockSharedSession(providerContext, baseUrl));
};

export const invalidateNetMirrorSession = async (
  providerContext: ProviderContext,
  ottCookie: string
) => {
  try {
    await providerContext.kvStore.delete(SESSION_KEY);
  } catch {}
};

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

const engineCookies = (args: EngineArgs, unlockIfMissing = true) =>
  getNetMirrorCookie(args.providerContext, args.prefix, unlockIfMissing, args.studio);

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
    const baseUrl = await getNetMirrorBaseUrl(providerContext);
    const query = searchQuery?.trim();
    if (!query) return [];

    const cookies = await engineCookies({ providerContext, prefix, studio });
    const t = Math.round(Date.now() / 1000);
    const url = `${baseUrl}/mobile/${pathFor(prefix)}search.php?s=${encodeURIComponent(query)}&t=${t}`;

    const res = await axios.get(url, {
      signal,
      headers: getNetMirrorMobileHeaders(baseUrl, cookies),
      timeout: TIMEOUT,
    });

    const results = res.data?.searchResult || [];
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
 * even when the shared session has expired and the ~35s ad verification has to
 * run again. Stale rows are refreshed in the background.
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
  signal?: AbortSignal
): Promise<HomeTray[]> => {
  let promise = homeRefreshes.get(cacheKey);
  if (!promise) {
    promise = fetchHomeTrays(providerContext, prefix, studio, baseUrl, cacheKey, signal)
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
      refreshHomeTrays(providerContext, prefix, studio, baseUrl, cacheKey).catch(() => {});
    }
    return cached.trays;
  }
  return refreshHomeTrays(providerContext, prefix, studio, baseUrl, cacheKey, signal);
};

const fetchHomeTrays = async (
  providerContext: ProviderContext,
  prefix: NetMirrorOtt,
  studio: StudioOptions | undefined,
  baseUrl: string,
  cacheKey: string,
  signal?: AbortSignal
): Promise<HomeTray[]> => {
  const ottCookie = studio?.ottCookie || prefixToOtt(prefix);
  const { axios, cheerio } = providerContext;
  const url = `${baseUrl}/mobile/home?app=1`;
  const fetchHome = async () => {
    const cookies = await getNetMirrorCookie(providerContext, prefix, true, studio);
    if (signal?.aborted) throw new Error("Catalog request canceled");
    if (!/(?:^|; )t_hash_t=[^;]+/.test(cookies)) {
      throw new Error("Could not start a catalog session. Try again.");
    }
    const res = await axios.get(url, {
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
    return typeof res.data === "string" ? res.data : "";
  };

  {
    let html = await fetchHome();
    if (html.includes("data-addhash") && !parseHtmlTrays(html, cheerio).length) {
      await invalidateNetMirrorSession(providerContext, ottCookie);
      html = await fetchHome();
    }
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
    const baseUrl = await getNetMirrorBaseUrl(providerContext);
    const prefixPath = pathFor(prefix);
    const t = Math.round(Date.now() / 1000);
    const cleanFilter = (filter || "").trim().toLowerCase();
    const trays = await getCachedHomeTrays(providerContext, prefix, studio, signal);
    const matchedTray = trays.find((tray) => tray.title.toLowerCase() === cleanFilter);
    if (!matchedTray) return [];

    const cookies = await engineCookies({ providerContext, prefix, studio }, false);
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
  const baseUrl = await getNetMirrorBaseUrl(providerContext);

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

  const cookies = await engineCookies({ providerContext, prefix, studio });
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
    const res = await axios.get(
      `${baseUrl}/mobile/${prefixPath}post.php?id=${id}&t=${t}`,
      { headers: getNetMirrorMobileHeaders(baseUrl, cookies), timeout: TIMEOUT }
    );
    const data = res.data;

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
  const baseUrl = await getNetMirrorBaseUrl(providerContext);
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

  const cookies = await engineCookies({ providerContext, prefix, studio });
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
  const baseUrl = await getNetMirrorBaseUrl(providerContext);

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

  const ottCookie = studio?.ottCookie || prefixToOtt(prefix);
  const serverName = prefix === "pv" ? "Prime Video" : prefix === "hs" ? "Disney+/Hotstar" : "Netflix";
  const streamLinks: Stream[] = [];

  if (!title) {
    const cachedTitle = titleCache.get(`${homeScopeKey(baseUrl, prefix, studio)}:${id}`);
    if (cachedTitle) title = cachedTitle;
  }

  const buildStreams = async (cookies: string): Promise<Stream[]> => {
    const playlist = await fetchPlaylist(axios, baseUrl, prefix, id, title, cookies, signal);
    if (!playlist) return [];

    const subtitles = subtitlesFromTracks(playlist.tracks);
    const headers = getNetMirrorHlsHeaders(baseUrl);

    const streams: Stream[] = [];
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
      // only serve the 220884 teaser, so drop them and let the caller re-unlock.
      if (/[?&]in=unknown\b/i.test(rawFile)) continue;
      const sourceUrl = resolveUrl(rawFile, baseUrl);
      const quality: Stream["quality"] =
        (rawFile.match(/[?&]q=(\d{3,4})p/)?.[1] as Stream["quality"]) ||
        (/full\s*hd|1080/i.test(source?.label || "") ? "1080" :
         /mid|720/i.test(source?.label || "") ? "720" :
         /low|480/i.test(source?.label || "") ? "480" : "1080");
      const label = String(source?.label || "Auto").trim() || "Auto";
      push(sourceUrl, quality, `${serverName} ${label}`);
    }
    return streams;
  };

  try {
    let cookies = await getNetMirrorCookie(providerContext, prefix, true, studio);
    let streams = await buildStreams(cookies);

    // A stale/unscoped token makes the CDN serve the 220884 abuse asset.
    if (streams.length === 0) {
      await invalidateNetMirrorSession(providerContext, ottCookie);
      cookies = await getNetMirrorCookie(providerContext, prefix, true, studio);
      streams = await buildStreams(cookies);
    }

    streamLinks.push(...streams);
  } catch (err) {
    console.log(`NetMirror playlist flow failed for ${id}:`, err);
  }

  streamLinks.sort((a, b) => {
    const qA = parseInt(a.quality || "0", 10);
    const qB = parseInt(b.quality || "0", 10);
    return qB - qA;
  });

  return streamLinks;
};
