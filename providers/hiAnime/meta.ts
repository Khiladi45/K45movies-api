import { Info, Link, ProviderContext } from "../types";
import { getBaseUrl } from "../getBaseUrl";

export const getMeta = async function ({
  link,
  providerContext,
}: {
  link: string;
  providerContext: ProviderContext;
}): Promise<Info> {
  try {
    const baseUrl = (await getBaseUrl("consumet").catch(() => "")) || "https://hianime.ba";
    const url = new URL(link, `${baseUrl}/`).href;
    const res = await providerContext.axios.get(url, { headers: providerContext.commonHeaders });
    const $ = providerContext.cheerio.load(res.data || "");
    const title = $("h1").first().text().trim() || $("meta[property='og:title']").attr("content") || "Anime";
    const image = $(".film-poster-img").first().attr("src") || $("meta[property='og:image']").attr("content") || "";
    const meta = {
      title,
      synopsis: $(".film-description,.description,.film-text").first().text().trim() || $("meta[name='description']").attr("content") || "",
      image,
      tags: ["Anime"],
      imdbId: "",
      type: "series",
    };
    const linkList: Link[] = [];
    const subLinks: Link["directLinks"] = [];
    $(".ss-list a[href], .episodes-list a[href], a.ep-item[href]").each((_, el) => {
      const ep = $(el).text().trim() || `Episode ${subLinks.length + 1}`;
      const href = $(el).attr("href");
      if (href) subLinks.push({ title: ep, link: new URL(href, url).href });
    });
    linkList.push({
      title: meta.title + " (Sub)",
      directLinks: subLinks,
    });
    if (subLinks.length === 0) subLinks.push({ title: "Watch", link: url });
    return {
      ...meta,
      linkList: linkList,
    };
  } catch (err) {
    console.error(err);
    return {
      title: "",
      synopsis: "",
      image: "",
      imdbId: "",
      type: "movie",
      linkList: [],
    };
  }
};
