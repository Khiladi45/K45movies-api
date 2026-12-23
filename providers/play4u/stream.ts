import { Stream, ProviderContext } from "../types";

export async function getStream({ link, signal, providerContext }: { link: string; signal?: AbortSignal; providerContext: ProviderContext }): Promise<Stream[]> {
  const res = await providerContext.axios.get(link, { signal, headers: { ...providerContext.commonHeaders, Referer: link } });
  const $ = providerContext.cheerio.load(res.data || "");
  const out: Stream[] = [];
  $("video source, video[src], source[src]").each((_, el) => {
    const src = $(el).attr("src");
    if (src) out.push({ server: "Play4u", link: new URL(src, link).href, type: /\.m3u8/i.test(src) ? "m3u8" : "mp4" });
  });
  $("iframe[src]").each((_, el) => {
    const src = $(el).attr("src");
    if (src) out.push({ server: "Play4u Embed", link: new URL(src, link).href, type: "iframe" });
  });
  if (out.length === 0 && /\/video\//i.test(link)) out.push({ server: "Play4u Embed", link, type: "iframe" });
  return out;
}
