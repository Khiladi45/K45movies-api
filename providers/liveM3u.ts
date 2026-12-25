import { Catalog, EpisodeLink, Info, Post, ProviderContext, Stream } from "./types";
import { decryptPlaylistPayload } from "./liveTv/crypto";
import { ParsedSource, parseM3U } from "./liveTv/m3u";

export type LiveSource = { name: string; url: string; fallback?: string[] };

type EncodedChannel = {
  title: string;
  link: string;
  image?: string;
  group?: string;
  headers?: Record<string, string>;
  manifestType?: "hls" | "mpd" | "mp4";
  licenseType?: string;
  licenseKey?: string;
};

const DEFAULT_HEADERS = {
  Accept: "application/x-mpegURL, audio/mpegurl, text/plain, */*",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
};

const CACHE_TTL_MS = 120_000;
const sourceCache = new Map<string, { at: number; items: EncodedChannel[] }>();

const isHtml = (body: string, contentType?: string) =>
  /text\/html/i.test(contentType || "") ||
  /^\s*(?:<!doctype\s+html|<html[\s>]|<head[\s>]|<body[\s>])/i.test(body);

const isM3u = (body: string) => {
  const trimmed = body.replace(/^\uFEFF/, "").trimStart();
  return /^#(?:EXTM3U|EXTINF|DATE|KODIPROP|EXTVLCOPT|EXTHTTP)\b/i.test(trimmed);
};

export function parseM3u(text: string): Post[] {
  return parseM3U(text).map((item) => ({
    title: item.title || "Live Channel",
    link: item.url,
    image: item.logo || "",
    tag: item.group || "Live TV",
    aspectRatio: 16 / 9,
    isLive: true,
  }));
}

async function requestPlaylist(
  source: string,
  ctx: ProviderContext,
  signal?: AbortSignal,
  depth = 0,
): Promise<string> {
  if (depth > 2) throw new Error("Too many playlist redirects from " + source);
  const response = await ctx.axios.get(source, {
    signal,
    timeout: 15_000,
    maxRedirects: 5,
    responseType: "text",
    headers: { ...DEFAULT_HEADERS, ...(ctx.commonHeaders || {}) },
    validateStatus: (status: number) => status >= 200 && status < 400,
  });
  const body = typeof response.data === "string" ? response.data : String(response.data || "");
  const contentType = String(response.headers?.["content-type"] || response.headers?.["Content-Type"] || "");
  if (isHtml(body, contentType)) throw new Error("HTML/anti-bot response from " + source);

  const decoded = decryptPlaylistPayload(body);
  if (isM3u(decoded)) return decoded;

  const redirected = body.trim().match(/^https?:\/\/\S+$/i)?.[0];
  if (redirected && redirected !== source) {
    return requestPlaylist(redirected, ctx, signal, depth + 1);
  }
  throw new Error("Response is not a playable M3U playlist from " + source);
}

function toEncodedChannel(item: ParsedSource): EncodedChannel {
  return {
    title: item.title || "Live Channel",
    link: item.url,
    image: item.logo || "",
    group: item.group || "Live TV",
    ...(Object.keys(item.headers || {}).length ? { headers: item.headers } : {}),
    ...(item.manifestType ? { manifestType: item.manifestType } : {}),
    ...(item.licenseType ? { licenseType: item.licenseType } : {}),
    ...(item.licenseKey ? { licenseKey: item.licenseKey } : {}),
  };
}

async function load(
  source: LiveSource,
  ctx: ProviderContext,
  signal?: AbortSignal,
): Promise<EncodedChannel[]> {
  const cacheKey = `${source.name}:${source.url}`;
  const cached = sourceCache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.items;
  }

  const candidates = [...new Set([source.url, ...(source.fallback || [])].filter(Boolean))];
  for (const candidate of candidates) {
    try {
      const playlist = await requestPlaylist(candidate, ctx, signal);
      const parsed = parseM3U(playlist);
      if (parsed.length) {
        const items = parsed.map(toEncodedChannel);
        sourceCache.set(cacheKey, { at: Date.now(), items });
        return items;
      }
      console.warn("[" + source.name + "] playlist parsed but contained no channels: " + candidate);
    } catch (error: any) {
      console.warn("[" + source.name + "] playlist candidate failed: " + candidate, error?.message || error);
    }
  }
  console.error("[" + source.name + "] all playlist candidates failed");
  return [];
}

export function makeCatalog(_source: LiveSource): Catalog[] {
  return [{ title: "Live Channels", filter: "live" }];
}

const toPost = (item: EncodedChannel): Post => ({
  title: item.title,
  image: item.image || "",
  tag: item.group || "Live TV",
  aspectRatio: 16 / 9,
  isLive: true,
  link: JSON.stringify(item),
});

export function makePosts(source: LiveSource) {
  return async ({
    signal,
    providerContext,
  }: {
    filter?: string;
    page?: number;
    signal?: AbortSignal;
    providerContext: ProviderContext;
  }) => (await load(source, providerContext, signal)).slice(0, 500).map(toPost);
}

export function makeSearch(source: LiveSource) {
  return async ({
    searchQuery,
    signal,
    providerContext,
  }: {
    searchQuery: string;
    page?: number;
    signal?: AbortSignal;
    providerContext: ProviderContext;
  }) => {
    const query = searchQuery.trim().toLowerCase();
    return (await load(source, providerContext, signal))
      .filter((item) => !query || item.title.toLowerCase().includes(query) || (item.group || "").toLowerCase().includes(query))
      .slice(0, 100)
      .map(toPost);
  };
}

export async function getMeta({ link }: { link: string; providerContext: ProviderContext }): Promise<Info> {
  let item: EncodedChannel;
  try {
    item = JSON.parse(link);
  } catch {
    item = { title: "Live Channel", link };
  }
  return {
    title: item.title || "Live Channel",
    image: item.image || "",
    synopsis: "Live channel",
    imdbId: "",
    type: "live",
    linkList: [
      {
        title: "Live",
        directLinks: [
          {
            title: "Watch",
            link: JSON.stringify(item),
            type: "movie",
          },
        ],
      },
    ],
  };
}

export async function getStream({
  link,
  providerContext,
}: {
  link: string;
  providerContext: ProviderContext;
}): Promise<Stream[]> {
  try {
    let item: EncodedChannel;
    try {
      item = JSON.parse(link);
    } catch {
      item = { title: "Live", link };
    }
    if (!item.link || !/^https?:\/\//i.test(item.link)) {
      console.warn("[liveM3u] invalid stream URL");
      return [];
    }
    const type =
      item.manifestType === "mpd" || /\.mpd(?:$|[?#])/i.test(item.link)
        ? "mpd"
        : item.manifestType === "mp4" || /\.mp4(?:$|[?#])/i.test(item.link)
          ? "mp4"
          : "m3u8";
    const headers: Record<string, string> = {
      ...(providerContext.commonHeaders || {}),
      ...(item.headers || {}),
    };
    return [
      {
        server: item.title || "Live",
        link: item.link,
        type,
        tag: "LIVE",
        ...(Object.keys(headers).length ? { headers } : {}),
      },
    ];
  } catch (error: any) {
    console.warn("[liveM3u] stream resolution failed:", error?.message || error);
    return [];
  }
}

export async function getEpisodes(): Promise<EpisodeLink[]> {
  return [];
}
