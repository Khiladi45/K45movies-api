import { Stream, ProviderContext } from "../types";
export const getStream = async function ({
  link: id,
  providerContext,
}: {
  link: string;
  providerContext: ProviderContext;
}): Promise<Stream[]> {
  try {
    const streamUrl = typeof id === "string" && /^https?:\/\//i.test(id) ? id : `https://hianime.ba/watch/${id}`;
    return [{ server: "HiAnime", link: streamUrl, type: "iframe", headers: { Referer: "https://hianime.ba/" } }];
  } catch (err) {
    console.error(err);
    return [];
  }
};
