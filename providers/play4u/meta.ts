import { Info, Link, ProviderContext } from "../types";
import { getBaseUrl } from "../getBaseUrl";

export async function getMeta({ link, providerContext }: { link: string; providerContext: ProviderContext }): Promise<Info> {
  const root = (await getBaseUrl("play4u").catch(() => "")) || "https://play4u.org";
  const url = new URL(link, `${root}/`).href;
  const res = await providerContext.axios.get(url, { headers: { ...providerContext.commonHeaders, Referer: `${root}/` } });
  const $ = providerContext.cheerio.load(res.data || "");
  const title = $("h1").first().text().trim() || $("meta[property='og:title']").attr("content") || "Play4u";
  const image = $("meta[property='og:image']").attr("content") || $("article img").first().attr("src") || "";
  const synopsis = $("meta[name='description']").attr("content") || $(".synopsis,.overview,.description").first().text().trim() || "";
  const isSeries = /\/series\//i.test(url);
  const video = $("a[href*='/video/']").first().attr("href") || $("video source").first().attr("src") || $("iframe").first().attr("src") || "";
  const links: Link[] = isSeries
    ? [{ title: "Season 1", episodesLink: url }]
    : video ? [{ title: "Play4u", quality: "HD", directLinks: [{ title: "Watch", link: new URL(video, url).href, type: "movie" }] }] : [{ title: "Play4u", directLinks: [{ title: "Watch", link: url, type: "movie" }] }];
  return { title, image, poster: image, synopsis, imdbId: (url.match(/tt\d+/)?.[0] || ""), type: isSeries ? "series" : "movie", linkList: links, webUrl: url };
}
