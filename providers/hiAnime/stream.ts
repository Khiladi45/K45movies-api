import { Stream, ProviderContext } from "../types";
import { getBaseUrl } from "../getBaseUrl";
export const getStream = async function ({
  link: id,
  providerContext,
}: {
  link: string;
  providerContext: ProviderContext;
}): Promise<Stream[]> {
  try {
    const baseUrl = ((await getBaseUrl("consumet").catch(() => "")) || "https://hianime.ba").replace(/\/+$/, "");
    const streamUrl = typeof id === "string" && /^https?:\/\//i.test(id) ? id : `${baseUrl}/watch/${id}`;
    return [{ server: "HiAnime", link: streamUrl, type: "iframe", headers: { Referer: `${baseUrl}/` } }];
  } catch (err) {
    console.error(err);
    return [];
  }
};
