import { Info, Link, ProviderContext } from "../types";
import { getBaseUrl } from "../getBaseUrl";
import { throwProviderError } from "../providerErrors";
import {
  cleanText,
  displayTitle,
  getQuality,
  isRemovedVideo,
  isShortLink,
  isTopicUrl,
  isWatchHost,
  loadEmbed,
  pageTitleOf,
  unpackPacked,
} from "./utils";

const REQUEST_TIMEOUT_MS = 15_000;

async function fetchHtml(
  axios: any,
  url: string,
  headers: any,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await axios.get(url, {
      headers,
      signal: controller.signal,
      timeout: REQUEST_TIMEOUT_MS,
    });
    return typeof res.data === "string" ? res.data : String(res.data ?? "");
  } finally {
    clearTimeout(timer);
  }
}

/** [W] watch embeds + "watch online" shortlinks found across a topic's posts. */
function watchLinksFromTopic($: any, baseUrl: string) {
  const links: { label: string; url: string }[] = [];
  const seen = new Set<string>();
  $("div[data-role=commentContent] a[href]").each((_i: number, el: any) => {
    const href = $(el).attr("href") || "";
    const text = cleanText($(el).text());
    if (!href) return;
    const url = href.startsWith("http") ? href : new URL(href, `${baseUrl}/`).href;
    if (text === "[W]" || isWatchHost(url)) {
      if (!seen.has(url)) {
        seen.add(url);
        links.push({ label: text === "[W]" ? "Watch Online" : text || "Watch Online", url });
      }
    } else if (isShortLink(url) && /1080|720|watch|watch online/i.test(text)) {
      if (!seen.has(url)) {
        seen.add(url);
        links.push({ label: text, url });
      }
    }
  });
  return links;
}

/** "DIRECT LINK" entries, each named after the torrent file posted beside it. */
function directLinksFromTopic($: any) {
  const links: { label: string; url: string }[] = [];
  const seen = new Set<string>();
  let file = "";
  $("div[data-role=commentContent] a[href]").each((_i: number, el: any) => {
    const href = $(el).attr("href") || "";
    const text = cleanText($(el).text());
    if (/\.torrent$/i.test(text)) {
      file = text.replace(/\.torrent$/i, "").replace(/\.(mkv|mp4|avi)$/i, "").replace(/^www\.\S+\s*-\s*/i, "");
      return;
    }
    if (!/cyberloom\./i.test(href) || !/direct\s*link/i.test(text) || seen.has(href)) return;
    seen.add(href);
    links.push({ label: file || `Direct link ${links.length + 1}`, url: href });
    file = "";
  });
  return links;
}

export const getMeta = async function ({
  link,
  providerContext,
}: {
  link: string;
  providerContext: ProviderContext;
}): Promise<Info> {
  const { axios, cheerio, commonHeaders } = providerContext;
  const baseUrl = (await getBaseUrl("1tamilmv")) || "https://www.1tamilmv.de";
  const url = new URL(link, `${baseUrl}/`).href;

  try {
    // Direct watch-embed link (from the watch-online catalog or search):
    // resolve the player config so the detail page gets a real stream. Any
    // link that is not a topic is one, whatever the host is called this week.
    if (!isTopicUrl(url)) {
      const page = await loadEmbed(url, async (target) => ({
        url: target,
        html: await fetchHtml(axios, target, commonHeaders),
      }));
      if (isRemovedVideo(page.html)) throw new Error("This video was removed by the video site.");
      const $ = cheerio.load(page.html);
      const pageTitle =
        pageTitleOf(page.html)
          .replace(/^www\.[^ ]*\s*-\s*/i, "")
          .replace(/\s*-\s*[^-]*stream(\.\w+)?$/i, "") || "Watch Online";
      const quality = getQuality(pageTitle);
      const poster = unpackPacked(page.html)?.match(/image\s*:\s*["'](https?:[^"']+)["']/)?.[1];

      return {
        title: displayTitle(pageTitle) || pageTitle,
        synopsis: "",
        image: cleanText($("meta[property='og:image']").attr("content")) || poster || "",
        imdbId: "",
        tags: [],
        type: "movie",
        linkList: [
          {
            title: "Watch Online",
            quality,
            directLinks: [{ title: "Watch Online", link: page.url, type: "movie" }],
          },
        ],
        webUrl: page.url,
      };
    }

    // Forum topic page.
    const html = await fetchHtml(axios, url, commonHeaders);
    const $ = cheerio.load(html);

    const releaseTitle =
      cleanText($("h1.ipsType_pageTitle").first().text()) ||
      cleanText($("title").text());
    const title = displayTitle(releaseTitle) || releaseTitle;

    const synopsis =
      cleanText($("meta[property='og:description']").attr("content")) ||
      cleanText($("div[data-role=commentContent]").first().find("p").first().text());

    const image = cleanText($("meta[property='og:image']").attr("content"));

    const isSeries = /\bS\d{2}\b|season\s*\d|web[\s-]?series|episode|E\d{2}\b/i.test(
      releaseTitle,
    );

    const watchLinks = watchLinksFromTopic($, baseUrl);
    const linkList: Link[] = watchLinks.map((entry) => {
      const quality = getQuality(entry.label) || getQuality(releaseTitle);
      return isSeries
        ? { title: entry.label, quality, episodesLink: entry.url }
        : {
            title: entry.label,
            quality,
            directLinks: [{ title: entry.label, link: entry.url, type: "movie" }],
          };
    });
    for (const entry of directLinksFromTopic($)) {
      linkList.push({
        title: entry.label,
        quality: getQuality(entry.label),
        directLinks: [{ title: entry.label, link: entry.url, type: "movie" }],
      });
    }

    return {
      title,
      synopsis,
      image,
      imdbId: "",
      tags: [],
      type: isSeries ? "series" : "movie",
      linkList,
      webUrl: url,
    };
  } catch (err) {
    throwProviderError("1TamilMV", "metadata", err);
  }
};
