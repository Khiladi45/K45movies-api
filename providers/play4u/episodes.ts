import { EpisodeLink, ProviderContext } from "../types";

export async function getEpisodes({ url, providerContext }: { url: string; providerContext: ProviderContext }): Promise<EpisodeLink[]> {
  const res = await providerContext.axios.get(url);
  const $ = providerContext.cheerio.load(res.data || "");
  const out: EpisodeLink[] = [];
  $("a[href*='/series/'][href*='/ep-'], a[href*='/video/'], a.episode[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (href) out.push({ title: $(el).text().trim() || `Episode ${out.length + 1}`, link: new URL(href, url).href });
  });
  return out;
}
