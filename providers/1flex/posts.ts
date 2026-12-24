import { Post, ProviderContext } from "../types";
import { getBaseUrl } from "../getBaseUrl";

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_KEY = "3d23f188636939a03d87c98dd1916c5e";
const SITE_FALLBACK = "https://1flextv.org";

async function tmdb(axios: any, path: string, params: Record<string, any>, signal?: AbortSignal) {
  const response = await axios.get(`${TMDB_BASE}${path}`, {
    signal,
    params: { api_key: TMDB_KEY, language: "en-US", ...params },
  });
  return response.data || {};
}

export const getPosts = async function ({
  filter,
  page,
  providerValue,
  signal,
  providerContext,
}: {
  filter: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  const { axios } = providerContext;
  const siteBase = ((await getBaseUrl("1flex").catch(() => "")) || SITE_FALLBACK).replace(/\/+$/, "");

  const cleanFilter = filter
    ? filter.startsWith("/")
      ? filter
      : `/${filter}`
    : "/discover/movie?sort_by=popularity.desc&vote_count.gte=500";
  const results: any[] = cleanFilter.includes("tv")
    ? (await tmdb(axios, "/trending/tv/week", { page }, signal)).results || []
    : (await tmdb(axios, "/trending/all/week", { page }, signal)).results || [];
  return results
    .filter((item) => {
      const hasPoster = Boolean(item.poster_path);
      const isReleased = Boolean(item.release_date || item.first_air_date);
      const hasVotes = item.vote_count == null || item.vote_count > 30;
      return hasPoster && isReleased && hasVotes;
    })
    .map((item) => {
      const isMovie = Boolean(
        item.title || item.release_date || item.media_type === "movie"
      );
      const mediaType = isMovie ? "movie" : "tv";
      const title = item.title || item.name || "Untitled";
      const image = item.poster_path
        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
        : "";

      return {
        title,
        link: `${siteBase}/play?id=${item.id}&type=${mediaType}`,
        image,
        tag: mediaType.toUpperCase(),
        cornerTag: item.vote_average
          ? Number(item.vote_average).toFixed(1)
          : undefined,
      };
    });
};

export const getSearchPosts = async function ({
  searchQuery,
  page,
  providerValue,
  signal,
  providerContext,
}: {
  searchQuery: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  const { axios } = providerContext;
  const siteBase = ((await getBaseUrl("1flex").catch(() => "")) || SITE_FALLBACK).replace(/\/+$/, "");

  const results: any[] = (await tmdb(axios, "/search/multi", { query: searchQuery, page, include_adult: false }, signal)).results || [];
  return results
    .filter((item) => item.media_type === "movie" || item.media_type === "tv")
    .map((item) => {
      const isMovie = item.media_type === "movie";
      const mediaType = isMovie ? "movie" : "tv";
      const title = item.title || item.name || "Untitled";
      const image = item.poster_path
        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
        : "";

      return {
        title,
        link: `${siteBase}/play?id=${item.id}&type=${mediaType}`,
        image,
        tag: mediaType.toUpperCase(),
        cornerTag: item.vote_average
          ? Number(item.vote_average).toFixed(1)
          : undefined,
      };
    });
};
