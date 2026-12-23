import { Info, ProviderContext } from "../types";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_KEY = "3d23f188636939a03d87c98dd1916c5e";

function parseLink(link: string): { id: string; type: string } {
  try {
    if (link.startsWith("{")) {
      const parsed = JSON.parse(link);
      return { id: String(parsed.id), type: parsed.type || "movie" };
    }
    const url = new URL(link);
    const id = url.searchParams.get("id") || "";
    const type = url.searchParams.get("type") || "movie";
    return { id, type };
  } catch {
    const idMatch = link.match(/id=([^&]+)/);
    const typeMatch = link.match(/type=([^&]+)/);
    return {
      id: idMatch ? idMatch[1] : link,
      type: typeMatch ? typeMatch[1] : "movie",
    };
  }
}

export const getMeta = async function ({
  link,
  providerContext,
}: {
  link: string;
  providerContext: ProviderContext;
}): Promise<Info> {
  const { axios } = providerContext;
  const { id, type } = parseLink(link);
  const isMovie = type === "movie";

  const response = await axios.get(`${TMDB_BASE}/${isMovie ? "movie" : "tv"}/${id}`, {
    params: { api_key: TMDB_KEY, language: "en-US", append_to_response: "credits,external_ids,content_ratings" },
  });

  const data = response.data;
  if (!data) {
    throw new Error(`Media metadata not found for ID: ${id}`);
  }

  const title = (isMovie ? data.title : data.name) || "Untitled";
  const image = data.poster_path
    ? `https://image.tmdb.org/t/p/w500${data.poster_path}`
    : "";
  const rating = data.vote_average
    ? Number(data.vote_average).toFixed(1)
    : undefined;

  if (isMovie) {
    return {
      title,
      synopsis: data.overview || "",
      image,
      poster: image,
      imdbId: data.imdb_id || "",
      type: "movie",
      rating,
      linkList: [
        {
          title: "Movie",
          quality: "1080p",
          directLinks: [
            {
              title: data.title || "Play Movie",
              link: JSON.stringify({ id, type: "movie" }),
              type: "movie",
            },
          ],
        },
      ],
    };
  }

  const seasons: any[] = data.seasons || [];
  return {
    title,
    synopsis: data.overview || "",
    image,
    poster: image,
    imdbId: data.external_ids?.imdb_id || "",
    type: "series",
    rating,
    linkList: seasons
      .filter((s) => s.season_number > 0)
      .map((s) => ({
        title: s.name || `Season ${s.season_number}`,
        episodesLink: JSON.stringify({
          id,
          season: s.season_number,
          type: "tv",
        }),
      })),
  };
};
