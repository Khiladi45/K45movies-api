import { Catalog, EpisodeLink, Info, Post, ProviderContext, Stream } from "./types";

export type LiveSource = { name: string; url: string; fallback?: string[] };

function parseM3u(text: string): Post[] {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const out: Post[] = [];
  let meta = "";
  for (const line of lines) {
    if (line.startsWith("#EXTINF")) meta = line;
    else if (!line.startsWith("#") && /^https?:\/\//i.test(line)) {
      const title = meta.match(/,(.*)$/)?.[1]?.trim() || new URL(line).hostname;
      const group = meta.match(/group-title=["']([^"']+)/i)?.[1] || "Live TV";
      const logo = meta.match(/tvg-logo=["']([^"']+)/i)?.[1] || "";
      out.push({ title, link: line, image: logo, tag: group, aspectRatio: 16 / 9, isLive: true });
      meta = "";
    }
  }
  return out;
}

async function load(source: LiveSource, ctx: ProviderContext, signal?: AbortSignal): Promise<Post[]> {
  const candidates = [source.url, ...(source.fallback || [])];
  for (const candidate of candidates) {
    try {
      const response = await ctx.axios.get(candidate, { signal, timeout: 15000, headers: ctx.commonHeaders });
      const body = String(response.data || "");
      const resolved = /^https?:\/\/[^\s]+$/i.test(body.trim()) ? body.trim() : candidate;
      const playlist = resolved === candidate ? body : String((await ctx.axios.get(resolved, { signal, timeout: 15000, headers: ctx.commonHeaders })).data || "");
      const posts = parseM3u(playlist);
      if (posts.length) return posts;
    } catch {}
  }
  return [];
}

export function makeCatalog(source: LiveSource): Catalog[] { return [{ title: "Live Channels", filter: "live" }]; }

export function makePosts(source: LiveSource) {
  return async ({ signal, providerContext }: { filter?: string; page?: number; signal?: AbortSignal; providerContext: ProviderContext }) => (await load(source, providerContext, signal)).slice(0, 500).map((post) => ({ ...post, link: JSON.stringify({ title: post.title, link: post.link, image: post.image }) }));
}

export function makeSearch(source: LiveSource) {
  return async ({ searchQuery, signal, providerContext }: { searchQuery: string; page?: number; signal?: AbortSignal; providerContext: ProviderContext }) => {
    const query = searchQuery.toLowerCase();
    return (await load(source, providerContext, signal)).filter((post) => post.title.toLowerCase().includes(query)).slice(0, 100).map((post) => ({ ...post, link: JSON.stringify({ title: post.title, link: post.link, image: post.image }) }));
  };
}

export async function getMeta({ link, providerContext }: { link: string; providerContext: ProviderContext }): Promise<Info> {
  const item = JSON.parse(link);
  return { title: item.title, image: item.image || "", synopsis: "Live channel", imdbId: "", type: "live", linkList: [{ title: "Live", directLinks: [{ title: "Watch", link: item.link, type: "movie" }] }] };
}

export async function getStream({ link }: { link: string; providerContext: ProviderContext }): Promise<Stream[]> {
  const item = (() => { try { return JSON.parse(link); } catch { return { title: "Live", link }; } })();
  return item.link ? [{ server: item.title || "Live", link: item.link, type: /\.mpd($|\?)/i.test(item.link) ? "mpd" : /\.m3u8($|\?)/i.test(item.link) ? "m3u8" : "mp4", headers: { Referer: new URL(item.link).origin + "/" } }] : [];
}

export async function getEpisodes(): Promise<EpisodeLink[]> { return []; }
