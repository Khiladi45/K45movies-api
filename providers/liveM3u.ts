import { Catalog, EpisodeLink, Info, Post, ProviderContext, Stream } from "./types";

export type LiveSource = { name: string; url: string; fallback?: string[] };

const DEFAULT_HEADERS = {
  Accept: "application/x-mpegURL, audio/mpegurl, text/plain, */*",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
};

const isHtml = (body: string, contentType?: string) =>
  /text\/html/i.test(contentType || "") ||
  /^\s*(?:<!doctype\s+html|<html[\s>]|<head[\s>]|<body[\s>])/i.test(body);

const isM3u = (body: string) => /^\s*#EXTM3U\b/i.test(body);

const attribute = (line: string, name: string) => {
  const quoted = line.match(new RegExp("(?:^|\\s)" + name + "\\s*=\\s*[\"']([^\"']*)[\"']", "i"));
  if (quoted) return quoted[1].trim();
  return line.match(new RegExp("(?:^|\\s)" + name + "\\s*=\\s*([^\\s,]+)", "i"))?.[1]?.trim() || "";
};

const extinfTitle = (line: string) => {
  let quote = "";
  for (let index = 0; index < line.length; index++) {
    const char = line[index];
    if ((char === "\"" || char === "'") && (!quote || quote === char)) {
      quote = quote ? "" : char;
    } else if (char === "," && !quote) {
      return line.slice(index + 1).trim();
    }
  }
  return "";
};

export function parseM3u(text: string): Post[] {
  const lines = String(text || "").split(/\r?\n/).map((line) => line.trim());
  const out: Post[] = [];
  let extinf = "";
  for (const line of lines) {
    if (!line) continue;
    if (/^#EXTINF\s*:/i.test(line)) {
      extinf = line;
      continue;
    }
    if (line.startsWith("#") || !/^https?:\/\//i.test(line)) continue;
    let fallbackTitle = "Live Channel";
    try { fallbackTitle = new URL(line).hostname; } catch {}
    const title = extinfTitle(extinf) || fallbackTitle;
    out.push({
      title: title || "Live Channel",
      link: line,
      image: attribute(extinf, "tvg-logo"),
      tag: attribute(extinf, "group-title") || "Live TV",
      aspectRatio: 16 / 9,
      isLive: true,
    });
    extinf = "";
  }
  return out;
}

async function requestPlaylist(source: string, ctx: ProviderContext, signal?: AbortSignal): Promise<string> {
  const response = await ctx.axios.get(source, {
    signal,
    timeout: 15_000,
    maxRedirects: 5,
    headers: { ...DEFAULT_HEADERS, ...(ctx.commonHeaders || {}) },
    validateStatus: (status: number) => status >= 200 && status < 400,
  });
  const body = typeof response.data === "string" ? response.data : String(response.data || "");
  const contentType = String(response.headers?.["content-type"] || response.headers?.["Content-Type"] || "");
  if (isHtml(body, contentType)) throw new Error("HTML/anti-bot response from " + source);
  if (isM3u(body)) return body;
  const redirected = body.trim().match(/^https?:\/\/\S+$/i)?.[0];
  if (redirected && redirected !== source) return requestPlaylist(redirected, ctx, signal);
  throw new Error("Response is not an #EXTM3U playlist from " + source);
}

async function load(source: LiveSource, ctx: ProviderContext, signal?: AbortSignal): Promise<Post[]> {
  const candidates = [...new Set([source.url, ...(source.fallback || [])].filter(Boolean))];
  for (const candidate of candidates) {
    try {
      const posts = parseM3u(await requestPlaylist(candidate, ctx, signal));
      if (posts.length) return posts;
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

const encodePost = (post: Post) =>
  ({ ...post, link: JSON.stringify({ title: post.title, link: post.link, image: post.image }) });

export function makePosts(source: LiveSource) {
  return async ({ signal, providerContext }: { filter?: string; page?: number; signal?: AbortSignal; providerContext: ProviderContext }) =>
    (await load(source, providerContext, signal)).slice(0, 500).map(encodePost);
}

export function makeSearch(source: LiveSource) {
  return async ({ searchQuery, signal, providerContext }: { searchQuery: string; page?: number; signal?: AbortSignal; providerContext: ProviderContext }) => {
    const query = searchQuery.trim().toLowerCase();
    return (await load(source, providerContext, signal))
      .filter((post) => !query || post.title.toLowerCase().includes(query))
      .slice(0, 100)
      .map(encodePost);
  };
}

export async function getMeta({ link }: { link: string; providerContext: ProviderContext }): Promise<Info> {
  let item: any;
  try { item = JSON.parse(link); } catch { item = { title: "Live", link }; }
  return {
    title: item.title || "Live Channel",
    image: item.image || "",
    synopsis: "Live channel",
    imdbId: "",
    type: "live",
    linkList: [{ title: "Live", directLinks: [{ title: "Watch", link: item.link, type: "movie" }] }],
  };
}

export async function getStream({ link, providerContext }: { link: string; providerContext: ProviderContext }): Promise<Stream[]> {
  try {
    const item = (() => { try { return JSON.parse(link); } catch { return { title: "Live", link }; } })();
    if (!item.link || !/^https?:\/\//i.test(item.link)) {
      console.warn("[liveM3u] invalid stream URL");
      return [];
    }
    const type = /\.mpd(?:$|[?#])/i.test(item.link) ? "mpd" : /\.m3u8(?:$|[?#])/i.test(item.link) ? "m3u8" : "mp4";
    let referer = "";
    try { referer = new URL(item.link).origin + "/"; } catch {}
    return [{ server: item.title || "Live", link: item.link, type, headers: { ...(providerContext.commonHeaders || {}), Referer: referer } }];
  } catch (error: any) {
    console.warn("[liveM3u] stream resolution failed:", error?.message || error);
    return [];
  }
}

export async function getEpisodes(): Promise<EpisodeLink[]> { return []; }
