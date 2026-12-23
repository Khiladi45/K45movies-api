import { Post, ProviderContext } from "../types";
import { getBaseUrl } from "../getBaseUrl";

export const getPosts = async function ({
  filter,
  page,
  signal,
  providerContext,
}: {
  filter: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  const baseUrl = (await getBaseUrl("consumet").catch(() => "")) || "https://hianime.ba";
  const url = new URL(filter || "/most-popular", `${baseUrl}/`);
  if (page > 1) url.searchParams.set("page", String(page));
  return posts({ url: url.href, signal, providerContext });
};

export const getSearchPosts = async function ({
  searchQuery,
  page,
  signal,
  providerContext,
}: {
  searchQuery: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  const baseUrl = (await getBaseUrl("consumet").catch(() => "")) || "https://hianime.ba";
  return posts({ url: `${baseUrl}/search?keyword=${encodeURIComponent(searchQuery)}&page=${page}`, signal, providerContext });
};

async function posts({
  url,
  signal,
  providerContext,
}: {
  url: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  try {
    const res = await providerContext.axios.get(url, { signal, headers: providerContext.commonHeaders });
    const $ = providerContext.cheerio.load(res.data || "");
    const catalog: Post[] = [];
    $(".flw-item").each((_, el) => {
      const card = $(el);
      const a = card.find(".film-poster-ahref[href]").first();
      const title = card.find(".film-name").first().text().trim() || a.attr("title") || "";
      const link = a.attr("href") || "";
      const image = card.find("img").first().attr("src") || card.find("img").first().attr("data-src") || "";
      if (title && link) catalog.push({ title, link: new URL(link, url).href, image });
    });
    return catalog;
  } catch (err) {
    console.error("zoro error ", err);
    return [];
  }
}
