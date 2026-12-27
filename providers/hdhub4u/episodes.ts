import { EpisodeLink, ProviderContext } from "../types";
import { throwProviderError } from "../providerErrors";

/** A HubDrive season pack page: one file per episode. */
export const getEpisodes = async function ({
  url,
  providerContext,
}: {
  url: string;
  providerContext: ProviderContext;
}): Promise<EpisodeLink[]> {
  try {
    const { axios, cheerio, commonHeaders: headers } = providerContext;
    const $ = cheerio.load((await axios.get(url, { headers })).data);
    const files: { order: number; title: string; link: string }[] = [];
    $(".pack-clean-file").each((_i, element) => {
      const name = $(element).find(".pack-clean-title").text().trim();
      const href = $(element).find("a.pack-clean-link").attr("href");
      if (!href) return;
      const number = Number(name.match(/S\d{1,2}[ ._-]?E(\d{1,3})/i)?.[1] || 0);
      files.push({
        order: number || files.length + 1,
        title: number ? `Episode ${number}` : name,
        link: new URL(href, url).href,
      });
    });
    return files.sort((a, b) => a.order - b.order).map(({ title, link }) => ({ title, link }));
  } catch (err) {
    return throwProviderError("HDHub4u", "episodes", err);
  }
};
