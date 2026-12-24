import { Stream, ProviderContext } from "../types";
import { unpackPacked, playerSourceFrom } from "../1tamilmv/utils";

const absolute = (value: string, base: string) => {
  try { return new URL(value, base).href; } catch { return value; }
};

const mediaType = (url: string): string => {
  const clean = url.split("?")[0].toLowerCase();
  if (clean.endsWith(".m3u8")) return "m3u8";
  if (clean.endsWith(".mpd")) return "mpd";
  return "mp4";
};

function scriptSources(html: string): string[] {
  const values = new Set<string>();
  const add = (value?: string | null) => {
    if (!value) return;
    const decoded = value.replace(/\\\//g, "/").replace(/&amp;/g, "&");
    if (/^https?:\/\//i.test(decoded) && /\.(?:m3u8|mp4|mpd)(?:[?#]|$)/i.test(decoded)) values.add(decoded);
  };
  for (const match of html.matchAll(/(?:file|source|src|hls|url)\s*[:=]\s*["']([^"']+)["']/gi)) add(match[1]);
  for (const match of html.matchAll(/https?:\/\/[^"'\s<>]+\.(?:m3u8|mp4|mpd)(?:\?[^"'\s<>]*)?/gi)) add(match[0]);
  const unpacked = unpackPacked(html);
  if (unpacked) add(playerSourceFrom(unpacked));
  return [...values];
}

export async function getStream({
  link,
  signal,
  providerContext,
}: {
  link: string;
  type?: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Stream[]> {
  const { axios, cheerio, commonHeaders } = providerContext;
  const request = (url: string, referer: string) => axios.get(url, {
    signal,
    timeout: 15_000,
    headers: { ...commonHeaders, Referer: referer },
  });

  try {
    const page = await request(link, link);
    const html = typeof page.data === "string" ? page.data : String(page.data || "");
    const $ = cheerio.load(html);
    const out: Stream[] = [];
    const seen = new Set<string>();
    const addMedia = (src: string, referer: string, server: string) => {
      const value = absolute(src, referer);
      if (!/^https?:\/\//i.test(value) || seen.has(value)) return;
      seen.add(value);
      out.push({ server, link: value, type: mediaType(value), headers: { ...commonHeaders, Referer: referer } });
    };

    $("video source[src], video[src], source[src]").each((_i: number, el: any) => {
      addMedia($(el).attr("src") || "", link, "Play4u");
    });

    const iframeUrls: string[] = [];
    $("iframe[src], iframe[data-src], [data-iframe]").each((_i: number, el: any) => {
      const src = $(el).attr("src") || $(el).attr("data-src") || $(el).attr("data-iframe") || "";
      if (src) iframeUrls.push(absolute(src, link));
    });
    const primaryIframe = iframeUrls[0];

    for (const src of scriptSources(html)) addMedia(src, link, "Play4u");

    for (const iframe of iframeUrls.slice(0, 3)) {
      try {
        const iframeResponse = await request(iframe, link);
        const iframeHtml = typeof iframeResponse.data === "string" ? iframeResponse.data : String(iframeResponse.data || "");
        const iframe$ = cheerio.load(iframeHtml);
        iframe$("video source[src], video[src], source[src]").each((_i: number, el: any) => {
          addMedia(iframe$(el).attr("src") || "", iframe, "Play4u Embed");
        });
        for (const src of scriptSources(iframeHtml)) addMedia(src, iframe, "Play4u Embed");
      } catch (error: any) {
        console.warn("[play4u] iframe resolution failed:", error?.message || error);
      }
    }

    if (out.length) return out;
    const fallback = primaryIframe || link;
    console.warn("[play4u] no direct media found; returning iframe fallback", fallback);
    return [{ server: "Play4u Embed", link: fallback, type: "iframe", headers: { ...commonHeaders, Referer: link } }];
  } catch (error: any) {
    console.warn("[play4u] stream extraction failed; returning iframe fallback:", error?.message || error);
    return [{ server: "Play4u Embed", link, type: "iframe", headers: { ...commonHeaders, Referer: link } }];
  }
}
