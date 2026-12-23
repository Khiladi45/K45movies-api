import { Post, ProviderContext } from "../types";
import { getBaseUrl } from "../getBaseUrl";

const base = async () => (await getBaseUrl("play4u").catch(() => "")) || "https://play4u.org";

export async function getPosts({ filter = "", page = 1, signal, providerContext }: { filter?: string; page?: number; signal?: AbortSignal; providerContext: ProviderContext }): Promise<Post[]> {
  const root = await base();
  const suffix = filter || "?cat=latest";
  const url = `${root}/${suffix.replace(/^\//, "")}${page > 1 ? `${suffix.includes("?") ? "&" : "?"}page=${page}` : ""}`;
  return parse(url, root, signal, providerContext);
}

export async function getSearchPosts({ searchQuery, page = 1, signal, providerContext }: { searchQuery: string; page?: number; signal?: AbortSignal; providerContext: ProviderContext }): Promise<Post[]> {
  const root = await base();
  return parse(`${root}/?q=${encodeURIComponent(searchQuery)}&page=${page}`, root, signal, providerContext);
}

async function parse(url: string, root: string, signal: AbortSignal | undefined, ctx: ProviderContext): Promise<Post[]> {
  const res = await ctx.axios.get(url, { signal, headers: { ...ctx.commonHeaders, Referer: `${root}/` } });
  const $ = ctx.cheerio.load(res.data || "");
  const out: Post[] = [];
  $("article.poster-card").each((_, el) => {
    const card = $(el);
    const a = card.find("a.poster-link[href]").first();
    const href = a.attr("href");
    const title = card.attr("data-title") || a.attr("aria-label") || card.find("img").attr("alt") || "";
    const image = card.find("img").first().attr("src") || card.find("img").first().attr("data-src") || "";
    if (href && title) out.push({ title: title.trim(), link: new URL(href, root).href, image, tag: card.attr("data-quality")?.toUpperCase() });
  });
  return out;
}
