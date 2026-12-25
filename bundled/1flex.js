var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a2, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a2, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a2, prop, b[prop]);
    }
  return a2;
};
var __spreadProps = (a2, b) => __defProps(a2, __getOwnPropDescs(b));
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};

// providers/1flex/catalog.ts
var catalog_exports = {};
__export(catalog_exports, {
  catalog: () => catalog,
  genres: () => genres
});
var catalog, genres;
var init_catalog = __esm({
  "providers/1flex/catalog.ts"() {
    "use strict";
    catalog = [
      {
        title: "Trending Movies",
        filter: "/discover/movie?sort_by=popularity.desc&vote_count.gte=500"
      },
      {
        title: "Popular TV Shows",
        filter: "/discover/tv?sort_by=popularity.desc&vote_count.gte=200"
      },
      {
        title: "Top Rated Movies",
        filter: "/discover/movie?sort_by=vote_average.desc&vote_count.gte=1000"
      },
      {
        title: "Top Rated TV Shows",
        filter: "/discover/tv?sort_by=vote_average.desc&vote_count.gte=500"
      }
    ];
    genres = [
      { title: "Action", filter: "/discover/movie?with_genres=28" },
      { title: "Adventure", filter: "/discover/movie?with_genres=12" },
      { title: "Animation", filter: "/discover/movie?with_genres=16" },
      { title: "Comedy", filter: "/discover/movie?with_genres=35" },
      { title: "Crime", filter: "/discover/movie?with_genres=80" },
      { title: "Documentary", filter: "/discover/movie?with_genres=99" },
      { title: "Drama", filter: "/discover/movie?with_genres=18" },
      { title: "Family", filter: "/discover/movie?with_genres=10751" },
      { title: "Fantasy", filter: "/discover/movie?with_genres=14" },
      { title: "Horror", filter: "/discover/movie?with_genres=27" },
      { title: "Mystery", filter: "/discover/movie?with_genres=9648" },
      { title: "Romance", filter: "/discover/movie?with_genres=10749" },
      { title: "Sci-Fi", filter: "/discover/movie?with_genres=878" },
      { title: "Thriller", filter: "/discover/movie?with_genres=53" }
    ];
  }
});

// providers/1flex/posts.ts
var posts_exports = {};
__export(posts_exports, {
  getPosts: () => getPosts,
  getSearchPosts: () => getSearchPosts
});
var DB_BASE, getPosts, getSearchPosts;
var init_posts = __esm({
  "providers/1flex/posts.ts"() {
    "use strict";
    DB_BASE = "https://db.1flow.st";
    getPosts = function(_0) {
      return __async(this, arguments, function* ({
        filter,
        page,
        providerValue,
        signal,
        providerContext
      }) {
        var _a;
        const { axios } = providerContext;
        const cleanFilter = filter ? filter.startsWith("/") ? filter : `/${filter}` : "/discover/movie?sort_by=popularity.desc&vote_count.gte=500";
        const url = `${DB_BASE}${cleanFilter}${cleanFilter.includes("?") ? "&" : "?"}page=${page}`;
        const response = yield axios.get(url, {
          signal,
          headers: __spreadProps(__spreadValues({}, providerContext.commonHeaders), {
            Referer: "https://www.1flow.st/",
            Origin: "https://www.1flow.st"
          })
        });
        const results = ((_a = response.data) == null ? void 0 : _a.results) || [];
        return results.filter((item) => {
          const hasPoster = Boolean(item.poster_path);
          const isReleased = Boolean(item.release_date || item.first_air_date);
          return hasPoster && isReleased;
        }).map((item) => {
          const isMovie = Boolean(
            item.title || item.release_date || item.media_type === "movie"
          );
          const mediaType = isMovie ? "movie" : "tv";
          const title = item.title || item.name || "Untitled";
          const image = item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : "";
          return {
            title,
            link: `https://www.1flow.st/play?id=${item.id}&type=${mediaType}`,
            image,
            tag: mediaType.toUpperCase(),
            cornerTag: item.vote_average ? Number(item.vote_average).toFixed(1) : void 0
          };
        });
      });
    };
    getSearchPosts = function(_0) {
      return __async(this, arguments, function* ({
        searchQuery,
        page,
        providerValue,
        signal,
        providerContext
      }) {
        var _a;
        const { axios } = providerContext;
        const cleanQuery = (searchQuery || "").trim();
        if (!cleanQuery) return [];
        const url = `${DB_BASE}/search/multi?query=${encodeURIComponent(cleanQuery)}&page=${page}`;
        const response = yield axios.get(url, {
          signal,
          headers: __spreadProps(__spreadValues({}, providerContext.commonHeaders), {
            Referer: "https://www.1flow.st/",
            Origin: "https://www.1flow.st"
          })
        });
        const results = ((_a = response.data) == null ? void 0 : _a.results) || [];
        return results.filter((item) => {
          const type = item.media_type || (item.title ? "movie" : item.name ? "tv" : null);
          return type === "movie" || type === "tv";
        }).map((item) => {
          const isMovie = item.media_type === "movie" || Boolean(item.title && !item.name);
          const mediaType = isMovie ? "movie" : "tv";
          const title = item.title || item.name || "Untitled";
          const image = item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : "";
          return {
            title,
            link: `https://www.1flow.st/play?id=${item.id}&type=${mediaType}`,
            image,
            tag: mediaType.toUpperCase(),
            cornerTag: item.vote_average ? Number(item.vote_average).toFixed(1) : void 0
          };
        });
      });
    };
  }
});

// providers/tracking.ts
function parseStrictInt(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) ? value : void 0;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) return void 0;
    const parsed = Number(trimmed);
    return Number.isSafeInteger(parsed) ? parsed : void 0;
  }
  return void 0;
}
function toValidSeason(value) {
  const n = parseStrictInt(value);
  return n !== void 0 && n >= 0 && n <= 999 ? n : void 0;
}
function toValidEpisode(value) {
  const n = parseStrictInt(value);
  return n !== void 0 && n >= 1 && n <= 9999 ? n : void 0;
}
var init_tracking = __esm({
  "providers/tracking.ts"() {
    "use strict";
  }
});

// providers/1flex/meta.ts
var meta_exports = {};
__export(meta_exports, {
  getMeta: () => getMeta
});
function parseLink(link) {
  try {
    if (link.startsWith("{")) {
      const parsed = JSON.parse(link);
      return { id: String(parsed.id), type: parsed.type || "movie" };
    }
    const url = new URL(link);
    const id = url.searchParams.get("id") || "";
    const type = url.searchParams.get("type") || "movie";
    return { id, type };
  } catch (e) {
    const idMatch = link.match(/id=([^&]+)/);
    const typeMatch = link.match(/type=([^&]+)/);
    return {
      id: idMatch ? idMatch[1] : link,
      type: typeMatch ? typeMatch[1] : "movie"
    };
  }
}
var DB_BASE2, getMeta;
var init_meta = __esm({
  "providers/1flex/meta.ts"() {
    "use strict";
    init_tracking();
    DB_BASE2 = "https://db.1flow.st";
    getMeta = function(_0) {
      return __async(this, arguments, function* ({
        link,
        providerContext
      }) {
        var _a;
        const { axios } = providerContext;
        const { id, type } = parseLink(link);
        const isMovie = type === "movie";
        const endpoint = isMovie ? `${DB_BASE2}/movie/${id}?append_to_response=images,videos,releases,credits,similar` : `${DB_BASE2}/tv/${id}?append_to_response=images,videos,content_ratings,credits,similar,external_ids`;
        const response = yield axios.get(endpoint, {
          headers: __spreadProps(__spreadValues({}, providerContext.commonHeaders), {
            Referer: "https://www.1flow.st/",
            Origin: "https://www.1flow.st"
          })
        });
        const data = response.data;
        if (!data) {
          throw new Error(`Media metadata not found for ID: ${id}`);
        }
        const title = (isMovie ? data.title : data.name) || "Untitled";
        const image = data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : "";
        const rating = data.vote_average ? Number(data.vote_average).toFixed(1) : void 0;
        const imdbId = isMovie ? data.imdb_id || "" : ((_a = data.external_ids) == null ? void 0 : _a.imdb_id) || "";
        const year = (isMovie ? data.release_date : data.first_air_date || "").slice(0, 4);
        const genres2 = Array.isArray(data.genres) ? data.genres : [];
        const originCountries = Array.isArray(data.origin_country) ? data.origin_country : [];
        const hasAnimation = genres2.some(
          (g) => (g == null ? void 0 : g.id) === 16 || /^animation$/i.test(String((g == null ? void 0 : g.name) || ""))
        );
        const isJapanese = data.original_language === "ja" || originCountries.includes("JP");
        const isAnime = hasAnimation && isJapanese ? true : void 0;
        if (isMovie) {
          return __spreadProps(__spreadValues({
            title,
            synopsis: data.overview || "",
            image,
            poster: image
          }, isAnime ? { isAnime: true } : {}), {
            imdbId,
            tmdbId: id,
            type: "movie",
            rating,
            linkList: [
              {
                title: "Movie",
                quality: "1080p",
                directLinks: [
                  {
                    title: data.title || "Play Movie",
                    link: JSON.stringify({ id, type: "movie", title, year, imdbId }),
                    type: "movie"
                  }
                ]
              }
            ]
          });
        }
        const seasons = data.seasons || [];
        return __spreadProps(__spreadValues({
          title,
          synopsis: data.overview || "",
          image,
          poster: image
        }, isAnime ? { isAnime: true } : {}), {
          imdbId,
          tmdbId: id,
          type: "series",
          rating,
          linkList: seasons.filter((s) => s.season_number > 0).map((s) => {
            const seasonNumber = toValidSeason(s.season_number);
            return __spreadProps(__spreadValues({}, seasonNumber !== void 0 ? { seasonNumber } : {}), {
              title: s.name || `Season ${s.season_number}`,
              episodesLink: JSON.stringify({
                id,
                season: s.season_number,
                type: "tv",
                title,
                year,
                imdbId
              })
            });
          })
        });
      });
    };
  }
});

// providers/1flex/makimaJs.ts
function createMakimaJsExports() {
  var bufferView;
  var base64ReverseLookup = new Uint8Array(
    123
    /*'z'+1*/
  );
  for (var i = 25; i >= 0; --i) {
    base64ReverseLookup[48 + i] = 52 + i;
    base64ReverseLookup[65 + i] = i;
    base64ReverseLookup[97 + i] = 26 + i;
  }
  base64ReverseLookup[43] = 62;
  base64ReverseLookup[47] = 63;
  function base64DecodeToExistingUint8Array(uint8Array, offset, b64) {
    var b1, b2, i2 = 0, j = offset, bLength = b64.length, end = offset + (bLength * 3 >> 2) - (b64[bLength - 2] == "=") - (b64[bLength - 1] == "=");
    for (; i2 < bLength; i2 += 4) {
      b1 = base64ReverseLookup[b64.charCodeAt(i2 + 1)];
      b2 = base64ReverseLookup[b64.charCodeAt(i2 + 2)];
      uint8Array[j++] = base64ReverseLookup[b64.charCodeAt(i2)] << 2 | b1 >> 4;
      if (j < end) uint8Array[j++] = b1 << 4 | b2 >> 2;
      if (j < end) uint8Array[j++] = b2 << 6 | base64ReverseLookup[b64.charCodeAt(i2 + 3)];
    }
    return uint8Array;
  }
  function initActiveSegments(imports) {
    base64DecodeToExistingUint8Array(bufferView, 1036, "HA==");
    base64DecodeToExistingUint8Array(bufferView, 1048, "AQ==");
    base64DecodeToExistingUint8Array(bufferView, 1068, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 1080, "BQAAABAAAAAgBAAAIAQ=");
    base64DecodeToExistingUint8Array(bufferView, 1116, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 1128, "AgAAABwAAABJAG4AdgBhAGwAaQBkACAAbABlAG4AZwB0AGg=");
    base64DecodeToExistingUint8Array(bufferView, 1164, "PA==");
    base64DecodeToExistingUint8Array(bufferView, 1176, "AgAAACYAAAB+AGwAaQBiAC8AYQByAHIAYQB5AGIAdQBmAGYAZQByAC4AdABz");
    base64DecodeToExistingUint8Array(bufferView, 1228, "PA==");
    base64DecodeToExistingUint8Array(bufferView, 1240, "AgAAACgAAABBAGwAbABvAGMAYQB0AGkAbwBuACAAdABvAG8AIABsAGEAcgBnAGU=");
    base64DecodeToExistingUint8Array(bufferView, 1292, "PA==");
    base64DecodeToExistingUint8Array(bufferView, 1304, "AgAAACAAAAB+AGwAaQBiAC8AcgB0AC8AaQB0AGMAbQBzAC4AdABz");
    base64DecodeToExistingUint8Array(bufferView, 1420, "PA==");
    base64DecodeToExistingUint8Array(bufferView, 1432, "AgAAACQAAABJAG4AZABlAHgAIABvAHUAdAAgAG8AZgAgAHIAYQBuAGcAZQ==");
    base64DecodeToExistingUint8Array(bufferView, 1484, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 1496, "AgAAABQAAAB+AGwAaQBiAC8AcgB0AC4AdABz");
    base64DecodeToExistingUint8Array(bufferView, 1564, "PA==");
    base64DecodeToExistingUint8Array(bufferView, 1576, "AgAAAB4AAAB+AGwAaQBiAC8AcgB0AC8AdABsAHMAZgAuAHQAcw==");
    base64DecodeToExistingUint8Array(bufferView, 1628, "HAI=");
    base64DecodeToExistingUint8Array(bufferView, 1640, "AQAAAAACAAAsu50+S/Goqi5l3nlliT3VvsQAw0fYuI1zs040SlrO42J/n0eTbYQI/Tkp+H55tb5afxcHRmvH9Qbkd95NsGgLnoktCdSoz8YSXBENY2ubJ5iyqXEg2BPtEpgI0c/5oSf6Mwc0mf0T/xhYWFU1UOsUKhc+6xbB1dTFg0Jqeiw+A286JiTgbAcTxhTydmCppfzISi/k3a6jjAy/BlaK+eo0UtKj4K0wYWUGd9mCl2W1S8eSzIugmVZRmfwJMCD79szcwSA3o0Ied9iXtm8GyzSO9xNxZKNsliRiDlve2pQKBwZRy6B3irFfDzMDsoZvmIhq4YEXE3qHRLnObc6GLHGonyThoPnliJKM059SVjNrk/z8e3XKaM4/nFojmPiWp/0z0rSwRS0kxIT3yW23vyMzvbpMZoD4eIB3kM09qKTMJVWLNTmKRpmvt8jBULIszLBLbYr769Edo7lYnNYkGGb5svA4vsUqcrlAoqkeko914qa3mRfj07K2bVWl4qXFZlHPhr0EdssXXrklXXugmLmLLMBLrOY1cwg4jkY5/P3zMKcmZCDI1vBptt73+jVhYXqFc67j0w8NZnBl7mXD6eua6yQ7dVcOQ4bt/pwML8ETnw5FkAECjuprUUU6VdEAKstGQWKrRkWhIv0Jpwme/kBkzBUx2TZJJpT82osBDTkC2g==");
    base64DecodeToExistingUint8Array(bufferView, 2172, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 2184, "BgAAABAAAABwBgAAcAYAAAACAAAAAg==");
    base64DecodeToExistingUint8Array(bufferView, 2220, "nA==");
    base64DecodeToExistingUint8Array(bufferView, 2232, "AQAAAIAAAABv7XtNZ17DWrLGYzW4enSX0ATv/luQIx5RVr7C+xCUE7AJtFTkJOXYxQK3QHvgJynh+P5u9uBtQvAYJjacHBui39Uw8Hj5rXq3bziiux+YF+eyn8R+ltsmzWsayO0zQiG8bANC/B6/fN7l0438wKrE1RUb00cWey0Rfx5BileeNw==");
    base64DecodeToExistingUint8Array(bufferView, 2380, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 2392, "BgAAABAAAADACAAAwAgAAIAAAACA");
    base64DecodeToExistingUint8Array(bufferView, 2428, "HAI=");
    base64DecodeToExistingUint8Array(bufferView, 2440, "AQAAAAACAABfAAAA+gEAAJsAAAByAAAAzgAAAGYAAADJAAAAkgAAAHkAAABRAAAAiQEAADMAAACXAAAAnwEAAIMAAAAPAAAABQEAAG4BAAAmAAAAGwEAAHsAAABGAAAAJQAAAPoAAADMAAAAgwEAAJ0BAACrAQAAEwAAADEAAADcAQAASQAAAAkBAACmAAAA+AEAANEAAAABAAAAuQEAADcBAABBAAAABgEAAE0AAABHAAAALwEAAGIBAAAWAAAAMgAAAO8BAAAsAQAANAEAALUAAAAlAQAAGAEAACMBAAAmAQAASwAAACcBAADYAQAAwwEAANIAAADbAAAASwEAADwAAAAPAQAAZwEAAKMAAAATAQAAogAAACABAAAUAQAA0AAAANABAACBAQAAdAAAAIcBAACFAQAAKQEAAO0AAAB2AAAAaAEAAJwAAADzAQAAXAAAAO8AAAAXAQAAhAAAAI0BAACgAAAALQEAAPsBAACFAAAArAAAACIAAABZAQAAlQEAAJIBAAAhAQAAQwAAADQAAAA4AQAAvwAAAHwAAABhAQAAxQEAAN0AAAAuAAAAswAAAB4AAACQAAAAYAEAABYBAAD/AAAAjgEAANkBAACnAQAA0gEAACcAAAAaAAAA6gAAAD4AAAALAQAAzgEAACsBAAALAAAAvQAAALUBAACcAQAAaw==");
    base64DecodeToExistingUint8Array(bufferView, 2972, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 2984, "BwAAABAAAACQCQAAkAkAAAACAACA");
    base64DecodeToExistingUint8Array(bufferView, 3020, "HAE=");
    base64DecodeToExistingUint8Array(bufferView, 3032, "AQAAAAABAACYL4pCkUQ3cc/7wLWl27XpW8JWOfER8Vmkgj+S1V4cq5iqB9gBW4MSvoUxJMN9DFV0Xb5y/rHegKcG3Jt08ZvBwWmb5IZHvu/GncEPzKEMJG8s6S2qhHRK3KmwXNqI+XZSUT6YbcYxqMgnA7DHf1m/8wvgxkeRp9VRY8oGZykpFIUKtyc4IRsu/G0sTRMNOFNUcwpluwpqdi7JwoGFLHKSoei/oktmGqhwi0vCo1FsxxnoktEkBpnWhTUO9HCgahAWwaQZCGw3Hkx3SCe1vLA0swwcOUqq2E5Pypxb828uaO6Cj3RvY6V4FHjIhAgCx4z6/76Q62xQpPej+b7yeHHG");
    base64DecodeToExistingUint8Array(bufferView, 3308, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 3320, "CAAAABAAAADgCwAA4AsAAAABAABA");
    base64DecodeToExistingUint8Array(bufferView, 3356, "HAE=");
    base64DecodeToExistingUint8Array(bufferView, 3368, "AQAAAAABAABjfHd78mtvxTABZyv+16t2yoLJffpZR/Ct1KKvnKRywLf9kyY2P/fMNKXl8XHYMRUExyPDGJYFmgcSgOLrJ7J1CYMsGhtuWqBSO9azKeMvhFPRAO0g/LFbasu+OUpMWM/Q76r7Q00zhUX5An9QPJ+oUaNAj5KdOPW8ttohEP/z0s0ME+xfl0QXxKd+PWRdGXNggU/cIiqQiEbuuBTeXgvb4DI6CkkGJFzC06xikZXkeefIN22N1U6pbFb06mV6rgi6eCUuHKa0xujddB9LvYuKcD61ZkgD9g5hNVe5hsEdnuH4mBFp2Y6Umx6H6c5VKN+MoYkNv+ZCaEGZLQ+wVLsW");
    base64DecodeToExistingUint8Array(bufferView, 3644, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 3656, "BgAAABAAAAAwDQAAMA0AAAABAAAAAQ==");
    base64DecodeToExistingUint8Array(bufferView, 3692, "HA==");
    base64DecodeToExistingUint8Array(bufferView, 3704, "AQAAAAsAAAAAAQIECBAgQIAbNg==");
    base64DecodeToExistingUint8Array(bufferView, 3724, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 3736, "BgAAABAAAACADgAAgA4AAAsAAAAL");
    base64DecodeToExistingUint8Array(bufferView, 3772, "PA==");
    base64DecodeToExistingUint8Array(bufferView, 3784, "AgAAACoAAAB2AGkAZAB1AGsAaQA6AGYAcgBhAG0AZQAtAHAAZQByAG0AOgB2ADE=");
    base64DecodeToExistingUint8Array(bufferView, 3836, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 3848, "AgAAABoAAAB+AGwAaQBiAC8AYQByAHIAYQB5AC4AdABz");
    base64DecodeToExistingUint8Array(bufferView, 3884, "HA==");
    base64DecodeToExistingUint8Array(bufferView, 3896, "AQ==");
    base64DecodeToExistingUint8Array(bufferView, 3916, "PA==");
    base64DecodeToExistingUint8Array(bufferView, 3928, "AgAAACQAAAB+AGwAaQBiAC8AdAB5AHAAZQBkAGEAcgByAGEAeQAuAHQAcw==");
    base64DecodeToExistingUint8Array(bufferView, 3980, "PA==");
    base64DecodeToExistingUint8Array(bufferView, 3992, "AgAAACwAAAB2AGkAZAB1AGsAaQA6AHAAZQBwAHAAZQByAC0AcABlAHIAbQA6AHYAMQ==");
    base64DecodeToExistingUint8Array(bufferView, 4044, "PA==");
    base64DecodeToExistingUint8Array(bufferView, 4056, "AgAAACYAAAB+AGwAaQBiAC8AcwB0AGEAdABpAGMAYQByAHIAYQB5AC4AdABz");
    base64DecodeToExistingUint8Array(bufferView, 4108, "PA==");
    base64DecodeToExistingUint8Array(bufferView, 4120, "AgAAACoAAAB2AGkAZAB1AGsAaQA6AHcAcgBhAHAALQBwAGUAcABwAGUAcgA6AHYAMQ==");
    base64DecodeToExistingUint8Array(bufferView, 4172, "LA==");
    base64DecodeToExistingUint8Array(bufferView, 4184, "AgAAABwAAAB2AGkAZAB1AGsAaQA6AHcAcgBhAHAAOgB2ADE=");
    base64DecodeToExistingUint8Array(bufferView, 4224, "CwAAACAAAAAgAAAAIAAAAAAAAABBAAAAAkEAAEIAAAACCQAAAgEAAAEBAAAkAQ==");
  }
  function wasm2js_trap() {
    throw new Error("abort");
  }
  function wasm2js_memory_fill(dest, value, size) {
    dest = dest >>> 0;
    size = size >>> 0;
    if (dest + size > bufferView.length) throw "trap: invalid memory.fill";
    bufferView.fill(value, dest, dest + size);
  }
  function wasm2js_memory_copy(dest, source, size) {
    bufferView.copyWithin(dest, source, source + size);
  }
  function asmFunc(imports) {
    var buffer = new ArrayBuffer(65536);
    var HEAP8 = new Int8Array(buffer);
    var HEAP16 = new Int16Array(buffer);
    var HEAP32 = new Int32Array(buffer);
    var HEAPU8 = new Uint8Array(buffer);
    var HEAPU16 = new Uint16Array(buffer);
    var HEAPU32 = new Uint32Array(buffer);
    var HEAPF32 = new Float32Array(buffer);
    var HEAPF64 = new Float64Array(buffer);
    var Math_imul = Math.imul;
    var Math_fround = Math.fround;
    var Math_abs = Math.abs;
    var Math_clz32 = Math.clz32;
    var Math_min = Math.min;
    var Math_max = Math.max;
    var Math_floor = Math.floor;
    var Math_ceil = Math.ceil;
    var Math_trunc = Math.trunc;
    var Math_sqrt = Math.sqrt;
    var env = imports.env;
    var fimport$0 = env.abort;
    var global$0 = 1088;
    var global$1 = 0;
    var global$2 = 0;
    var global$3 = 0;
    var global$4 = 0;
    var global$5 = 0;
    var global$6 = 0;
    var global$7 = 0;
    var global$8 = 0;
    var global$9 = 0;
    var global$10 = 0;
    var global$11 = 0;
    var global$12 = 0;
    var global$13 = 37040;
    function $0($0_1, $1_1) {
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $0_1;
      if (HEAPU32[$0_1 + 8 >> 2] <= $1_1 >>> 0) {
        fimport$0(1440, 3936, 167, 45);
        wasm2js_trap();
      }
      HEAP32[global$13 >> 2] = $0_1;
      global$13 = global$13 + 4 | 0;
      return HEAPU8[$1_1 + HEAP32[$0_1 + 4 >> 2] | 0];
    }
    function $1($0_1, $1_1, $2_1) {
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $0_1;
      if (HEAPU32[$0_1 + 8 >> 2] <= $1_1 >>> 0) {
        fimport$0(1440, 3936, 178, 45);
        wasm2js_trap();
      }
      HEAP32[global$13 >> 2] = $0_1;
      HEAP8[$1_1 + HEAP32[$0_1 + 4 >> 2] | 0] = $2_1;
      global$13 = global$13 + 4 | 0;
    }
    function $2($0_1) {
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $0_1;
      global$13 = global$13 + 4 | 0;
      return HEAP32[$0_1 + 8 >> 2];
    }
    function $3($0_1) {
      return $45($0_1, 0, 4);
    }
    function $4() {
      if ((global$13 | 0) < 4272) {
        fimport$0(37072, 37120, 1, 1);
        wasm2js_trap();
      }
    }
    function $5($0_1, $1_1) {
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $0_1;
      if ($28($0_1) >>> 0 <= $1_1 >>> 0) {
        fimport$0(1440, 4064, 78, 41);
        wasm2js_trap();
      }
      global$13 = global$13 + 4 | 0;
      return HEAP32[($1_1 << 2) + $0_1 >> 2];
    }
    function $6($0_1, $1_1, $2_1) {
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $0_1;
      if ($28($0_1) >>> 0 <= $1_1 >>> 0) {
        fimport$0(1440, 4064, 93, 41);
        wasm2js_trap();
      }
      HEAP32[global$13 >> 2] = $0_1;
      HEAP32[($1_1 << 2) + $0_1 >> 2] = $2_1;
      global$13 = global$13 + 4 | 0;
    }
    function $7($0_1, $1_1) {
      var $2_1 = 0, $3_1 = 0, $4_1 = 0;
      global$13 = global$13 - 8 | 0;
      $4();
      $2_1 = global$13;
      HEAP32[$2_1 >> 2] = 0;
      HEAP32[$2_1 + 4 >> 2] = 0;
      $4_1 = global$13;
      $2_1 = $3($1_1);
      HEAP32[$4_1 >> 2] = $2_1;
      while (1) {
        if (($1_1 | 0) > ($3_1 | 0)) {
          HEAP32[global$13 + 4 >> 2] = $2_1;
          $1($2_1, $3_1, HEAPU8[$0_1 + $3_1 | 0]);
          $3_1 = $3_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      global$13 = global$13 + 8 | 0;
      return $2_1;
    }
    function $8($0_1) {
      if (!$0_1) {
        return;
      }
      $0_1 = $0_1 - 20 | 0;
      if (($12($0_1) | 0) == (global$8 | 0)) {
        $23($0_1);
        global$4 = global$4 + 1 | 0;
      }
    }
    function $9($0_1, $1_1) {
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $0_1;
      if (HEAPU32[$0_1 + 12 >> 2] <= $1_1 >>> 0) {
        fimport$0(1440, 3856, 114, 42);
        wasm2js_trap();
      }
      HEAP32[global$13 >> 2] = $0_1;
      global$13 = global$13 + 4 | 0;
      return HEAPU8[$1_1 + HEAP32[$0_1 + 4 >> 2] | 0];
    }
    function $10($0_1) {
      return HEAP32[$0_1 + 4 >> 2] & -4;
    }
    function $11($0_1, $1_1) {
      var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0, wasm2js_i32$2 = 0;
      if ($0_1 >>> 0 >= 1073741804) {
        fimport$0(1248, 1312, 261, 31);
        wasm2js_trap();
      }
      if (global$1 >>> 0 >= global$2 >>> 0) {
        block: {
          $2_1 = 2048;
          while (1) {
            $4_1 = $2_1;
            __inlined_func$48: {
              block3: {
                switch (global$3 | 0) {
                  case 0:
                    global$3 = 1;
                    global$4 = 0;
                    $33();
                    global$6 = global$7;
                    $2_1 = global$4;
                    break __inlined_func$48;
                  case 1:
                    $3_1 = !global$8;
                    $2_1 = $10(global$6);
                    while (1) {
                      if ((global$7 | 0) != ($2_1 | 0)) {
                        global$6 = $2_1;
                        if (($12($2_1) | 0) != ($3_1 | 0)) {
                          $35($2_1, $3_1);
                          global$4 = 0;
                          $24($2_1 + 20 | 0);
                          $2_1 = global$4;
                          break __inlined_func$48;
                        }
                        $2_1 = $10($2_1);
                        continue;
                      }
                      break;
                    }
                    ;
                    global$4 = 0;
                    $33();
                    if (($10(global$6) | 0) == (global$7 | 0)) {
                      $2_1 = global$13;
                      while (1) {
                        if ($2_1 >>> 0 < 37040) {
                          $8(HEAP32[$2_1 >> 2]);
                          $2_1 = $2_1 + 4 | 0;
                          continue;
                        }
                        break;
                      }
                      ;
                      $2_1 = $10(global$6);
                      while (1) {
                        if ((global$7 | 0) != ($2_1 | 0)) {
                          if (($12($2_1) | 0) != ($3_1 | 0)) {
                            $35($2_1, $3_1);
                            $24($2_1 + 20 | 0);
                          }
                          $2_1 = $10($2_1);
                          continue;
                        }
                        break;
                      }
                      ;
                      $2_1 = global$9;
                      global$9 = global$7;
                      global$7 = $2_1;
                      global$8 = $3_1;
                      global$6 = $10($2_1);
                      global$3 = 2;
                    }
                    $2_1 = global$4;
                    break __inlined_func$48;
                  case 2:
                    $2_1 = global$6;
                    if (($2_1 | 0) != (global$7 | 0)) {
                      global$6 = $10($2_1);
                      $12($2_1);
                      if ($2_1 >>> 0 < 37040) {
                        HEAP32[$2_1 + 4 >> 2] = 0;
                        HEAP32[$2_1 + 8 >> 2] = 0;
                      } else {
                        global$1 = global$1 - $37($2_1) | 0;
                        $2_1 = $2_1 + 4 | 0;
                        if ($2_1 >>> 0 >= 37040) {
                          if (!global$10) {
                            $31();
                          }
                          $3_1 = $2_1 - 4 | 0;
                          HEAP32[$3_1 >> 2] = HEAP32[$3_1 >> 2] | 1;
                          $21(global$10, $3_1);
                        }
                      }
                      $2_1 = 10;
                      break __inlined_func$48;
                    }
                    HEAP32[global$7 + 4 >> 2] = global$7;
                    HEAP32[global$7 + 8 >> 2] = global$7;
                    global$3 = 0;
                    break;
                  default:
                    break block3;
                }
                ;
              }
              $2_1 = 0;
            }
            $2_1 = $4_1 - $2_1 | 0;
            if (!global$3) {
              global$2 = (global$1 << 1) + 1024 | 0;
              break block;
            }
            if (($2_1 | 0) > 0) {
              continue;
            }
            break;
          }
          ;
          global$2 = global$1 + ((global$1 - global$2 >>> 0 < 1024) << 10) | 0;
        }
      }
      if (!global$10) {
        $31();
      }
      $4_1 = global$10;
      $2_1 = $0_1 + 16 | 0;
      if ($2_1 >>> 0 > 1073741820) {
        fimport$0(1248, 1584, 461, 29);
        wasm2js_trap();
      }
      $5_1 = $2_1 >>> 0 <= 12 ? 12 : ($2_1 + 19 & -16) - 4 | 0;
      $2_1 = $29($4_1, $5_1);
      if (!$2_1) {
        $3_1 = HEAP32[$4_1 + 1568 >> 2];
        $2_1 = __wasm_memory_size();
        $3_1 = 4 << (($3_1 | 0) != (($2_1 << 16) - 4 | 0));
        $3_1 = (((wasm2js_i32$0 = $30($5_1), wasm2js_i32$1 = $5_1, wasm2js_i32$2 = $5_1 >>> 0 >= 256, wasm2js_i32$2 ? wasm2js_i32$0 : wasm2js_i32$1) + $3_1 | 0) + 65535 & -65536) >>> 16 | 0;
        if ((__wasm_memory_grow((($2_1 | 0) > ($3_1 | 0) ? $2_1 : $3_1) | 0) | 0) < 0) {
          if ((__wasm_memory_grow($3_1 | 0) | 0) < 0) {
            wasm2js_trap();
          }
        }
        $3_1 = __wasm_memory_size();
        $6_1 = $2_1 << 16;
        $2_1 = $3_1;
        $32($4_1, $6_1, $2_1 << 16);
        $2_1 = $29($4_1, $5_1);
      }
      $20($4_1, $2_1);
      $3_1 = HEAP32[$2_1 >> 2];
      $6_1 = ($3_1 & -4) - $5_1 | 0;
      if ($6_1 >>> 0 >= 16) {
        HEAP32[$2_1 >> 2] = $3_1 & 2 | $5_1;
        $3_1 = $5_1 + ($2_1 + 4 | 0) | 0;
        HEAP32[$3_1 >> 2] = $6_1 - 4 | 1;
        $21($4_1, $3_1);
      } else {
        HEAP32[$2_1 >> 2] = $3_1 & -2;
        $4_1 = ($2_1 + 4 | 0) + (HEAP32[$2_1 >> 2] & -4) | 0;
        HEAP32[$4_1 >> 2] = HEAP32[$4_1 >> 2] & -3;
      }
      HEAP32[$2_1 + 12 >> 2] = $1_1;
      HEAP32[$2_1 + 16 >> 2] = $0_1;
      $36($2_1, global$9, global$8);
      global$1 = $37($2_1) + global$1 | 0;
      $1_1 = $2_1 + 20 | 0;
      wasm2js_memory_fill($1_1, 0, $0_1);
      return $1_1;
    }
    function $12($0_1) {
      return HEAP32[$0_1 + 4 >> 2] & 3;
    }
    function $13($0_1, $1_1, $2_1) {
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $0_1;
      if (HEAP32[$0_1 + 8 >> 2] >>> 2 >>> 0 <= $1_1 >>> 0) {
        fimport$0(1440, 3936, 889, 64);
        wasm2js_trap();
      }
      HEAP32[global$13 >> 2] = $0_1;
      HEAP32[HEAP32[$0_1 + 4 >> 2] + ($1_1 << 2) >> 2] = $2_1;
      global$13 = global$13 + 4 | 0;
    }
    function $14($0_1, $1_1) {
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $0_1;
      if (HEAP32[$0_1 + 8 >> 2] >>> 2 >>> 0 <= $1_1 >>> 0) {
        fimport$0(1440, 3936, 878, 64);
        wasm2js_trap();
      }
      HEAP32[global$13 >> 2] = $0_1;
      global$13 = global$13 + 4 | 0;
      return HEAP32[HEAP32[$0_1 + 4 >> 2] + ($1_1 << 2) >> 2];
    }
    function $15($0_1, $1_1) {
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $0_1;
      global$13 = global$13 + 4 | 0;
      return HEAP32[($0_1 - 20 | 0) + 16 >> 2] >>> 1 >>> 0 <= $1_1 >>> 0 ? -1 : HEAPU16[($1_1 << 1) + $0_1 >> 1];
    }
    function $16($0_1, $1_1, $2_1, $3_1, $4_1) {
      var $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $9_1 = 0, $10_1 = 0, $11_1 = 0, $12_1 = 0, $13_1 = 0, $14_1 = 0, $15_1 = 0, $16_1 = 0, $17_1 = 0, $18_1 = 0, $19_1 = 0, $20_1 = 0, $21_1 = 0, $22_1 = 0, $23_1 = 0;
      global$13 = global$13 - 60 | 0;
      $4();
      wasm2js_memory_fill(global$13, 0, 60);
      HEAP32[global$13 >> 2] = $1_1;
      block1: {
        block: {
          if (($2($1_1) | 0) != 12) {
            break block;
          }
          HEAP32[global$13 >> 2] = $3_1;
          if (($2($3_1) | 0) != 16) {
            break block;
          }
          HEAP32[global$13 >> 2] = $0_1;
          $21_1 = global$13;
          global$13 = global$13 - 12 | 0;
          $4();
          $6_1 = global$13;
          HEAP32[$6_1 >> 2] = 0;
          HEAP32[$6_1 + 4 >> 2] = 0;
          HEAP32[global$13 + 8 >> 2] = 0;
          $6_1 = global$13;
          $8_1 = $19(60);
          HEAP32[$6_1 >> 2] = $8_1;
          while (1) {
            if (($5_1 | 0) < 8) {
              HEAP32[global$13 + 4 >> 2] = $8_1;
              HEAP32[global$13 + 8 >> 2] = $0_1;
              $9_1 = $5_1 << 2;
              $6_1 = $0($0_1, $9_1) << 24;
              HEAP32[global$13 + 8 >> 2] = $0_1;
              $6_1 = $0($0_1, $9_1 + 1 | 0) << 16 | $6_1;
              HEAP32[global$13 + 8 >> 2] = $0_1;
              $6_1 = $0($0_1, $9_1 + 2 | 0) << 8 | $6_1;
              HEAP32[global$13 + 8 >> 2] = $0_1;
              $6($8_1, $5_1, $0($0_1, $9_1 + 3 | 0) | $6_1);
              $5_1 = $5_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          $0_1 = 8;
          while (1) {
            if (($0_1 | 0) < 60) {
              HEAP32[global$13 + 4 >> 2] = $8_1;
              $5_1 = $5($8_1, $0_1 - 1 | 0);
              if ($0_1 & 7) {
                if ((($0_1 | 0) % 8 | 0) == 4) {
                  HEAP32[global$13 + 4 >> 2] = 3664;
                  $6_1 = $9(3664, $5_1 >>> 24 | 0) << 24;
                  HEAP32[global$13 + 4 >> 2] = 3664;
                  $6_1 = $9(3664, $5_1 >>> 16 & 255) << 16 | $6_1;
                  HEAP32[global$13 + 4 >> 2] = 3664;
                  $9_1 = $9(3664, $5_1 >>> 8 & 255) << 8 | $6_1;
                  HEAP32[global$13 + 4 >> 2] = 3664;
                  $5_1 = $9(3664, $5_1 & 255) | $9_1;
                }
              } else {
                HEAP32[global$13 + 4 >> 2] = 3664;
                $5_1 = $5_1 << 8 | $5_1 >>> 24;
                $6_1 = $9(3664, $5_1 >>> 24 | 0) << 24;
                HEAP32[global$13 + 4 >> 2] = 3664;
                $6_1 = $9(3664, $5_1 >>> 16 & 255) << 16 | $6_1;
                HEAP32[global$13 + 4 >> 2] = 3664;
                $9_1 = $9(3664, $5_1 >>> 8 & 255) << 8 | $6_1;
                HEAP32[global$13 + 4 >> 2] = 3664;
                $5_1 = $9(3664, $5_1 & 255);
                HEAP32[global$13 + 4 >> 2] = 3744;
                $5_1 = ($5_1 | $9_1) ^ $9(3744, ($0_1 | 0) / 8 | 0) << 24;
              }
              HEAP32[global$13 + 4 >> 2] = $8_1;
              HEAP32[global$13 + 8 >> 2] = $8_1;
              $6($8_1, $0_1, $5($8_1, $0_1 - 8 | 0) ^ $5_1);
              $0_1 = $0_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          global$13 = global$13 + 12 | 0;
          $18_1 = $8_1;
          HEAP32[$21_1 + 4 >> 2] = $8_1;
          $5_1 = global$13;
          $0_1 = $3(16);
          HEAP32[$5_1 + 8 >> 2] = $0_1;
          $5_1 = global$13;
          $10_1 = $3(16);
          HEAP32[$5_1 + 12 >> 2] = $10_1;
          HEAP32[global$13 >> 2] = $8_1;
          HEAP32[global$13 + 16 >> 2] = $0_1;
          HEAP32[global$13 + 20 >> 2] = $10_1;
          $26($8_1, $0_1, $10_1);
          $0_1 = global$13;
          $11_1 = $3(16);
          HEAP32[$0_1 + 24 >> 2] = $11_1;
          while (1) {
            if (($7_1 | 0) < 12) {
              HEAP32[global$13 >> 2] = $11_1;
              HEAP32[global$13 + 16 >> 2] = $1_1;
              $1($11_1, $7_1, $0($1_1, $7_1));
              $7_1 = $7_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          HEAP32[global$13 >> 2] = $11_1;
          $1($11_1, 15, 1);
          $1_1 = global$13;
          $0_1 = $3(16);
          HEAP32[$1_1 + 28 >> 2] = $0_1;
          HEAP32[global$13 >> 2] = $0_1;
          HEAP32[global$13 + 16 >> 2] = $10_1;
          HEAP32[global$13 + 20 >> 2] = $4_1;
          HEAP32[global$13 + 32 >> 2] = $4_1;
          $43($0_1, $10_1, $4_1, $2($4_1));
          HEAP32[global$13 >> 2] = $0_1;
          HEAP32[global$13 + 16 >> 2] = $10_1;
          HEAP32[global$13 + 20 >> 2] = $2_1;
          HEAP32[global$13 + 32 >> 2] = $2_1;
          $43($0_1, $10_1, $2_1, $2($2_1));
          $5_1 = global$13;
          $1_1 = $3(16);
          HEAP32[$5_1 + 36 >> 2] = $1_1;
          HEAP32[global$13 >> 2] = $4_1;
          $5_1 = $2($4_1);
          $4_1 = $5_1;
          $5_1 = $4_1 >> 31 << 3 | $4_1 >>> 29;
          $21_1 = $4_1 << 3;
          $6_1 = $5_1;
          HEAP32[global$13 >> 2] = $2_1;
          $4_1 = $2($2_1);
          $7_1 = $4_1;
          $4_1 = $4_1 >> 31 << 3 | $4_1 >>> 29;
          $22_1 = $7_1 << 3;
          $8_1 = $4_1;
          while (1) {
            if (($14_1 | 0) < 8) {
              HEAP32[global$13 >> 2] = $1_1;
              $7_1 = $14_1 << 3;
              $9_1 = $7_1;
              $4_1 = $6_1;
              $5_1 = $21_1;
              $12_1 = $7_1 & 31;
              $23_1 = 7 - $14_1 | 0;
              if (($7_1 & 63) >>> 0 >= 32) {
                $4_1 = $4_1 >>> $12_1 | 0;
              } else {
                $4_1 = ((1 << $12_1) - 1 & $4_1) << 32 - $12_1 | $5_1 >>> $12_1;
              }
              $1($1_1, $23_1, $4_1 & 255);
              HEAP32[global$13 >> 2] = $1_1;
              $7_1 = $8_1;
              $4_1 = $22_1;
              $12_1 = $9_1 & 31;
              $5_1 = 15 - $14_1 | 0;
              if (($9_1 & 63) >>> 0 >= 32) {
                $4_1 = $8_1 >>> $12_1 | 0;
              } else {
                $4_1 = ((1 << $12_1) - 1 & $7_1) << 32 - $12_1 | $4_1 >>> $12_1;
              }
              $1($1_1, $5_1, $4_1 & 255);
              $14_1 = $14_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          while (1) {
            if (($15_1 | 0) < 16) {
              HEAP32[global$13 >> 2] = $0_1;
              HEAP32[global$13 + 16 >> 2] = $0_1;
              $4_1 = $0($0_1, $15_1);
              HEAP32[global$13 + 16 >> 2] = $1_1;
              $1($0_1, $15_1, $0($1_1, $15_1) ^ $4_1);
              $15_1 = $15_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          HEAP32[global$13 >> 2] = $0_1;
          HEAP32[global$13 + 16 >> 2] = $10_1;
          $44($0_1, $10_1);
          $4_1 = global$13;
          $1_1 = $3(16);
          HEAP32[$4_1 + 40 >> 2] = $1_1;
          HEAP32[global$13 >> 2] = $18_1;
          HEAP32[global$13 + 16 >> 2] = $11_1;
          HEAP32[global$13 + 20 >> 2] = $1_1;
          $26($18_1, $11_1, $1_1);
          $5_1 = global$13;
          $4_1 = $3(16);
          HEAP32[$5_1 + 44 >> 2] = $4_1;
          while (1) {
            if (($16_1 | 0) < 16) {
              HEAP32[global$13 >> 2] = $4_1;
              HEAP32[global$13 + 16 >> 2] = $0_1;
              $7_1 = $0($0_1, $16_1);
              HEAP32[global$13 + 16 >> 2] = $1_1;
              $1($4_1, $16_1, ($0($1_1, $16_1) ^ $7_1) & 255);
              $16_1 = $16_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          while (1) {
            if (($13_1 | 0) < 16) {
              HEAP32[global$13 >> 2] = $4_1;
              $0_1 = $0($4_1, $13_1);
              HEAP32[global$13 >> 2] = $3_1;
              $19_1 = $0($3_1, $13_1) ^ $0_1 | $19_1;
              $13_1 = $13_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          if ($19_1 & 255) {
            break block;
          }
          HEAP32[global$13 >> 2] = $2_1;
          $1_1 = global$13;
          $0_1 = $3($2($2_1));
          HEAP32[$1_1 + 48 >> 2] = $0_1;
          $1_1 = global$13;
          $3_1 = $3(16);
          HEAP32[$1_1 + 52 >> 2] = $3_1;
          while (1) {
            if (($20_1 | 0) < 16) {
              HEAP32[global$13 >> 2] = $3_1;
              HEAP32[global$13 + 16 >> 2] = $11_1;
              $1($3_1, $20_1, $0($11_1, $20_1));
              $20_1 = $20_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          HEAP32[global$13 >> 2] = $3_1;
          $41($3_1);
          $1_1 = global$13;
          $4_1 = $3(16);
          HEAP32[$1_1 + 56 >> 2] = $4_1;
          while (1) {
            HEAP32[global$13 >> 2] = $2_1;
            if (($2($2_1) | 0) > ($17_1 | 0)) {
              HEAP32[global$13 >> 2] = $18_1;
              HEAP32[global$13 + 16 >> 2] = $3_1;
              HEAP32[global$13 + 20 >> 2] = $4_1;
              $26($18_1, $3_1, $4_1);
              HEAP32[global$13 >> 2] = $2_1;
              if (($2($2_1) - $17_1 | 0) >= 16) {
                $7_1 = 16;
              } else {
                HEAP32[global$13 >> 2] = $2_1;
                $7_1 = $2($2_1) - $17_1 | 0;
              }
              $1_1 = 0;
              while (1) {
                if (($1_1 | 0) < ($7_1 | 0)) {
                  HEAP32[global$13 >> 2] = $0_1;
                  HEAP32[global$13 + 16 >> 2] = $2_1;
                  $13_1 = $1_1 + $17_1 | 0;
                  $19_1 = $0($2_1, $13_1);
                  HEAP32[global$13 + 16 >> 2] = $4_1;
                  $1($0_1, $13_1, ($0($4_1, $1_1) ^ $19_1) & 255);
                  $1_1 = $1_1 + 1 | 0;
                  continue;
                }
                break;
              }
              ;
              $17_1 = $17_1 + 16 | 0;
              HEAP32[global$13 >> 2] = $3_1;
              $41($3_1);
              continue;
            }
            break;
          }
          ;
          break block1;
        }
        $0_1 = 0;
      }
      global$13 = global$13 + 60 | 0;
      return $0_1;
    }
    function $17($0_1, $1_1, $2_1) {
      var $3_1 = 0;
      if (!$1_1) {
        return;
      }
      $1_1 = $1_1 - 20 | 0;
      if (($12($1_1) | 0) == (global$8 | 0)) {
        $0_1 = $0_1 - 20 | 0;
        $3_1 = $12($0_1);
        if (($3_1 | 0) == (!global$8 | 0)) {
          $23($2_1 ? $0_1 : $1_1);
        } else {
          if ((global$3 | 0) == 1 & ($3_1 | 0) == 3) {
            $23($1_1);
          }
        }
      }
    }
    function $18($0_1) {
      var $1_1 = 0, $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $9_1 = 0, $10_1 = 0, $11_1 = 0, $12_1 = 0, $13_1 = 0, $14_1 = 0, $15_1 = 0;
      global$13 = global$13 - 20 | 0;
      $4();
      wasm2js_memory_fill(global$13, 0, 20);
      $2_1 = global$13;
      $1_1 = $19(8);
      HEAP32[$2_1 >> 2] = $1_1;
      HEAP32[global$13 + 4 >> 2] = $1_1;
      $6($1_1, 0, 1779033703);
      HEAP32[global$13 + 4 >> 2] = $1_1;
      $6($1_1, 1, -1150833019);
      HEAP32[global$13 + 4 >> 2] = $1_1;
      $6($1_1, 2, 1013904242);
      HEAP32[global$13 + 4 >> 2] = $1_1;
      $6($1_1, 3, -1521486534);
      HEAP32[global$13 + 4 >> 2] = $1_1;
      $6($1_1, 4, 1359893119);
      HEAP32[global$13 + 4 >> 2] = $1_1;
      $6($1_1, 5, -1694144372);
      HEAP32[global$13 + 4 >> 2] = $1_1;
      $6($1_1, 6, 528734635);
      HEAP32[global$13 + 4 >> 2] = $1_1;
      $6($1_1, 7, 1541459225);
      HEAP32[global$13 + 4 >> 2] = $0_1;
      $2_1 = $2($0_1);
      $3_1 = $2_1;
      $2_1 = $2_1 >> 31 << 3 | $2_1 >>> 29;
      $4_1 = $3_1 << 3;
      HEAP32[global$13 + 4 >> 2] = $0_1;
      if ((($2($0_1) | 0) % 64 | 0) < 56) {
        HEAP32[global$13 + 4 >> 2] = $0_1;
        $7_1 = 64 - (($2($0_1) | 0) % 64 | 0) | 0;
      } else {
        HEAP32[global$13 + 4 >> 2] = $0_1;
        $7_1 = 128 - (($2($0_1) | 0) % 64 | 0) | 0;
      }
      HEAP32[global$13 + 4 >> 2] = $0_1;
      $3_1 = global$13;
      $7_1 = $3($2($0_1) + $7_1 | 0);
      HEAP32[$3_1 + 8 >> 2] = $7_1;
      while (1) {
        HEAP32[global$13 + 4 >> 2] = $0_1;
        if (($2($0_1) | 0) > ($6_1 | 0)) {
          HEAP32[global$13 + 4 >> 2] = $7_1;
          HEAP32[global$13 + 12 >> 2] = $0_1;
          $1($7_1, $6_1, $0($0_1, $6_1));
          $6_1 = $6_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      HEAP32[global$13 + 4 >> 2] = $7_1;
      HEAP32[global$13 + 12 >> 2] = $0_1;
      $1($7_1, $2($0_1), 128);
      while (1) {
        if (($8_1 | 0) < 8) {
          HEAP32[global$13 + 4 >> 2] = $7_1;
          HEAP32[global$13 + 12 >> 2] = $7_1;
          $0_1 = ($2($7_1) - 1 | 0) - $8_1 | 0;
          $3_1 = $8_1 << 3;
          $6_1 = $3_1 & 31;
          if (($3_1 & 63) >>> 0 >= 32) {
            $3_1 = $2_1 >>> $6_1 | 0;
          } else {
            $3_1 = ((1 << $6_1) - 1 & $2_1) << 32 - $6_1 | $4_1 >>> $6_1;
          }
          $1($7_1, $0_1, $3_1 & 255);
          $8_1 = $8_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      while (1) {
        HEAP32[global$13 + 4 >> 2] = $7_1;
        if (($2($7_1) | 0) > ($14_1 | 0)) {
          HEAP32[global$13 + 4 >> 2] = $1_1;
          HEAP32[global$13 + 12 >> 2] = $7_1;
          $2_1 = $7_1;
          $0_1 = $14_1;
          $3_1 = 0;
          $12_1 = 0;
          global$13 = global$13 - 12 | 0;
          $4();
          $4_1 = global$13;
          HEAP32[$4_1 >> 2] = 0;
          HEAP32[$4_1 + 4 >> 2] = 0;
          HEAP32[global$13 + 8 >> 2] = 0;
          $4_1 = global$13;
          $5_1 = $19(64);
          HEAP32[$4_1 >> 2] = $5_1;
          while (1) {
            if (($3_1 | 0) < 16) {
              HEAP32[global$13 + 4 >> 2] = $5_1;
              HEAP32[global$13 + 8 >> 2] = $2_1;
              $8_1 = ($3_1 << 2) + $0_1 | 0;
              $4_1 = $0($2_1, $8_1) << 24;
              HEAP32[global$13 + 8 >> 2] = $2_1;
              $4_1 = $0($2_1, $8_1 + 1 | 0) << 16 | $4_1;
              HEAP32[global$13 + 8 >> 2] = $2_1;
              $4_1 = $0($2_1, $8_1 + 2 | 0) << 8 | $4_1;
              HEAP32[global$13 + 8 >> 2] = $2_1;
              $6($5_1, $3_1, $0($2_1, $8_1 + 3 | 0) | $4_1);
              $3_1 = $3_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          $3_1 = 16;
          while (1) {
            if (($3_1 | 0) < 64) {
              HEAP32[global$13 + 4 >> 2] = $5_1;
              $4_1 = $3_1 - 15 | 0;
              $0_1 = $5($5_1, $4_1);
              HEAP32[global$13 + 4 >> 2] = $5_1;
              $2_1 = $5($5_1, $4_1);
              HEAP32[global$13 + 4 >> 2] = $5_1;
              $8_1 = ($0_1 << 25 | $0_1 >>> 7) ^ ($2_1 << 14 | $2_1 >>> 18) ^ $5($5_1, $4_1) >>> 3;
              HEAP32[global$13 + 4 >> 2] = $5_1;
              $4_1 = $3_1 - 2 | 0;
              $0_1 = $5($5_1, $4_1);
              HEAP32[global$13 + 4 >> 2] = $5_1;
              $2_1 = $5($5_1, $4_1);
              HEAP32[global$13 + 4 >> 2] = $5_1;
              $0_1 = ($0_1 << 15 | $0_1 >>> 17) ^ ($2_1 << 13 | $2_1 >>> 19) ^ $5($5_1, $4_1) >>> 10;
              HEAP32[global$13 + 4 >> 2] = $5_1;
              HEAP32[global$13 + 8 >> 2] = $5_1;
              $2_1 = $5($5_1, $3_1 - 16 | 0) + $8_1 | 0;
              HEAP32[global$13 + 8 >> 2] = $5_1;
              $6($5_1, $3_1, $0_1 + ($5($5_1, $3_1 - 7 | 0) + $2_1 | 0) | 0);
              $3_1 = $3_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          HEAP32[global$13 + 4 >> 2] = $1_1;
          $9_1 = $5($1_1, 0);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          $3_1 = $5($1_1, 1);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          $4_1 = $5($1_1, 2);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          $6_1 = $5($1_1, 3);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          $10_1 = $5($1_1, 4);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          $0_1 = $5($1_1, 5);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          $2_1 = $5($1_1, 6);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          $8_1 = $5($1_1, 7);
          while (1) {
            if (($12_1 | 0) < 64) {
              HEAP32[global$13 + 4 >> 2] = 3328;
              global$13 = global$13 - 4 | 0;
              $4();
              HEAP32[global$13 >> 2] = 0;
              HEAP32[global$13 >> 2] = 3328;
              if (HEAPU32[835] <= $12_1 >>> 0) {
                fimport$0(1440, 3856, 114, 42);
                wasm2js_trap();
              }
              HEAP32[global$13 >> 2] = 3328;
              $13_1 = HEAP32[HEAP32[833] + ($12_1 << 2) >> 2];
              global$13 = global$13 + 4 | 0;
              HEAP32[global$13 + 4 >> 2] = $5_1;
              $13_1 = $5($5_1, $12_1) + ($13_1 + (($8_1 + (($10_1 << 7 | $10_1 >>> 25) ^ (($10_1 << 26 | $10_1 >>> 6) ^ ($10_1 << 21 | $10_1 >>> 11))) | 0) + ($0_1 & $10_1 ^ $2_1 & ($10_1 ^ -1)) | 0) | 0) | 0;
              $15_1 = (($9_1 << 10 | $9_1 >>> 22) ^ (($9_1 << 30 | $9_1 >>> 2) ^ ($9_1 << 19 | $9_1 >>> 13))) + ($3_1 & $4_1 ^ ($3_1 & $9_1 ^ $4_1 & $9_1)) | 0;
              $8_1 = $2_1;
              $2_1 = $0_1;
              $0_1 = $10_1;
              $10_1 = $6_1 + $13_1 | 0;
              $6_1 = $4_1;
              $4_1 = $3_1;
              $3_1 = $9_1;
              $9_1 = $13_1 + $15_1 | 0;
              $12_1 = $12_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          HEAP32[global$13 + 4 >> 2] = $1_1;
          HEAP32[global$13 + 8 >> 2] = $1_1;
          $6($1_1, 0, $5($1_1, 0) + $9_1 | 0);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          HEAP32[global$13 + 8 >> 2] = $1_1;
          $6($1_1, 1, $5($1_1, 1) + $3_1 | 0);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          HEAP32[global$13 + 8 >> 2] = $1_1;
          $6($1_1, 2, $5($1_1, 2) + $4_1 | 0);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          HEAP32[global$13 + 8 >> 2] = $1_1;
          $6($1_1, 3, $5($1_1, 3) + $6_1 | 0);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          HEAP32[global$13 + 8 >> 2] = $1_1;
          $6($1_1, 4, $5($1_1, 4) + $10_1 | 0);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          HEAP32[global$13 + 8 >> 2] = $1_1;
          $6($1_1, 5, $5($1_1, 5) + $0_1 | 0);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          HEAP32[global$13 + 8 >> 2] = $1_1;
          $6($1_1, 6, $5($1_1, 6) + $2_1 | 0);
          HEAP32[global$13 + 4 >> 2] = $1_1;
          HEAP32[global$13 + 8 >> 2] = $1_1;
          $6($1_1, 7, $5($1_1, 7) + $8_1 | 0);
          global$13 = global$13 + 12 | 0;
          $14_1 = $14_1 - -64 | 0;
          continue;
        }
        break;
      }
      ;
      $2_1 = global$13;
      $0_1 = $3(32);
      HEAP32[$2_1 + 16 >> 2] = $0_1;
      while (1) {
        if (($11_1 | 0) < 8) {
          HEAP32[global$13 + 4 >> 2] = $0_1;
          HEAP32[global$13 + 12 >> 2] = $1_1;
          $6_1 = $11_1 << 2;
          $1($0_1, $6_1, $5($1_1, $11_1) >>> 24 | 0);
          HEAP32[global$13 + 4 >> 2] = $0_1;
          HEAP32[global$13 + 12 >> 2] = $1_1;
          $1($0_1, $6_1 + 1 | 0, $5($1_1, $11_1) >>> 16 & 255);
          HEAP32[global$13 + 4 >> 2] = $0_1;
          HEAP32[global$13 + 12 >> 2] = $1_1;
          $1($0_1, $6_1 + 2 | 0, $5($1_1, $11_1) >>> 8 & 255);
          HEAP32[global$13 + 4 >> 2] = $0_1;
          HEAP32[global$13 + 12 >> 2] = $1_1;
          $1($0_1, $6_1 + 3 | 0, $5($1_1, $11_1) & 255);
          $11_1 = $11_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      global$13 = global$13 + 20 | 0;
      return $0_1;
    }
    function $19($0_1) {
      var $1_1 = 0;
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      if ($0_1 >>> 0 > 268435455) {
        fimport$0(1136, 4064, 51, 60);
        wasm2js_trap();
      }
      $1_1 = global$13;
      $0_1 = $11($0_1 << 2, 10);
      HEAP32[$1_1 >> 2] = $0_1;
      global$13 = global$13 + 4 | 0;
      return $0_1;
    }
    function $20($0_1, $1_1) {
      var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
      $2_1 = HEAP32[$1_1 >> 2] & -4;
      if ($2_1 >>> 0 < 256) {
        $3_1 = $2_1 >>> 4 | 0;
      } else {
        $2_1 = $2_1 >>> 0 >= 1073741820 ? 1073741820 : $2_1;
        $3_1 = 31 - Math_clz32($2_1) | 0;
        $5_1 = $3_1 - 7 | 0;
        $3_1 = $2_1 >>> $3_1 - 4 ^ 16;
      }
      $4_1 = HEAP32[$1_1 + 8 >> 2];
      $2_1 = HEAP32[$1_1 + 4 >> 2];
      if ($2_1) {
        HEAP32[$2_1 + 8 >> 2] = $4_1;
      }
      if ($4_1) {
        HEAP32[$4_1 + 4 >> 2] = $2_1;
      }
      $2_1 = $1_1;
      $1_1 = ($3_1 + ($5_1 << 4) << 2) + $0_1 | 0;
      if (($2_1 | 0) == HEAP32[$1_1 + 96 >> 2]) {
        HEAP32[$1_1 + 96 >> 2] = $4_1;
        if (!$4_1) {
          $1_1 = ($5_1 << 2) + $0_1 | 0;
          $2_1 = HEAP32[$1_1 + 4 >> 2] & __wasm_rotl_i32($3_1);
          HEAP32[$1_1 + 4 >> 2] = $2_1;
          if (!$2_1) {
            wasm2js_i32$0 = $0_1, wasm2js_i32$1 = HEAP32[$0_1 >> 2] & __wasm_rotl_i32($5_1), HEAP32[wasm2js_i32$0 >> 2] = wasm2js_i32$1;
          }
        }
      }
    }
    function $21($0_1, $1_1) {
      var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0;
      $3_1 = HEAP32[$1_1 >> 2];
      $4_1 = ($1_1 + 4 | 0) + (HEAP32[$1_1 >> 2] & -4) | 0;
      $2_1 = HEAP32[$4_1 >> 2];
      if ($2_1 & 1) {
        $20($0_1, $4_1);
        $3_1 = ($3_1 + 4 | 0) + ($2_1 & -4) | 0;
        HEAP32[$1_1 >> 2] = $3_1;
        $4_1 = ($1_1 + 4 | 0) + (HEAP32[$1_1 >> 2] & -4) | 0;
        $2_1 = HEAP32[$4_1 >> 2];
      }
      if ($3_1 & 2) {
        $1_1 = HEAP32[$1_1 - 4 >> 2];
        $6_1 = HEAP32[$1_1 >> 2];
        $20($0_1, $1_1);
        $3_1 = ($6_1 + 4 | 0) + ($3_1 & -4) | 0;
        HEAP32[$1_1 >> 2] = $3_1;
      }
      HEAP32[$4_1 >> 2] = $2_1 | 2;
      HEAP32[$4_1 - 4 >> 2] = $1_1;
      $2_1 = $3_1 & -4;
      if ($2_1 >>> 0 < 256) {
        $2_1 = $2_1 >>> 4 | 0;
      } else {
        $2_1 = $2_1 >>> 0 >= 1073741820 ? 1073741820 : $2_1;
        $3_1 = 31 - Math_clz32($2_1) | 0;
        $5_1 = $3_1 - 7 | 0;
        $2_1 = $2_1 >>> $3_1 - 4 ^ 16;
      }
      $3_1 = HEAP32[(($2_1 + ($5_1 << 4) << 2) + $0_1 | 0) + 96 >> 2];
      HEAP32[$1_1 + 4 >> 2] = 0;
      HEAP32[$1_1 + 8 >> 2] = $3_1;
      if ($3_1) {
        HEAP32[$3_1 + 4 >> 2] = $1_1;
      }
      HEAP32[(($2_1 + ($5_1 << 4) << 2) + $0_1 | 0) + 96 >> 2] = $1_1;
      HEAP32[$0_1 >> 2] = HEAP32[$0_1 >> 2] | 1 << $5_1;
      $0_1 = ($5_1 << 2) + $0_1 | 0;
      HEAP32[$0_1 + 4 >> 2] = HEAP32[$0_1 + 4 >> 2] | 1 << $2_1;
    }
    function $22($0_1) {
      HEAP32[$0_1 + 4 >> 2] = $0_1;
      HEAP32[$0_1 + 8 >> 2] = $0_1;
      return $0_1;
    }
    function $23($0_1) {
      var $1_1 = 0, $2_1 = 0;
      if ((global$6 | 0) == ($0_1 | 0)) {
        global$6 = HEAP32[$0_1 + 8 >> 2];
      }
      $2_1 = $10($0_1);
      if ($2_1) {
        $1_1 = HEAP32[$0_1 + 8 >> 2];
        HEAP32[$2_1 + 8 >> 2] = $1_1;
        $34($1_1, $2_1);
      }
      $2_1 = global$7;
      $1_1 = HEAP32[$0_1 + 12 >> 2];
      if ($1_1 >>> 0 <= 2) {
        $1_1 = 1;
      } else {
        if (HEAPU32[1056] < $1_1 >>> 0) {
          fimport$0(1440, 1504, 21, 28);
          wasm2js_trap();
        }
        $1_1 = HEAP32[($1_1 << 2) + 4228 >> 2] & 32;
      }
      $36($0_1, $2_1, $1_1 ? !global$8 : 2);
    }
    function $24($0_1) {
      var $1_1 = 0, $2_1 = 0, $3_1 = 0;
      block8: {
        block3: {
          switch (HEAP32[$0_1 - 8 >> 2]) {
            case 0:
              return;
            case 1:
              return;
            case 2:
              return;
            case 5:
              global$13 = global$13 - 4 | 0;
              $4();
              HEAP32[global$13 >> 2] = 0;
              HEAP32[global$13 >> 2] = $0_1;
              $1_1 = HEAP32[$0_1 + 4 >> 2];
              HEAP32[global$13 >> 2] = $0_1;
              $3_1 = (HEAP32[$0_1 + 12 >> 2] << 2) + $1_1 | 0;
              while (1) {
                if ($1_1 >>> 0 < $3_1 >>> 0) {
                  $2_1 = HEAP32[$1_1 >> 2];
                  if ($2_1) {
                    $8($2_1);
                  }
                  $1_1 = $1_1 + 4 | 0;
                  continue;
                }
                break;
              }
              ;
              break block8;
            case 10:
              return;
            default:
              wasm2js_trap();
            case 6:
            case 7:
            case 8:
              global$13 = global$13 - 4 | 0;
              $4();
              HEAP32[global$13 >> 2] = 0;
              break block8;
            case 3:
            case 4:
            case 9:
              break block3;
          }
          ;
        }
        $8(HEAP32[$0_1 >> 2]);
        return;
      }
      HEAP32[global$13 >> 2] = $0_1;
      $8(HEAP32[$0_1 >> 2]);
      global$13 = global$13 + 4 | 0;
    }
    function $25($0_1, $1_1, $2_1) {
      var $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0;
      global$13 = global$13 - 24 | 0;
      $4();
      wasm2js_memory_fill(global$13, 0, 24);
      HEAP32[global$13 >> 2] = $1_1;
      HEAP32[global$13 + 4 >> 2] = $0_1;
      $3_1 = global$13;
      $6_1 = $42($1_1, $0_1);
      HEAP32[$3_1 + 8 >> 2] = $6_1;
      $0_1 = global$13;
      $4_1 = $3(32);
      HEAP32[$0_1 + 12 >> 2] = $4_1;
      $1_1 = global$13;
      $0_1 = $3(0);
      HEAP32[$1_1 + 16 >> 2] = $0_1;
      $7_1 = 1;
      while (1) {
        if (($5_1 | 0) < 32) {
          HEAP32[global$13 >> 2] = $0_1;
          $1_1 = global$13;
          $3_1 = $2($0_1);
          HEAP32[global$13 >> 2] = $2_1;
          $3_1 = $3(($2($2_1) + $3_1 | 0) + 1 | 0);
          HEAP32[$1_1 + 20 >> 2] = $3_1;
          $1_1 = 0;
          while (1) {
            HEAP32[global$13 >> 2] = $0_1;
            if (($2($0_1) | 0) > ($1_1 | 0)) {
              HEAP32[global$13 >> 2] = $3_1;
              HEAP32[global$13 + 4 >> 2] = $0_1;
              $1($3_1, $1_1, $0($0_1, $1_1));
              $1_1 = $1_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          $1_1 = 0;
          while (1) {
            HEAP32[global$13 >> 2] = $2_1;
            if (($2($2_1) | 0) > ($1_1 | 0)) {
              HEAP32[global$13 >> 2] = $3_1;
              HEAP32[global$13 + 4 >> 2] = $0_1;
              $8_1 = $2($0_1);
              HEAP32[global$13 + 4 >> 2] = $2_1;
              $1($3_1, $1_1 + $8_1 | 0, $0($2_1, $1_1));
              $1_1 = $1_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          HEAP32[global$13 >> 2] = $3_1;
          HEAP32[global$13 + 4 >> 2] = $3_1;
          $1($3_1, $2($3_1) - 1 | 0, $7_1 & 255);
          HEAP32[global$13 >> 2] = $6_1;
          HEAP32[global$13 + 4 >> 2] = $3_1;
          $1_1 = global$13;
          $0_1 = $42($6_1, $3_1);
          HEAP32[$1_1 + 16 >> 2] = $0_1;
          HEAP32[global$13 >> 2] = $0_1;
          $3_1 = ~~Math_min(+($2($0_1) | 0), +(32 - $5_1 | 0));
          $1_1 = 0;
          while (1) {
            if (($1_1 | 0) < ($3_1 | 0)) {
              HEAP32[global$13 >> 2] = $4_1;
              HEAP32[global$13 + 4 >> 2] = $0_1;
              $1($4_1, $1_1 + $5_1 | 0, $0($0_1, $1_1));
              $1_1 = $1_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          $5_1 = $3_1 + $5_1 | 0;
          $7_1 = $7_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      global$13 = global$13 + 24 | 0;
      return $4_1;
    }
    function $26($0_1, $1_1, $2_1) {
      var $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $9_1 = 0, $10_1 = 0, $11_1 = 0, $12_1 = 0, $13_1 = 0, $14_1 = 0;
      global$13 = global$13 - 16 | 0;
      $4();
      $3_1 = global$13;
      HEAP32[$3_1 >> 2] = 0;
      HEAP32[$3_1 + 4 >> 2] = 0;
      $3_1 = global$13;
      HEAP32[$3_1 + 8 >> 2] = 0;
      HEAP32[$3_1 + 12 >> 2] = 0;
      $4_1 = global$13;
      $3_1 = $3(16);
      HEAP32[$4_1 >> 2] = $3_1;
      while (1) {
        if (($6_1 | 0) < 16) {
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $1_1;
          $1($3_1, $6_1, $0($1_1, $6_1));
          $6_1 = $6_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      $1_1 = 0;
      while (1) {
        if (($1_1 | 0) < 4) {
          HEAP32[global$13 + 4 >> 2] = $0_1;
          $6_1 = $5($0_1, $1_1);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $4_1 = $1_1 << 2;
          $1($3_1, $4_1, $0($3_1, $4_1) ^ $6_1 >>> 24);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $5_1 = $4_1 + 1 | 0;
          $1($3_1, $5_1, $0($3_1, $5_1) ^ $6_1 >>> 16);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $5_1 = $4_1 + 2 | 0;
          $1($3_1, $5_1, $0($3_1, $5_1) ^ $6_1 >>> 8);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $4_1 = $4_1 + 3 | 0;
          $1($3_1, $4_1, $0($3_1, $4_1) ^ $6_1);
          $1_1 = $1_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      $6_1 = 1;
      while (1) {
        if (($6_1 | 0) <= 14) {
          $1_1 = 0;
          while (1) {
            if (($1_1 | 0) < 16) {
              HEAP32[global$13 + 4 >> 2] = $3_1;
              HEAP32[global$13 + 8 >> 2] = 3664;
              HEAP32[global$13 + 12 >> 2] = $3_1;
              $1($3_1, $1_1, $9(3664, $0($3_1, $1_1)));
              $1_1 = $1_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          HEAP32[global$13 + 4 >> 2] = $3_1;
          $1_1 = $0($3_1, 1);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $1($3_1, 1, $0($3_1, 5));
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $1($3_1, 5, $0($3_1, 9));
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $1($3_1, 9, $0($3_1, 13));
          HEAP32[global$13 + 4 >> 2] = $3_1;
          $1($3_1, 13, $1_1);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          $1_1 = $0($3_1, 2);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          $4_1 = $0($3_1, 6);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $1($3_1, 2, $0($3_1, 10));
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $1($3_1, 6, $0($3_1, 14));
          HEAP32[global$13 + 4 >> 2] = $3_1;
          $1($3_1, 10, $1_1);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          $1($3_1, 14, $4_1);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          $1_1 = $0($3_1, 15);
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $1($3_1, 15, $0($3_1, 11));
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $1($3_1, 11, $0($3_1, 7));
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $1($3_1, 7, $0($3_1, 3));
          HEAP32[global$13 + 4 >> 2] = $3_1;
          $1($3_1, 3, $1_1);
          if (($6_1 | 0) < 14) {
            $1_1 = 0;
            while (1) {
              if (($1_1 | 0) < 4) {
                HEAP32[global$13 + 4 >> 2] = $3_1;
                $8_1 = $1_1 << 2;
                $12_1 = $0($3_1, $8_1);
                HEAP32[global$13 + 4 >> 2] = $3_1;
                $4_1 = $8_1 + 1 | 0;
                $13_1 = $0($3_1, $4_1);
                HEAP32[global$13 + 4 >> 2] = $3_1;
                $5_1 = $8_1 + 2 | 0;
                $9_1 = $0($3_1, $5_1);
                HEAP32[global$13 + 4 >> 2] = $3_1;
                $7_1 = $8_1 + 3 | 0;
                $10_1 = $0($3_1, $7_1);
                $14_1 = $12_1 ^ $13_1;
                $11_1 = $10_1 ^ ($9_1 ^ $14_1);
                HEAP32[global$13 + 4 >> 2] = $3_1;
                $1($3_1, $8_1, ((Math_imul(($14_1 & 255) >>> 7 | 0, 27) ^ $14_1 << 1) & 255 ^ ($11_1 ^ $12_1)) & 255);
                HEAP32[global$13 + 4 >> 2] = $3_1;
                $8_1 = $4_1;
                $4_1 = $9_1 ^ $13_1;
                $1($3_1, $8_1, ((Math_imul(($4_1 & 255) >>> 7 | 0, 27) ^ $4_1 << 1) & 255 ^ ($11_1 ^ $13_1)) & 255);
                HEAP32[global$13 + 4 >> 2] = $3_1;
                $4_1 = $9_1 ^ $10_1;
                $1($3_1, $5_1, ((Math_imul(($4_1 & 255) >>> 7 | 0, 27) ^ $4_1 << 1) & 255 ^ ($9_1 ^ $11_1)) & 255);
                HEAP32[global$13 + 4 >> 2] = $3_1;
                $4_1 = $12_1 ^ $10_1;
                $1($3_1, $7_1, ((Math_imul(($4_1 & 255) >>> 7 | 0, 27) ^ $4_1 << 1) & 255 ^ ($11_1 ^ $10_1)) & 255);
                $1_1 = $1_1 + 1 | 0;
                continue;
              }
              break;
            }
            ;
          }
          $1_1 = 0;
          while (1) {
            if (($1_1 | 0) < 4) {
              HEAP32[global$13 + 4 >> 2] = $0_1;
              $4_1 = $5($0_1, $1_1 + ($6_1 << 2) | 0);
              HEAP32[global$13 + 4 >> 2] = $3_1;
              HEAP32[global$13 + 8 >> 2] = $3_1;
              $5_1 = $1_1 << 2;
              $1($3_1, $5_1, $0($3_1, $5_1) ^ $4_1 >>> 24);
              HEAP32[global$13 + 4 >> 2] = $3_1;
              HEAP32[global$13 + 8 >> 2] = $3_1;
              $7_1 = $5_1 + 1 | 0;
              $1($3_1, $7_1, $0($3_1, $7_1) ^ $4_1 >>> 16);
              HEAP32[global$13 + 4 >> 2] = $3_1;
              HEAP32[global$13 + 8 >> 2] = $3_1;
              $7_1 = $5_1 + 2 | 0;
              $1($3_1, $7_1, $0($3_1, $7_1) ^ $4_1 >>> 8);
              HEAP32[global$13 + 4 >> 2] = $3_1;
              HEAP32[global$13 + 8 >> 2] = $3_1;
              $5_1 = $5_1 + 3 | 0;
              $1($3_1, $5_1, $0($3_1, $5_1) ^ $4_1);
              $1_1 = $1_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          $6_1 = $6_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      $0_1 = 0;
      while (1) {
        if (($0_1 | 0) < 16) {
          HEAP32[global$13 + 4 >> 2] = $2_1;
          HEAP32[global$13 + 8 >> 2] = $3_1;
          $1($2_1, $0_1, $0($3_1, $0_1));
          $0_1 = $0_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      global$13 = global$13 + 16 | 0;
    }
    function $27($0_1) {
      return $45($0_1, 2, 9);
    }
    function $28($0_1) {
      return HEAP32[($0_1 - 20 | 0) + 16 >> 2] >>> 2 | 0;
    }
    function $29($0_1, $1_1) {
      var $2_1 = 0, $3_1 = 0;
      if ($1_1 >>> 0 < 256) {
        $1_1 = $1_1 >>> 4 | 0;
      } else {
        $1_1 = $30($1_1);
        $3_1 = 31 - Math_clz32($1_1) | 0;
        $2_1 = $3_1 - 7 | 0;
        $1_1 = $1_1 >>> $3_1 - 4 ^ 16;
      }
      $1_1 = HEAP32[(($2_1 << 2) + $0_1 | 0) + 4 >> 2] & -1 << $1_1;
      if ($1_1) {
        $0_1 = HEAP32[((__wasm_ctz_i32($1_1) + ($2_1 << 4) << 2) + $0_1 | 0) + 96 >> 2];
      } else {
        $1_1 = HEAP32[$0_1 >> 2] & -1 << $2_1 + 1;
        if ($1_1) {
          $2_1 = $0_1;
          $0_1 = __wasm_ctz_i32($1_1);
          $0_1 = HEAP32[($2_1 + (__wasm_ctz_i32(HEAP32[($2_1 + ($0_1 << 2) | 0) + 4 >> 2]) + ($0_1 << 4) << 2) | 0) + 96 >> 2];
        } else {
          $0_1 = 0;
        }
      }
      return $0_1;
    }
    function $30($0_1) {
      return $0_1 >>> 0 < 536870910 ? ((1 << 27 - Math_clz32($0_1)) + $0_1 | 0) - 1 | 0 : $0_1;
    }
    function $31() {
      var $0_1 = 0, $1_1 = 0, $2_1 = 0;
      $0_1 = __wasm_memory_size();
      if (($0_1 | 0) <= 0) {
        $0_1 = (__wasm_memory_grow(1 - $0_1 | 0) | 0) < 0;
      } else {
        $0_1 = 0;
      }
      if ($0_1) {
        wasm2js_trap();
      }
      HEAP32[9260] = 0;
      HEAP32[9652] = 0;
      while (1) {
        if ($1_1 >>> 0 < 23) {
          HEAP32[(($1_1 << 2) + 37040 | 0) + 4 >> 2] = 0;
          $0_1 = 0;
          while (1) {
            if ($0_1 >>> 0 < 16) {
              HEAP32[(($0_1 + ($1_1 << 4) << 2) + 37040 | 0) + 96 >> 2] = 0;
              $0_1 = $0_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          $1_1 = $1_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      $0_1 = __wasm_memory_size();
      $2_1 = 16;
      $1_1 = $0_1;
      $32(37040, 38612, $1_1 << $2_1);
      global$10 = 37040;
    }
    function $32($0_1, $1_1, $2_1) {
      var $3_1 = 0, $4_1 = 0, $5_1 = 0;
      $1_1 = ($1_1 + 19 & -16) - 4 | 0;
      $4_1 = $2_1 & -16;
      $2_1 = HEAP32[$0_1 + 1568 >> 2];
      if ($2_1) {
        $3_1 = $1_1 - 16 | 0;
        if (($2_1 | 0) == ($3_1 | 0)) {
          $5_1 = HEAP32[$2_1 >> 2];
          $1_1 = $3_1;
        }
      }
      $2_1 = $4_1 - $1_1 | 0;
      if ($2_1 >>> 0 < 20) {
        return;
      }
      $2_1 = $2_1 - 8 | 0;
      HEAP32[$1_1 >> 2] = $5_1 & 2 | ($2_1 | 1);
      HEAP32[$1_1 + 4 >> 2] = 0;
      HEAP32[$1_1 + 8 >> 2] = 0;
      $2_1 = $2_1 + ($1_1 + 4 | 0) | 0;
      HEAP32[$2_1 >> 2] = 2;
      HEAP32[$0_1 + 1568 >> 2] = $2_1;
      $21($0_1, $1_1);
    }
    function $33() {
      var $0_1 = 0, $1_1 = 0;
      $0_1 = global$0;
      if ($0_1) {
        $8($0_1);
      }
      $0_1 = global$11;
      if ($0_1) {
        $8($0_1);
      }
      $8(2192);
      $8(2400);
      $8(2992);
      $8(3328);
      $8(3664);
      $8(3744);
      $8(3792);
      $8(1440);
      $8(1136);
      $8(1248);
      $1_1 = global$5;
      $0_1 = $10($1_1);
      while (1) {
        if (($0_1 | 0) != ($1_1 | 0)) {
          $12($0_1);
          $24($0_1 + 20 | 0);
          $0_1 = $10($0_1);
          continue;
        }
        break;
      }
      ;
    }
    function $34($0_1, $1_1) {
      HEAP32[$0_1 + 4 >> 2] = HEAP32[$0_1 + 4 >> 2] & 3 | $1_1;
    }
    function $35($0_1, $1_1) {
      HEAP32[$0_1 + 4 >> 2] = $1_1 | HEAP32[$0_1 + 4 >> 2] & -4;
    }
    function $36($0_1, $1_1, $2_1) {
      var $3_1 = 0;
      $3_1 = HEAP32[$1_1 + 8 >> 2];
      HEAP32[$0_1 + 4 >> 2] = $1_1 | $2_1;
      HEAP32[$0_1 + 8 >> 2] = $3_1;
      $34($3_1, $0_1);
      HEAP32[$1_1 + 8 >> 2] = $0_1;
    }
    function $37($0_1) {
      return (HEAP32[$0_1 >> 2] & -4) + 4 | 0;
    }
    function $38($0_1, $1_1) {
      HEAP32[$0_1 >> 2] = $1_1;
      $17($0_1, $1_1, 0);
    }
    function $39($0_1) {
      $0_1 = $0_1 << 13 ^ $0_1;
      $0_1 = $0_1 >>> 17 ^ $0_1;
      return $0_1 << 5 ^ $0_1;
    }
    function $40($0_1) {
      var $1_1 = 0, $2_1 = 0;
      global$13 = global$13 - 8 | 0;
      $4();
      $2_1 = global$13;
      HEAP32[$2_1 >> 2] = 0;
      HEAP32[$2_1 + 4 >> 2] = 0;
      HEAP32[global$13 >> 2] = $0_1;
      $1_1 = global$13;
      $0_1 = $18($0_1);
      HEAP32[$1_1 + 4 >> 2] = $0_1;
      HEAP32[global$13 >> 2] = $0_1;
      $2_1 = $0($0_1, 0);
      HEAP32[global$13 >> 2] = $0_1;
      $2_1 = $0($0_1, 1) << 8 | $2_1;
      HEAP32[global$13 >> 2] = $0_1;
      $2_1 = $0($0_1, 2) << 16 | $2_1;
      HEAP32[global$13 >> 2] = $0_1;
      $2_1 = $0($0_1, 3) << 24 | $2_1;
      HEAP32[global$13 >> 2] = $0_1;
      $1_1 = $0($0_1, 4);
      HEAP32[global$13 >> 2] = $0_1;
      $1_1 = $0($0_1, 5) << 8 | $1_1;
      HEAP32[global$13 >> 2] = $0_1;
      $1_1 = $0($0_1, 6) << 16 | $1_1;
      HEAP32[global$13 >> 2] = $0_1;
      $2_1 = ($0($0_1, 7) << 24 | $1_1) ^ $2_1;
      HEAP32[global$13 >> 2] = $0_1;
      $1_1 = $0($0_1, 8);
      HEAP32[global$13 >> 2] = $0_1;
      $1_1 = $0($0_1, 9) << 8 | $1_1;
      HEAP32[global$13 >> 2] = $0_1;
      $1_1 = $0($0_1, 10) << 16 | $1_1;
      HEAP32[global$13 >> 2] = $0_1;
      $2_1 = ($0($0_1, 11) << 24 | $1_1) ^ $2_1;
      HEAP32[global$13 >> 2] = $0_1;
      $1_1 = $0($0_1, 12);
      HEAP32[global$13 >> 2] = $0_1;
      $1_1 = $0($0_1, 13) << 8 | $1_1;
      HEAP32[global$13 >> 2] = $0_1;
      $1_1 = $0($0_1, 14) << 16 | $1_1;
      HEAP32[global$13 >> 2] = $0_1;
      $0_1 = ($0($0_1, 15) << 24 | $1_1) ^ $2_1;
      if (!$0_1) {
        $0_1 = -1640531527;
      }
      global$13 = global$13 + 8 | 0;
      return $0_1;
    }
    function $41($0_1) {
      var $1_1 = 0;
      global$13 = global$13 - 8 | 0;
      $4();
      $1_1 = global$13;
      HEAP32[$1_1 >> 2] = 0;
      HEAP32[$1_1 + 4 >> 2] = 0;
      $1_1 = 15;
      while (1) {
        if (($1_1 | 0) >= 12) {
          block: {
            HEAP32[global$13 >> 2] = $0_1;
            HEAP32[global$13 + 4 >> 2] = $0_1;
            $1($0_1, $1_1, $0($0_1, $1_1) + 1 & 255);
            HEAP32[global$13 >> 2] = $0_1;
            if ($0($0_1, $1_1)) {
              break block;
            }
            $1_1 = $1_1 - 1 | 0;
            continue;
          }
        }
        break;
      }
      ;
      global$13 = global$13 + 8 | 0;
    }
    function $42($0_1, $1_1) {
      var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0, $9_1 = 0;
      global$13 = global$13 - 36 | 0;
      $4();
      wasm2js_memory_fill(global$13, 0, 36);
      HEAP32[global$13 >> 2] = $0_1;
      HEAP32[global$13 + 4 >> 2] = $0_1;
      if (($2($0_1) | 0) > 64) {
        HEAP32[global$13 + 4 >> 2] = $0_1;
        $4_1 = global$13;
        $0_1 = $18($0_1);
        HEAP32[$4_1 >> 2] = $0_1;
      }
      $4_1 = global$13;
      $5_1 = $3(64);
      HEAP32[$4_1 + 8 >> 2] = $5_1;
      while (1) {
        HEAP32[global$13 + 4 >> 2] = $0_1;
        if (($2($0_1) | 0) > ($2_1 | 0)) {
          HEAP32[global$13 + 4 >> 2] = $5_1;
          HEAP32[global$13 + 12 >> 2] = $0_1;
          $1($5_1, $2_1, $0($0_1, $2_1));
          $2_1 = $2_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      $4_1 = global$13;
      $0_1 = $3(64);
      HEAP32[$4_1 + 16 >> 2] = $0_1;
      $4_1 = global$13;
      $2_1 = $3(64);
      HEAP32[$4_1 + 20 >> 2] = $2_1;
      while (1) {
        if (($3_1 | 0) < 64) {
          HEAP32[global$13 + 4 >> 2] = $0_1;
          HEAP32[global$13 + 12 >> 2] = $5_1;
          $1($0_1, $3_1, ($0($5_1, $3_1) ^ 92) & 255);
          HEAP32[global$13 + 4 >> 2] = $2_1;
          HEAP32[global$13 + 12 >> 2] = $5_1;
          $1($2_1, $3_1, ($0($5_1, $3_1) ^ 54) & 255);
          $3_1 = $3_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      HEAP32[global$13 + 4 >> 2] = $2_1;
      $3_1 = global$13;
      $5_1 = $2($2_1);
      HEAP32[global$13 + 4 >> 2] = $1_1;
      $4_1 = $3_1;
      $3_1 = $3($2($1_1) + $5_1 | 0);
      HEAP32[$4_1 + 24 >> 2] = $3_1;
      while (1) {
        HEAP32[global$13 + 4 >> 2] = $2_1;
        if (($2($2_1) | 0) > ($6_1 | 0)) {
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 12 >> 2] = $2_1;
          $1($3_1, $6_1, $0($2_1, $6_1));
          $6_1 = $6_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      while (1) {
        HEAP32[global$13 + 4 >> 2] = $1_1;
        if (($2($1_1) | 0) > ($7_1 | 0)) {
          HEAP32[global$13 + 4 >> 2] = $3_1;
          HEAP32[global$13 + 12 >> 2] = $2_1;
          $6_1 = $2($2_1) + $7_1 | 0;
          HEAP32[global$13 + 12 >> 2] = $1_1;
          $1($3_1, $6_1, $0($1_1, $7_1));
          $7_1 = $7_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      HEAP32[global$13 + 4 >> 2] = $3_1;
      $4_1 = global$13;
      $1_1 = $18($3_1);
      HEAP32[$4_1 + 28 >> 2] = $1_1;
      HEAP32[global$13 + 4 >> 2] = $0_1;
      $2_1 = global$13;
      $3_1 = $2($0_1);
      HEAP32[global$13 + 4 >> 2] = $1_1;
      $4_1 = $2_1;
      $2_1 = $3($2($1_1) + $3_1 | 0);
      HEAP32[$4_1 + 32 >> 2] = $2_1;
      while (1) {
        HEAP32[global$13 + 4 >> 2] = $0_1;
        if (($2($0_1) | 0) > ($8_1 | 0)) {
          HEAP32[global$13 + 4 >> 2] = $2_1;
          HEAP32[global$13 + 12 >> 2] = $0_1;
          $1($2_1, $8_1, $0($0_1, $8_1));
          $8_1 = $8_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      while (1) {
        HEAP32[global$13 + 4 >> 2] = $1_1;
        if (($2($1_1) | 0) > ($9_1 | 0)) {
          HEAP32[global$13 + 4 >> 2] = $2_1;
          HEAP32[global$13 + 12 >> 2] = $0_1;
          $3_1 = $2($0_1) + $9_1 | 0;
          HEAP32[global$13 + 12 >> 2] = $1_1;
          $1($2_1, $3_1, $0($1_1, $9_1));
          $9_1 = $9_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      HEAP32[global$13 + 4 >> 2] = $2_1;
      $0_1 = $18($2_1);
      global$13 = global$13 + 36 | 0;
      return $0_1;
    }
    function $43($0_1, $1_1, $2_1, $3_1) {
      var $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0;
      global$13 = global$13 - 8 | 0;
      $4();
      $4_1 = global$13;
      HEAP32[$4_1 >> 2] = 0;
      HEAP32[$4_1 + 4 >> 2] = 0;
      while (1) {
        if (($3_1 | 0) > ($5_1 | 0)) {
          $4_1 = $3_1 - $5_1 | 0;
          $6_1 = ($4_1 | 0) >= 16 ? 16 : $4_1;
          $4_1 = 0;
          while (1) {
            if (($4_1 | 0) < ($6_1 | 0)) {
              HEAP32[global$13 >> 2] = $0_1;
              HEAP32[global$13 + 4 >> 2] = $0_1;
              $7_1 = $0($0_1, $4_1);
              HEAP32[global$13 + 4 >> 2] = $2_1;
              $1($0_1, $4_1, $0($2_1, $4_1 + $5_1 | 0) ^ $7_1);
              $4_1 = $4_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          HEAP32[global$13 >> 2] = $0_1;
          HEAP32[global$13 + 4 >> 2] = $1_1;
          $44($0_1, $1_1);
          $5_1 = $5_1 + 16 | 0;
          continue;
        }
        break;
      }
      ;
      global$13 = global$13 + 8 | 0;
    }
    function $44($0_1, $1_1) {
      var $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0, $8_1 = 0;
      global$13 = global$13 - 16 | 0;
      $4();
      $4_1 = global$13;
      HEAP32[$4_1 >> 2] = 0;
      HEAP32[$4_1 + 4 >> 2] = 0;
      $4_1 = global$13;
      HEAP32[$4_1 + 8 >> 2] = 0;
      HEAP32[$4_1 + 12 >> 2] = 0;
      $4_1 = global$13;
      $5_1 = $3(16);
      HEAP32[$4_1 >> 2] = $5_1;
      $4_1 = global$13;
      $2_1 = $3(16);
      HEAP32[$4_1 + 4 >> 2] = $2_1;
      while (1) {
        if (($3_1 | 0) < 16) {
          HEAP32[global$13 + 8 >> 2] = $2_1;
          HEAP32[global$13 + 12 >> 2] = $0_1;
          $1($2_1, $3_1, $0($0_1, $3_1));
          $3_1 = $3_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      while (1) {
        if (($7_1 | 0) < 128) {
          HEAP32[global$13 + 8 >> 2] = $1_1;
          if ($0($1_1, $7_1 >>> 3 | 0) >>> (7 - ($7_1 & 7) & 7) & 1) {
            $3_1 = 0;
            while (1) {
              if (($3_1 | 0) < 16) {
                HEAP32[global$13 + 8 >> 2] = $5_1;
                HEAP32[global$13 + 12 >> 2] = $5_1;
                $4_1 = $0($5_1, $3_1);
                HEAP32[global$13 + 12 >> 2] = $2_1;
                $1($5_1, $3_1, $0($2_1, $3_1) ^ $4_1);
                $3_1 = $3_1 + 1 | 0;
                continue;
              }
              break;
            }
            ;
          }
          $3_1 = 0;
          $6_1 = 0;
          while (1) {
            if (($6_1 | 0) < 16) {
              HEAP32[global$13 + 8 >> 2] = $2_1;
              $4_1 = $0($2_1, $6_1) & 1;
              HEAP32[global$13 + 8 >> 2] = $2_1;
              HEAP32[global$13 + 12 >> 2] = $2_1;
              $1($2_1, $6_1, ($3_1 << 7 | $0($2_1, $6_1) >>> 1) & 255);
              $3_1 = $4_1;
              $6_1 = $6_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          if ($3_1) {
            HEAP32[global$13 + 8 >> 2] = $2_1;
            HEAP32[global$13 + 12 >> 2] = $2_1;
            $1($2_1, 0, $0($2_1, 0) ^ 225);
          }
          $7_1 = $7_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      while (1) {
        if (($8_1 | 0) < 16) {
          HEAP32[global$13 + 8 >> 2] = $0_1;
          HEAP32[global$13 + 12 >> 2] = $5_1;
          $1($0_1, $8_1, $0($5_1, $8_1));
          $8_1 = $8_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      global$13 = global$13 + 16 | 0;
    }
    function $45($0_1, $1_1, $2_1) {
      var $3_1 = 0, $4_1 = 0;
      global$13 = global$13 - 8 | 0;
      $4();
      $3_1 = global$13;
      HEAP32[$3_1 >> 2] = 0;
      HEAP32[$3_1 + 4 >> 2] = 0;
      $3_1 = global$13;
      $2_1 = $11(12, $2_1);
      HEAP32[$3_1 >> 2] = $2_1;
      HEAP32[global$13 + 4 >> 2] = $2_1;
      $4_1 = global$13;
      global$13 = global$13 - 16 | 0;
      $4();
      $3_1 = global$13;
      HEAP32[$3_1 >> 2] = 0;
      HEAP32[$3_1 + 4 >> 2] = 0;
      $3_1 = global$13;
      HEAP32[$3_1 + 8 >> 2] = 0;
      HEAP32[$3_1 + 12 >> 2] = 0;
      if (!$2_1) {
        $3_1 = global$13;
        $2_1 = $11(12, 3);
        HEAP32[$3_1 >> 2] = $2_1;
      }
      HEAP32[global$13 + 4 >> 2] = $2_1;
      $38($2_1, 0);
      HEAP32[global$13 + 4 >> 2] = $2_1;
      HEAP32[$2_1 + 4 >> 2] = 0;
      HEAP32[global$13 + 4 >> 2] = $2_1;
      HEAP32[$2_1 + 8 >> 2] = 0;
      if (1073741820 >>> $1_1 >>> 0 < $0_1 >>> 0) {
        fimport$0(1136, 1184, 19, 57);
        wasm2js_trap();
      }
      $3_1 = global$13;
      $0_1 = $0_1 << $1_1;
      $1_1 = $11($0_1, 1);
      HEAP32[$3_1 + 8 >> 2] = $1_1;
      HEAP32[global$13 + 4 >> 2] = $2_1;
      HEAP32[global$13 + 12 >> 2] = $1_1;
      $38($2_1, $1_1);
      HEAP32[global$13 + 4 >> 2] = $2_1;
      HEAP32[$2_1 + 4 >> 2] = $1_1;
      HEAP32[global$13 + 4 >> 2] = $2_1;
      HEAP32[$2_1 + 8 >> 2] = $0_1;
      global$13 = global$13 + 16 | 0;
      HEAP32[$4_1 >> 2] = $2_1;
      global$13 = global$13 + 8 | 0;
      return $2_1;
    }
    function $46() {
      global$2 = (__wasm_memory_size() << 16) - 37040 >>> 1 | 0;
      global$5 = $22(1360);
      global$7 = $22(1392);
      global$9 = $22(1536);
      global$11 = $3(0);
    }
    function $53($0_1, $1_1, $2_1, $3_1, $4_1, $5_1, $6_1, $7_1, $8_1) {
      $0_1 = $0_1 | 0;
      $1_1 = $1_1 | 0;
      $2_1 = $2_1 | 0;
      $3_1 = $3_1 | 0;
      $4_1 = $4_1 | 0;
      $5_1 = $5_1 | 0;
      $6_1 = $6_1 | 0;
      $7_1 = $7_1 | 0;
      $8_1 = $8_1 | 0;
      var $9_1 = 0, $10_1 = 0, $11_1 = 0, $12_1 = 0, $13_1 = 0, $14_1 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
      global$13 = global$13 - 108 | 0;
      $4();
      wasm2js_memory_fill(global$13, 0, 108);
      block: {
        if (!global$12 | ($1_1 | 0) != 4 | (($5_1 | 0) != 16 | ($7_1 | 0) != 16) | ($3_1 | 0) < 120) {
          break block;
        }
        $9_1 = global$13;
        $10_1 = $7($0_1, $1_1);
        HEAP32[$9_1 >> 2] = $10_1;
        $0_1 = global$13;
        $9_1 = $7($2_1, $3_1);
        HEAP32[$0_1 + 4 >> 2] = $9_1;
        $0_1 = global$13;
        $4_1 = $7($4_1, $5_1);
        HEAP32[$0_1 + 8 >> 2] = $4_1;
        $0_1 = global$13;
        $7_1 = $7($6_1, $7_1);
        HEAP32[$0_1 + 12 >> 2] = $7_1;
        $0_1 = global$11;
        HEAP32[global$13 + 16 >> 2] = $0_1;
        $1_1 = global$13;
        $5_1 = $3($2($0_1) + 29 | 0);
        HEAP32[$1_1 + 20 >> 2] = $5_1;
        $0_1 = 0;
        $2_1 = 0;
        while (1) {
          if (($2_1 | 0) < 21) {
            HEAP32[global$13 + 16 >> 2] = $5_1;
            $1_1 = $0_1;
            $0_1 = $0_1 + 1 | 0;
            $1($5_1, $1_1, $15(3792, $2_1) & 255);
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $2_1 = 0;
        while (1) {
          $1_1 = global$11;
          HEAP32[global$13 + 16 >> 2] = $1_1;
          if (($2($1_1) | 0) > ($2_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $5_1;
            $1_1 = $0_1;
            $0_1 = $0_1 + 1 | 0;
            $6_1 = global$11;
            HEAP32[global$13 + 24 >> 2] = $6_1;
            $1($5_1, $1_1, $0($6_1, $2_1));
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $2_1 = 0;
        while (1) {
          if (($2_1 | 0) < 4) {
            HEAP32[global$13 + 16 >> 2] = $5_1;
            $1_1 = $0_1;
            $0_1 = $0_1 + 1 | 0;
            HEAP32[global$13 + 24 >> 2] = $10_1;
            $1($5_1, $1_1, $0($10_1, $2_1));
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        HEAP32[global$13 + 16 >> 2] = $5_1;
        $1($5_1, $0_1, $3_1 >>> 24 | 0);
        HEAP32[global$13 + 16 >> 2] = $5_1;
        $0_1 = $0_1 + 1 | 0;
        $1_1 = $0_1 + 1 | 0;
        $1($5_1, $0_1, $3_1 >>> 16 & 255);
        HEAP32[global$13 + 16 >> 2] = $5_1;
        $1($5_1, $1_1, $3_1 >>> 8 & 255);
        HEAP32[global$13 + 16 >> 2] = $5_1;
        $1($5_1, $1_1 + 1 | 0, $3_1 & 255);
        $0_1 = global$13;
        $1_1 = $27($3_1);
        HEAP32[$0_1 + 28 >> 2] = $1_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < ($3_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $1_1;
            $13($1_1, $0_1, $0_1);
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        HEAP32[global$13 + 16 >> 2] = $5_1;
        $2_1 = $40($5_1);
        $5_1 = $3_1 - 1 | 0;
        while (1) {
          if (($5_1 | 0) > 0) {
            $2_1 = $39($2_1);
            $0_1 = ($2_1 >>> 0) % ($5_1 + 1 >>> 0) | 0;
            HEAP32[global$13 + 16 >> 2] = $1_1;
            $6_1 = $14($1_1, $5_1);
            HEAP32[global$13 + 16 >> 2] = $1_1;
            HEAP32[global$13 + 24 >> 2] = $1_1;
            $13($1_1, $5_1, $14($1_1, $0_1));
            HEAP32[global$13 + 16 >> 2] = $1_1;
            $13($1_1, $0_1, $6_1);
            $5_1 = $5_1 - 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$13;
        $2_1 = $3($3_1);
        HEAP32[$0_1 + 32 >> 2] = $2_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < ($3_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $2_1;
            HEAP32[global$13 + 24 >> 2] = $1_1;
            $5_1 = $14($1_1, $0_1);
            HEAP32[global$13 + 24 >> 2] = $9_1;
            $1($2_1, $5_1, $0($9_1, $0_1));
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        HEAP32[global$13 + 16 >> 2] = $2_1;
        if (($0($2_1, 0) | 0) != 86) {
          $0_1 = 1;
        } else {
          HEAP32[global$13 + 16 >> 2] = $2_1;
          $0_1 = ($0($2_1, 1) | 0) != 68;
        }
        if ($0_1) {
          $0_1 = 1;
        } else {
          HEAP32[global$13 + 16 >> 2] = $2_1;
          $0_1 = ($0($2_1, 2) | 0) != 49;
        }
        if ($0_1) {
          break block;
        }
        HEAP32[global$13 + 16 >> 2] = $2_1;
        if (($0($2_1, 3) | 0) != 1) {
          break block;
        }
        $0_1 = global$13;
        $10_1 = $3(16);
        HEAP32[$0_1 + 36 >> 2] = $10_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < 16) {
            HEAP32[global$13 + 16 >> 2] = $10_1;
            HEAP32[global$13 + 24 >> 2] = $2_1;
            $1($10_1, $0_1, $0($2_1, $0_1 + 4 | 0));
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$13;
        $9_1 = $3(8);
        HEAP32[$0_1 + 40 >> 2] = $9_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < 8) {
            HEAP32[global$13 + 16 >> 2] = $9_1;
            HEAP32[global$13 + 24 >> 2] = $2_1;
            $1($9_1, $0_1, $0($2_1, $0_1 + 20 | 0));
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$13;
        $11_1 = $3(12);
        HEAP32[$0_1 + 44 >> 2] = $11_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < 12) {
            HEAP32[global$13 + 16 >> 2] = $11_1;
            HEAP32[global$13 + 24 >> 2] = $2_1;
            $1($11_1, $0_1, $0($2_1, $0_1 + 28 | 0));
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$13;
        $5_1 = $3(32);
        HEAP32[$0_1 + 48 >> 2] = $5_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < 32) {
            HEAP32[global$13 + 16 >> 2] = $5_1;
            HEAP32[global$13 + 24 >> 2] = $2_1;
            $1($5_1, $0_1, $0($2_1, $0_1 + 40 | 0));
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$13;
        $6_1 = $3(16);
        HEAP32[$0_1 + 52 >> 2] = $6_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < 16) {
            HEAP32[global$13 + 16 >> 2] = $6_1;
            HEAP32[global$13 + 24 >> 2] = $2_1;
            $1($6_1, $0_1, $0($2_1, $0_1 + 72 | 0));
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$13;
        $12_1 = $3(12);
        HEAP32[$0_1 + 56 >> 2] = $12_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < 12) {
            HEAP32[global$13 + 16 >> 2] = $12_1;
            HEAP32[global$13 + 24 >> 2] = $2_1;
            $1($12_1, $0_1, $0($2_1, $0_1 + 88 | 0));
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$13;
        $13_1 = $3(16);
        HEAP32[$0_1 + 60 >> 2] = $13_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < 16) {
            HEAP32[global$13 + 16 >> 2] = $13_1;
            HEAP32[global$13 + 24 >> 2] = $2_1;
            $1($13_1, $0_1, $0($2_1, $0_1 + 100 | 0));
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        HEAP32[global$13 + 16 >> 2] = $2_1;
        $0_1 = $0($2_1, 116) << 24;
        HEAP32[global$13 + 16 >> 2] = $2_1;
        $0_1 = $0($2_1, 117) << 16 | $0_1;
        HEAP32[global$13 + 16 >> 2] = $2_1;
        $0_1 = $0($2_1, 118) << 8 | $0_1;
        HEAP32[global$13 + 16 >> 2] = $2_1;
        $0_1 = $0($2_1, 119) | $0_1;
        if (($3_1 | 0) < ($0_1 + 120 | 0) | ($0_1 | 0) < 0) {
          break block;
        }
        $1_1 = global$13;
        $14_1 = $3($0_1);
        HEAP32[$1_1 + 64 >> 2] = $14_1;
        $1_1 = 0;
        while (1) {
          if (($0_1 | 0) > ($1_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $14_1;
            HEAP32[global$13 + 24 >> 2] = $2_1;
            $1($14_1, $1_1, $0($2_1, $1_1 + 120 | 0));
            $1_1 = $1_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$13;
        $3_1 = $3(40);
        HEAP32[$0_1 + 68 >> 2] = $3_1;
        $0_1 = 0;
        $2_1 = 0;
        while (1) {
          if (($2_1 | 0) < 16) {
            HEAP32[global$13 + 16 >> 2] = $3_1;
            $1_1 = $0_1;
            $0_1 = $0_1 + 1 | 0;
            HEAP32[global$13 + 24 >> 2] = $4_1;
            $1($3_1, $1_1, $0($4_1, $2_1));
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $2_1 = 0;
        while (1) {
          if (($2_1 | 0) < 16) {
            HEAP32[global$13 + 16 >> 2] = $3_1;
            $1_1 = $0_1;
            $0_1 = $0_1 + 1 | 0;
            HEAP32[global$13 + 24 >> 2] = $10_1;
            $1($3_1, $1_1, $0($10_1, $2_1));
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $2_1 = 0;
        while (1) {
          if (($2_1 | 0) < 8) {
            HEAP32[global$13 + 16 >> 2] = $3_1;
            $1_1 = $0_1;
            $0_1 = $0_1 + 1 | 0;
            HEAP32[global$13 + 24 >> 2] = $9_1;
            $1($3_1, $1_1, $0($9_1, $2_1));
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$13;
        $1_1 = $3(14);
        HEAP32[$0_1 + 72 >> 2] = $1_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < 14) {
            HEAP32[global$13 + 16 >> 2] = $1_1;
            $1($1_1, $0_1, $15(4192, $0_1) & 255);
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$11;
        HEAP32[global$13 + 16 >> 2] = $0_1;
        HEAP32[global$13 + 24 >> 2] = $3_1;
        HEAP32[global$13 + 76 >> 2] = $1_1;
        $2_1 = global$13;
        $1_1 = $25($0_1, $3_1, $1_1);
        HEAP32[$2_1 + 80 >> 2] = $1_1;
        HEAP32[global$13 + 16 >> 2] = $1_1;
        HEAP32[global$13 + 24 >> 2] = $11_1;
        HEAP32[global$13 + 76 >> 2] = $5_1;
        HEAP32[global$13 + 84 >> 2] = $6_1;
        HEAP32[global$13 + 88 >> 2] = $7_1;
        $0_1 = global$13;
        $3_1 = $16($1_1, $11_1, $5_1, $6_1, $7_1);
        HEAP32[$0_1 + 92 >> 2] = $3_1;
        $0_1 = 0;
        while (1) {
          HEAP32[global$13 + 16 >> 2] = $1_1;
          if (($2($1_1) | 0) > ($0_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $1_1;
            $1($1_1, $0_1, 0);
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        if (!$3_1) {
          break block;
        }
        HEAP32[global$13 + 16 >> 2] = $3_1;
        HEAP32[global$13 + 24 >> 2] = $12_1;
        HEAP32[global$13 + 76 >> 2] = $14_1;
        HEAP32[global$13 + 84 >> 2] = $13_1;
        HEAP32[global$13 + 88 >> 2] = $7_1;
        $1_1 = global$13;
        $0_1 = $16($3_1, $12_1, $14_1, $13_1, $7_1);
        HEAP32[$1_1 + 96 >> 2] = $0_1;
        HEAP32[global$13 + 100 >> 2] = $3_1;
        $2_1 = 0;
        while (1) {
          HEAP32[global$13 + 16 >> 2] = $3_1;
          if (($2($3_1) | 0) > ($2_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $3_1;
            $1($3_1, $2_1, 0);
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        if (!$0_1) {
          break block;
        }
        HEAP32[global$13 + 104 >> 2] = $0_1;
        $1_1 = 0;
        while (1) {
          HEAP32[global$13 + 16 >> 2] = $0_1;
          if (($2($0_1) | 0) > ($1_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $0_1;
            wasm2js_i32$0 = $1_1 + $8_1 | 0, wasm2js_i32$1 = $0($0_1, $1_1), HEAP8[wasm2js_i32$0 | 0] = wasm2js_i32$1;
            $1_1 = $1_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        HEAP32[global$13 + 16 >> 2] = $0_1;
        $0_1 = $2($0_1);
        global$13 = global$13 + 108 | 0;
        return $0_1 | 0;
      }
      global$13 = global$13 + 108 | 0;
      return -1;
    }
    function $54($0_1, $1_1, $2_1, $3_1, $4_1, $5_1, $6_1, $7_1, $8_1, $9_1, $10_1, $11_1, $12_1, $13_1, $14_1, $15_1, $16_1, $17_1, $18_1, $19_1, $20_1) {
      $0_1 = $0_1 | 0;
      $1_1 = $1_1 | 0;
      $2_1 = $2_1 | 0;
      $3_1 = $3_1 | 0;
      $4_1 = $4_1 | 0;
      $5_1 = $5_1 | 0;
      $6_1 = $6_1 | 0;
      $7_1 = $7_1 | 0;
      $8_1 = $8_1 | 0;
      $9_1 = $9_1 | 0;
      $10_1 = $10_1 | 0;
      $11_1 = $11_1 | 0;
      $12_1 = $12_1 | 0;
      $13_1 = $13_1 | 0;
      $14_1 = $14_1 | 0;
      $15_1 = $15_1 | 0;
      $16_1 = $16_1 | 0;
      $17_1 = $17_1 | 0;
      $18_1 = $18_1 | 0;
      $19_1 = $19_1 | 0;
      $20_1 = $20_1 | 0;
      var $21_1 = 0, $22_1 = 0, $23_1 = 0, $24_1 = 0, $25_1 = 0, $26_1 = 0, $27_1 = 0, $28_1 = 0, $29_1 = 0, wasm2js_i32$0 = 0, wasm2js_i32$1 = 0;
      global$13 = global$13 - 88 | 0;
      $4();
      wasm2js_memory_fill(global$13, 0, 88);
      block1: {
        block: {
          if (!global$12) {
            break block;
          }
          $29_1 = global$13;
          $1_1 = $7($0_1, $1_1);
          HEAP32[$29_1 >> 2] = $1_1;
          $0_1 = global$13;
          $2_1 = $7($2_1, $3_1);
          HEAP32[$0_1 + 4 >> 2] = $2_1;
          $0_1 = global$13;
          $3_1 = $7($4_1, $5_1);
          HEAP32[$0_1 + 8 >> 2] = $3_1;
          $0_1 = global$13;
          $4_1 = $7($6_1, $7_1);
          HEAP32[$0_1 + 12 >> 2] = $4_1;
          $0_1 = global$13;
          $5_1 = $7($8_1, $9_1);
          HEAP32[$0_1 + 16 >> 2] = $5_1;
          $0_1 = global$13;
          $6_1 = $7($10_1, $11_1);
          HEAP32[$0_1 + 20 >> 2] = $6_1;
          $0_1 = global$13;
          $7_1 = $7($12_1, $13_1);
          HEAP32[$0_1 + 24 >> 2] = $7_1;
          $0_1 = global$13;
          $8_1 = $7($14_1, $15_1);
          HEAP32[$0_1 + 28 >> 2] = $8_1;
          $0_1 = global$13;
          $9_1 = $7($16_1, $17_1);
          HEAP32[$0_1 + 32 >> 2] = $9_1;
          $0_1 = global$13;
          $10_1 = $7($18_1, $19_1);
          HEAP32[$0_1 + 36 >> 2] = $10_1;
          HEAP32[global$13 + 40 >> 2] = $1_1;
          $0_1 = global$13;
          $11_1 = $2($1_1);
          HEAP32[global$13 + 40 >> 2] = $2_1;
          $11_1 = $2($2_1) + $11_1 | 0;
          HEAP32[global$13 + 40 >> 2] = $3_1;
          $11_1 = $3($2($3_1) + $11_1 | 0);
          HEAP32[$0_1 + 44 >> 2] = $11_1;
          while (1) {
            HEAP32[global$13 + 40 >> 2] = $1_1;
            if (($2($1_1) | 0) > ($24_1 | 0)) {
              HEAP32[global$13 + 40 >> 2] = $11_1;
              $0_1 = $21_1;
              $21_1 = $0_1 + 1 | 0;
              HEAP32[global$13 + 48 >> 2] = $1_1;
              $1($11_1, $0_1, $0($1_1, $24_1));
              $24_1 = $24_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          while (1) {
            HEAP32[global$13 + 40 >> 2] = $2_1;
            if (($2($2_1) | 0) > ($25_1 | 0)) {
              HEAP32[global$13 + 40 >> 2] = $11_1;
              $0_1 = $21_1;
              $21_1 = $0_1 + 1 | 0;
              HEAP32[global$13 + 48 >> 2] = $2_1;
              $1($11_1, $0_1, $0($2_1, $25_1));
              $25_1 = $25_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          while (1) {
            HEAP32[global$13 + 40 >> 2] = $3_1;
            if (($2($3_1) | 0) > ($26_1 | 0)) {
              HEAP32[global$13 + 40 >> 2] = $11_1;
              $0_1 = $21_1;
              $21_1 = $0_1 + 1 | 0;
              HEAP32[global$13 + 48 >> 2] = $3_1;
              $1($11_1, $0_1, $0($3_1, $26_1));
              $26_1 = $26_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          $1_1 = global$13;
          $0_1 = $3(14);
          HEAP32[$1_1 + 52 >> 2] = $0_1;
          while (1) {
            if (($22_1 | 0) < 14) {
              HEAP32[global$13 + 40 >> 2] = $0_1;
              $1($0_1, $22_1, $15(4192, $22_1) & 255);
              $22_1 = $22_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          $1_1 = global$11;
          HEAP32[global$13 + 40 >> 2] = $1_1;
          HEAP32[global$13 + 48 >> 2] = $11_1;
          HEAP32[global$13 + 56 >> 2] = $0_1;
          $2_1 = global$13;
          $0_1 = $25($1_1, $11_1, $0_1);
          HEAP32[$2_1 + 60 >> 2] = $0_1;
          HEAP32[global$13 + 40 >> 2] = $0_1;
          HEAP32[global$13 + 48 >> 2] = $5_1;
          HEAP32[global$13 + 56 >> 2] = $6_1;
          HEAP32[global$13 + 64 >> 2] = $7_1;
          HEAP32[global$13 + 68 >> 2] = $4_1;
          $2_1 = global$13;
          $1_1 = $16($0_1, $5_1, $6_1, $7_1, $4_1);
          HEAP32[$2_1 + 72 >> 2] = $1_1;
          while (1) {
            HEAP32[global$13 + 40 >> 2] = $0_1;
            if (($2($0_1) | 0) > ($27_1 | 0)) {
              HEAP32[global$13 + 40 >> 2] = $0_1;
              $1($0_1, $27_1, 0);
              $27_1 = $27_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          if (!$1_1) {
            break block;
          }
          HEAP32[global$13 + 40 >> 2] = $1_1;
          HEAP32[global$13 + 48 >> 2] = $8_1;
          HEAP32[global$13 + 56 >> 2] = $9_1;
          HEAP32[global$13 + 64 >> 2] = $10_1;
          HEAP32[global$13 + 68 >> 2] = $4_1;
          $2_1 = global$13;
          $0_1 = $16($1_1, $8_1, $9_1, $10_1, $4_1);
          HEAP32[$2_1 + 76 >> 2] = $0_1;
          HEAP32[global$13 + 80 >> 2] = $1_1;
          while (1) {
            HEAP32[global$13 + 40 >> 2] = $1_1;
            if (($2($1_1) | 0) > ($28_1 | 0)) {
              HEAP32[global$13 + 40 >> 2] = $1_1;
              $1($1_1, $28_1, 0);
              $28_1 = $28_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          if (!$0_1) {
            break block;
          }
          HEAP32[global$13 + 84 >> 2] = $0_1;
          while (1) {
            HEAP32[global$13 + 40 >> 2] = $0_1;
            if (($2($0_1) | 0) > ($23_1 | 0)) {
              HEAP32[global$13 + 40 >> 2] = $0_1;
              wasm2js_i32$0 = $20_1 + $23_1 | 0, wasm2js_i32$1 = $0($0_1, $23_1), HEAP8[wasm2js_i32$0 | 0] = wasm2js_i32$1;
              $23_1 = $23_1 + 1 | 0;
              continue;
            }
            break;
          }
          ;
          HEAP32[global$13 + 40 >> 2] = $0_1;
          $0_1 = $2($0_1);
          break block1;
        }
        $0_1 = -1;
      }
      global$13 = global$13 + 88 | 0;
      return $0_1 | 0;
    }
    function $55($0_1, $1_1, $2_1, $3_1, $4_1, $5_1) {
      $0_1 = $0_1 | 0;
      $1_1 = $1_1 | 0;
      $2_1 = $2_1 | 0;
      $3_1 = $3_1 | 0;
      $4_1 = $4_1 | 0;
      $5_1 = $5_1 | 0;
      var $6_1 = 0, $7_1 = 0;
      global$13 = global$13 - 80 | 0;
      $4();
      wasm2js_memory_fill(global$13, 0, 80);
      block: {
        if (($1_1 | 0) != 4 | ($5_1 | 0) != 16 | ($3_1 | 0) < 40) {
          break block;
        }
        $6_1 = global$13;
        $7_1 = $7($0_1, $1_1);
        HEAP32[$6_1 >> 2] = $7_1;
        $0_1 = global$13;
        $6_1 = $7($2_1, $3_1);
        HEAP32[$0_1 + 4 >> 2] = $6_1;
        $0_1 = global$13;
        $4_1 = $7($4_1, $5_1);
        HEAP32[$0_1 + 8 >> 2] = $4_1;
        $0_1 = global$13;
        $2_1 = $3(46);
        HEAP32[$0_1 + 12 >> 2] = $2_1;
        $0_1 = 0;
        $5_1 = 0;
        while (1) {
          if (($5_1 | 0) < 22) {
            HEAP32[global$13 + 16 >> 2] = $2_1;
            $1_1 = $0_1;
            $0_1 = $0_1 + 1 | 0;
            $1($2_1, $1_1, $15(4e3, $5_1) & 255);
            $5_1 = $5_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $5_1 = 0;
        while (1) {
          if (($5_1 | 0) < 16) {
            HEAP32[global$13 + 16 >> 2] = $2_1;
            $1_1 = $0_1;
            $0_1 = $0_1 + 1 | 0;
            HEAP32[global$13 + 20 >> 2] = $4_1;
            $1($2_1, $1_1, $0($4_1, $5_1));
            $5_1 = $5_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $5_1 = 0;
        while (1) {
          if (($5_1 | 0) < 4) {
            HEAP32[global$13 + 16 >> 2] = $2_1;
            $1_1 = $0_1;
            $0_1 = $0_1 + 1 | 0;
            HEAP32[global$13 + 20 >> 2] = $7_1;
            $1($2_1, $1_1, $0($7_1, $5_1));
            $5_1 = $5_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        HEAP32[global$13 + 16 >> 2] = $2_1;
        $1($2_1, $0_1, $3_1 >>> 24 | 0);
        HEAP32[global$13 + 16 >> 2] = $2_1;
        $0_1 = $0_1 + 1 | 0;
        $1_1 = $0_1 + 1 | 0;
        $1($2_1, $0_1, $3_1 >>> 16 & 255);
        HEAP32[global$13 + 16 >> 2] = $2_1;
        $1($2_1, $1_1, $3_1 >>> 8 & 255);
        HEAP32[global$13 + 16 >> 2] = $2_1;
        $1($2_1, $1_1 + 1 | 0, $3_1 & 255);
        $0_1 = global$13;
        $1_1 = $27($3_1);
        HEAP32[$0_1 + 24 >> 2] = $1_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < ($3_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $1_1;
            $13($1_1, $0_1, $0_1);
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        HEAP32[global$13 + 16 >> 2] = $2_1;
        $2_1 = $40($2_1);
        $0_1 = $3_1 - 1 | 0;
        while (1) {
          if (($0_1 | 0) > 0) {
            $2_1 = $39($2_1);
            $5_1 = ($2_1 >>> 0) % ($0_1 + 1 >>> 0) | 0;
            HEAP32[global$13 + 16 >> 2] = $1_1;
            $7_1 = $14($1_1, $0_1);
            HEAP32[global$13 + 16 >> 2] = $1_1;
            HEAP32[global$13 + 20 >> 2] = $1_1;
            $13($1_1, $0_1, $14($1_1, $5_1));
            HEAP32[global$13 + 16 >> 2] = $1_1;
            $13($1_1, $5_1, $7_1);
            $0_1 = $0_1 - 1 | 0;
            continue;
          }
          break;
        }
        ;
        $2_1 = global$13;
        $0_1 = $3($3_1);
        HEAP32[$2_1 + 28 >> 2] = $0_1;
        $2_1 = 0;
        while (1) {
          if (($2_1 | 0) < ($3_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $0_1;
            HEAP32[global$13 + 20 >> 2] = $1_1;
            $5_1 = $14($1_1, $2_1);
            HEAP32[global$13 + 20 >> 2] = $6_1;
            $1($0_1, $5_1, $0($6_1, $2_1));
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        HEAP32[global$13 + 16 >> 2] = $0_1;
        if (($0($0_1, 0) | 0) != 86) {
          $1_1 = 1;
        } else {
          HEAP32[global$13 + 16 >> 2] = $0_1;
          $1_1 = ($0($0_1, 1) | 0) != 80;
        }
        if ($1_1) {
          $1_1 = 1;
        } else {
          HEAP32[global$13 + 16 >> 2] = $0_1;
          $1_1 = ($0($0_1, 2) | 0) != 49;
        }
        if ($1_1) {
          break block;
        }
        HEAP32[global$13 + 16 >> 2] = $0_1;
        if (($0($0_1, 3) | 0) != 1) {
          break block;
        }
        $1_1 = global$13;
        $5_1 = $3(8);
        HEAP32[$1_1 + 32 >> 2] = $5_1;
        $1_1 = 0;
        while (1) {
          if (($1_1 | 0) < 8) {
            HEAP32[global$13 + 16 >> 2] = $5_1;
            HEAP32[global$13 + 20 >> 2] = $0_1;
            $1($5_1, $1_1, $0($0_1, $1_1 + 4 | 0));
            $1_1 = $1_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $1_1 = global$13;
        $7_1 = $3(12);
        HEAP32[$1_1 + 36 >> 2] = $7_1;
        $1_1 = 0;
        while (1) {
          if (($1_1 | 0) < 12) {
            HEAP32[global$13 + 16 >> 2] = $7_1;
            HEAP32[global$13 + 20 >> 2] = $0_1;
            $1($7_1, $1_1, $0($0_1, $1_1 + 12 | 0));
            $1_1 = $1_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $1_1 = global$13;
        $6_1 = $3(16);
        HEAP32[$1_1 + 40 >> 2] = $6_1;
        $1_1 = 0;
        while (1) {
          if (($1_1 | 0) < 16) {
            HEAP32[global$13 + 16 >> 2] = $6_1;
            HEAP32[global$13 + 20 >> 2] = $0_1;
            $1($6_1, $1_1, $0($0_1, $1_1 + 24 | 0));
            $1_1 = $1_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $1_1 = global$13;
        $2_1 = $3_1 - 40 | 0;
        $3_1 = $3($2_1);
        HEAP32[$1_1 + 44 >> 2] = $3_1;
        $1_1 = 0;
        while (1) {
          if (($1_1 | 0) < ($2_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $3_1;
            HEAP32[global$13 + 20 >> 2] = $0_1;
            $1($3_1, $1_1, $0($0_1, $1_1 + 40 | 0));
            $1_1 = $1_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $0_1 = global$13;
        $1_1 = $3(128);
        HEAP32[$0_1 + 48 >> 2] = $1_1;
        $0_1 = 0;
        while (1) {
          if (($0_1 | 0) < 128) {
            HEAP32[global$13 + 16 >> 2] = $1_1;
            HEAP32[global$13 + 20 >> 2] = 2192;
            HEAP32[global$13 + 52 >> 2] = 2992;
            global$13 = global$13 - 4 | 0;
            $4();
            HEAP32[global$13 >> 2] = 0;
            HEAP32[global$13 >> 2] = 2992;
            if (HEAPU32[751] <= $0_1 >>> 0) {
              fimport$0(1440, 3856, 114, 42);
              wasm2js_trap();
            }
            HEAP32[global$13 >> 2] = 2992;
            global$13 = global$13 + 4 | 0;
            $2_1 = $9(2192, HEAP32[HEAP32[749] + ($0_1 << 2) >> 2]);
            HEAP32[global$13 + 20 >> 2] = 2400;
            $1($1_1, $0_1, ($9(2400, $0_1) ^ $2_1) & 255);
            $0_1 = $0_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $2_1 = global$13;
        $0_1 = $3(24);
        HEAP32[$2_1 + 56 >> 2] = $0_1;
        $2_1 = 0;
        while (1) {
          if (($2_1 | 0) < 16) {
            HEAP32[global$13 + 16 >> 2] = $0_1;
            HEAP32[global$13 + 20 >> 2] = $4_1;
            $1($0_1, $2_1, $0($4_1, $2_1));
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $2_1 = 0;
        while (1) {
          if (($2_1 | 0) < 8) {
            HEAP32[global$13 + 16 >> 2] = $0_1;
            HEAP32[global$13 + 20 >> 2] = $5_1;
            $1($0_1, $2_1 + 16 | 0, $0($5_1, $2_1));
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        $2_1 = global$13;
        $5_1 = $3(21);
        HEAP32[$2_1 + 60 >> 2] = $5_1;
        $2_1 = 0;
        while (1) {
          if (($2_1 | 0) < 21) {
            HEAP32[global$13 + 16 >> 2] = $5_1;
            $1($5_1, $2_1, $15(4128, $2_1) & 255);
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        HEAP32[global$13 + 16 >> 2] = $1_1;
        HEAP32[global$13 + 20 >> 2] = $0_1;
        HEAP32[global$13 + 52 >> 2] = $5_1;
        $2_1 = global$13;
        $0_1 = $25($1_1, $0_1, $5_1);
        HEAP32[$2_1 + 64 >> 2] = $0_1;
        $2_1 = 0;
        while (1) {
          if (($2_1 | 0) < 128) {
            HEAP32[global$13 + 16 >> 2] = $1_1;
            $1($1_1, $2_1, 0);
            $2_1 = $2_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        HEAP32[global$13 + 16 >> 2] = $0_1;
        HEAP32[global$13 + 20 >> 2] = $7_1;
        HEAP32[global$13 + 52 >> 2] = $3_1;
        HEAP32[global$13 + 68 >> 2] = $6_1;
        HEAP32[global$13 + 72 >> 2] = $4_1;
        $1_1 = global$13;
        $2_1 = $16($0_1, $7_1, $3_1, $6_1, $4_1);
        HEAP32[$1_1 + 76 >> 2] = $2_1;
        $1_1 = 0;
        while (1) {
          HEAP32[global$13 + 16 >> 2] = $0_1;
          if (($2($0_1) | 0) > ($1_1 | 0)) {
            HEAP32[global$13 + 16 >> 2] = $0_1;
            $1($0_1, $1_1, 0);
            $1_1 = $1_1 + 1 | 0;
            continue;
          }
          break;
        }
        ;
        if (!$2_1) {
          global$12 = 0;
          break block;
        }
        global$11 = $2_1;
        global$12 = 1;
        $0_1 = global$11;
        HEAP32[global$13 + 16 >> 2] = $0_1;
        $0_1 = $2($0_1);
        global$13 = global$13 + 80 | 0;
        return $0_1 | 0;
      }
      global$13 = global$13 + 80 | 0;
      return -1;
    }
    function $56($0_1) {
      $0_1 = $0_1 | 0;
      var $1_1 = 0, $2_1 = 0, $3_1 = 0, $4_1 = 0, $5_1 = 0, $6_1 = 0, $7_1 = 0;
      global$13 = global$13 - 12 | 0;
      $4();
      $1_1 = global$13;
      HEAP32[$1_1 >> 2] = 0;
      HEAP32[$1_1 + 4 >> 2] = 0;
      HEAP32[global$13 + 8 >> 2] = 0;
      $2_1 = global$13;
      $5_1 = $3($0_1);
      HEAP32[$2_1 >> 2] = $5_1;
      $1_1 = global$0;
      HEAP32[global$13 + 4 >> 2] = $1_1;
      HEAP32[global$13 + 8 >> 2] = $5_1;
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $1_1;
      $0_1 = HEAP32[$1_1 + 12 >> 2];
      $7_1 = $0_1 + 1 | 0;
      $2_1 = $7_1;
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      HEAP32[global$13 >> 2] = $1_1;
      $3_1 = HEAP32[$1_1 + 8 >> 2];
      if ($3_1 >>> 2 >>> 0 < $2_1 >>> 0) {
        if ($2_1 >>> 0 > 268435455) {
          fimport$0(1136, 3856, 19, 48);
          wasm2js_trap();
        }
        HEAP32[global$13 >> 2] = $1_1;
        $3_1 = $3_1 << 1;
        $3_1 = $3_1 >>> 0 >= 1073741820 ? 1073741820 : $3_1;
        $2_1 = ($2_1 >>> 0 <= 8 ? 8 : $2_1) << 2;
        $6_1 = $2_1 >>> 0 < $3_1 >>> 0 ? $3_1 : $2_1;
        $3_1 = HEAP32[$1_1 >> 2];
        $4_1 = $3_1 - 20 | 0;
        block: {
          if ($6_1 >>> 0 <= (HEAP32[$4_1 >> 2] & -4) - 16 >>> 0) {
            HEAP32[$4_1 + 16 >> 2] = $6_1;
            $2_1 = $3_1;
            break block;
          }
          $2_1 = $11($6_1, HEAP32[$4_1 + 12 >> 2]);
          $4_1 = HEAP32[$4_1 + 16 >> 2];
          wasm2js_memory_copy($2_1, $3_1, $6_1 >>> 0 < $4_1 >>> 0 ? $6_1 : $4_1);
        }
        if (($2_1 | 0) != ($3_1 | 0)) {
          HEAP32[$1_1 >> 2] = $2_1;
          HEAP32[$1_1 + 4 >> 2] = $2_1;
          $17($1_1, $2_1, 0);
        }
        HEAP32[$1_1 + 8 >> 2] = $6_1;
      }
      global$13 = global$13 + 4 | 0;
      HEAP32[global$13 >> 2] = $1_1;
      HEAP32[HEAP32[$1_1 + 4 >> 2] + ($0_1 << 2) >> 2] = $5_1;
      $17($1_1, $5_1, 1);
      HEAP32[global$13 >> 2] = $1_1;
      HEAP32[$1_1 + 12 >> 2] = $7_1;
      global$13 = global$13 + 4 | 0;
      HEAP32[global$13 + 4 >> 2] = $5_1;
      global$13 = global$13 + 12 | 0;
      return HEAP32[$5_1 + 4 >> 2];
    }
    function $57() {
      var $0_1 = 0, $1_1 = 0;
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      $0_1 = global$13;
      $1_1 = $11(0, 1);
      HEAP32[$0_1 >> 2] = $1_1;
      $0_1 = $11(16, 5);
      HEAP32[$0_1 >> 2] = $1_1;
      $17($0_1, $1_1, 0);
      HEAP32[$0_1 + 4 >> 2] = $1_1;
      HEAP32[$0_1 + 8 >> 2] = 0;
      HEAP32[$0_1 + 12 >> 2] = 0;
      global$13 = global$13 + 4 | 0;
      global$0 = $0_1;
    }
    function $58($0_1, $1_1, $2_1) {
      $0_1 = $0_1 | 0;
      $1_1 = $1_1 | 0;
      $2_1 = $2_1 | 0;
      HEAP8[$0_1 + $1_1 | 0] = $2_1;
    }
    function $59($0_1, $1_1) {
      $0_1 = $0_1 | 0;
      $1_1 = $1_1 | 0;
      return HEAPU8[$0_1 + $1_1 | 0];
    }
    function $60() {
      var $0_1 = 0, $1_1 = 0;
      global$13 = global$13 - 4 | 0;
      $4();
      HEAP32[global$13 >> 2] = 0;
      while (1) {
        $0_1 = global$11;
        HEAP32[global$13 >> 2] = $0_1;
        if (($2($0_1) | 0) > ($1_1 | 0)) {
          $0_1 = global$11;
          HEAP32[global$13 >> 2] = $0_1;
          $1($0_1, $1_1, 0);
          $1_1 = $1_1 + 1 | 0;
          continue;
        }
        break;
      }
      ;
      global$11 = $3(0);
      global$12 = 0;
      global$13 = global$13 + 4 | 0;
    }
    function __wasm_ctz_i32($0_1) {
      if ($0_1) {
        return 31 - Math_clz32($0_1 ^ $0_1 - 1) | 0;
      }
      return 32;
    }
    function __wasm_rotl_i32($0_1) {
      var $1_1 = 0;
      $1_1 = $0_1 & 31;
      $0_1 = 0 - $0_1 & 31;
      return (-1 >>> $1_1 & -2) << $1_1 | (-1 << $0_1 & -2) >>> $0_1;
    }
    bufferView = HEAPU8;
    initActiveSegments(imports);
    $46();
    function __wasm_memory_size() {
      return buffer.byteLength / 65536 | 0;
    }
    function __wasm_memory_grow(pagesToAdd) {
      pagesToAdd = pagesToAdd | 0;
      var oldPages = __wasm_memory_size() | 0;
      var newPages = oldPages + pagesToAdd | 0;
      if (oldPages < newPages && newPages < 65536) {
        var newBuffer = new ArrayBuffer(Math_imul(newPages, 65536));
        var newHEAP8 = new Int8Array(newBuffer);
        newHEAP8.set(HEAP8);
        HEAP8 = new Int8Array(newBuffer);
        HEAP16 = new Int16Array(newBuffer);
        HEAP32 = new Int32Array(newBuffer);
        HEAPU8 = new Uint8Array(newBuffer);
        HEAPU16 = new Uint16Array(newBuffer);
        HEAPU32 = new Uint32Array(newBuffer);
        HEAPF32 = new Float32Array(newBuffer);
        HEAPF64 = new Float64Array(newBuffer);
        buffer = newBuffer;
        bufferView = HEAPU8;
      }
      return oldPages;
    }
    return {
      "_nEwT": $56,
      "_kgeC": $57,
      "_iFma": $58,
      "_EG0j": $59,
      "_qv4w": $55,
      "_skyr": $54,
      "_4qKw": $60,
      "_vcUe": $53,
      "memory": Object.create(Object.prototype, {
        "grow": {
          "value": __wasm_memory_grow
        },
        "buffer": {
          "get": function() {
            return buffer;
          }
        }
      })
    };
  }
  return asmFunc({ env: { abort: function() {
    throw new Error("wasm abort");
  } } });
}
var init_makimaJs = __esm({
  "providers/1flex/makimaJs.ts"() {
    "use strict";
  }
});

// providers/1flex/crypto.ts
function f(_0) {
  return __async(this, arguments, function* (w, g = {}) {
    const Y = {
      env: Object.setPrototypeOf(
        {
          abort(A, B, C, I) {
            A = H(A >>> 0);
            B = H(B >>> 0);
            C = C >>> 0;
            I = I >>> 0;
            (() => {
              throw Error(`${A} in ${B}:${C}:${I}`);
            })();
          }
        },
        Object.assign({}, g.env || {})
      )
    };
    const { exports: Q } = yield WebAssembly.instantiate(w, Y);
    const E = Q.memory || g.env.memory;
    const o = Object.setPrototypeOf(
      {
        decrypt(A, B) {
          A = n(e(Uint8Array, 6, 0, A) || K());
          B = i(B) || K();
          try {
            return F(Uint8Array, Q.decrypt(A, B) >>> 0);
          } finally {
            c(A);
          }
        }
      },
      Q
    );
    function H(A) {
      if (!A) return null;
      const B = A + new Uint32Array(E.buffer)[A - 4 >>> 2] >>> 1;
      const C = new Uint16Array(E.buffer);
      let I = A >>> 1;
      let G = "";
      for (; B - I > 1024; ) {
        G += String.fromCharCode(...C.subarray(I, I += 1024));
      }
      return G + String.fromCharCode(...C.subarray(I, B));
    }
    function i(A) {
      if (A == null) return 0;
      const B = A.length;
      const C = Q.__new(B << 1, 2) >>> 0;
      const I = new Uint16Array(E.buffer);
      for (let G = 0; G < B; ++G) I[(C >>> 1) + G] = A.charCodeAt(G);
      return C;
    }
    function F(A, B) {
      return B ? new A(E.buffer, U(B + 4), s.getUint32(B + 8, true) / A.BYTES_PER_ELEMENT).slice() : null;
    }
    function e(A, B, C, I) {
      if (I == null) return 0;
      const G = I.length;
      const y = Q.__pin(Q.__new(G << C, 1)) >>> 0;
      const D = Q.__new(12, B) >>> 0;
      return L(D + 0, y), s.setUint32(D + 4, y, true), s.setUint32(D + 8, G << C, true), new A(E.buffer, y, G).set(I), Q.__unpin(y), D;
    }
    const r = /* @__PURE__ */ new Map();
    function n(A) {
      if (A) {
        const B = r.get(A);
        B ? r.set(A, B + 1) : r.set(Q.__pin(A), 1);
      }
      return A;
    }
    function c(A) {
      if (A) {
        const B = r.get(A);
        if (B === 1) Q.__unpin(A), r.delete(A);
        else if (B) r.set(A, B - 1);
        else throw Error(`invalid refcount '${B}' for reference '${A}'`);
      }
    }
    function K() {
      throw TypeError("value must not be null");
    }
    let s = new DataView(E.buffer);
    function L(A, B) {
      try {
        s.setUint32(A, B, true);
      } catch (e2) {
        s = new DataView(E.buffer);
        s.setUint32(A, B, true);
      }
    }
    function U(A) {
      try {
        return s.getUint32(A, true);
      } catch (e2) {
        s = new DataView(E.buffer);
        return s.getUint32(A, true);
      }
    }
    return o;
  });
}
function a(w) {
  const g = typeof atob === "function" ? atob(w) : Buffer.from(w, "base64").toString("binary");
  const Y = new ArrayBuffer(g.length);
  const Q = new Uint8Array(Y);
  for (let E = 0; E < g.length; E++) Q[E] = g.charCodeAt(E);
  return Q;
}
function l() {
  return __async(this, null, function* () {
    try {
      if (typeof WebAssembly === "undefined" || !WebAssembly.compile) return null;
      const bytes = a(R);
      if (!bytes.length) return null;
      const w = yield WebAssembly.compile(bytes);
      const inst = yield f(w, { env: {} });
      return inst;
    } catch (e) {
      return null;
    }
  });
}
function M() {
  return t || (t = l()), t;
}
function decryptStreamPayload(payloadBase64, host = "player.vidzee.wtf") {
  return __async(this, null, function* () {
    const g = yield M();
    if (!g) return null;
    try {
      const binary = typeof atob === "function" ? atob(payloadBase64) : Buffer.from(payloadBase64, "base64").toString("binary");
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const decryptedBytes = g.decrypt(bytes, host);
      if (!decryptedBytes || !decryptedBytes.length) return null;
      const text = decodeUtf8(decryptedBytes);
      return JSON.parse(text);
    } catch (e) {
      return null;
    }
  });
}
function rotate(value, bits) {
  return value >>> bits | value << 32 - bits;
}
function sha256(value) {
  const input = unescape(encodeURIComponent(value));
  const words = new Uint32Array(Math.ceil((input.length + 9) / 64) * 16);
  for (let i = 0; i < input.length; i++) words[i >>> 2] |= input.charCodeAt(i) << 24 - i % 4 * 8;
  words[input.length >>> 2] |= 128 << 24 - input.length % 4 * 8;
  words[words.length - 1] = input.length * 8;
  const h = new Uint32Array([1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225]);
  const w = new Uint32Array(64);
  for (let offset = 0; offset < words.length; offset += 16) {
    w.set(words.subarray(offset, offset + 16));
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15], y = w[i - 2];
      w[i] = w[i - 16] + (rotate(x, 7) ^ rotate(x, 18) ^ x >>> 3) + w[i - 7] + (rotate(y, 17) ^ rotate(y, 19) ^ y >>> 10);
    }
    let [a2, b, c, d, e, f2, g, j] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = j + (rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25)) + (e & f2 ^ ~e & g) + SHA256_K[i] + w[i] | 0;
      const t2 = (rotate(a2, 2) ^ rotate(a2, 13) ^ rotate(a2, 22)) + (a2 & b ^ a2 & c ^ b & c) | 0;
      j = g;
      g = f2;
      f2 = e;
      e = d + t1 | 0;
      d = c;
      c = b;
      b = a2;
      a2 = t1 + t2 | 0;
    }
    const round = [a2, b, c, d, e, f2, g, j];
    for (let i = 0; i < 8; i++) h[i] += round[i];
  }
  return h;
}
function sha256Hex(value) {
  const h = sha256(value);
  let hex = "";
  for (let i = 0; i < 8; i++) {
    hex += (h[i] >>> 0).toString(16).padStart(8, "0");
  }
  return hex;
}
function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return bytes;
}
function randomHex(bytes) {
  let hex = "";
  for (let i = 0; i < bytes * 2; i++) {
    hex += Math.floor(Math.random() * 16).toString(16);
  }
  return hex;
}
function stringToBase64(str) {
  if (typeof btoa === "function") return btoa(str);
  if (typeof Buffer !== "undefined") return Buffer.from(str, "utf8").toString("base64");
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i) & 255;
  return uint8ArrayToBase64(bytes);
}
function uint8ArrayToBase64(bytes) {
  if (typeof Buffer !== "undefined") return Buffer.from(bytes).toString("base64");
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64_STD[b0 >> 2];
    out += B64_STD[(b0 & 3) << 4 | b1 >> 4];
    out += i + 1 < bytes.length ? B64_STD[(b1 & 15) << 2 | b2 >> 6] : "=";
    out += i + 2 < bytes.length ? B64_STD[b2 & 63] : "=";
  }
  return out;
}
function base64ToUint8Array(b64Str) {
  if (typeof atob === "function") {
    const binary = atob(b64Str);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(b64Str, "base64"));
  }
  const clean = b64Str.replace(/=+$/, "");
  const out = new Uint8Array(Math.floor(clean.length * 3 / 4));
  let acc = 0, bits = 0, idx = 0;
  for (let i = 0; i < clean.length; i++) {
    const v = B64_STD.indexOf(clean[i]);
    if (v === -1) continue;
    acc = acc << 6 | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[idx++] = acc >> bits & 255;
    }
  }
  return out.subarray(0, idx);
}
function decodeUtf8(bytes) {
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder().decode(bytes);
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return decodeURIComponent(escape(binary));
}
function solveAltcha(challengeData) {
  const { algorithm, challenge, maxnumber, salt, signature } = challengeData;
  const max = maxnumber != null ? maxnumber : 1e6;
  const start = Date.now();
  for (let i = 0; i <= max; i++) {
    const hash = sha256Hex(salt + i);
    if (hash === challenge) {
      const payload = JSON.stringify({
        algorithm,
        challenge,
        number: i,
        salt,
        signature,
        took: Math.max(0, Date.now() - start)
      });
      return stringToBase64(payload);
    }
  }
  return null;
}
function getWireMap(alphabet) {
  let map = wireMaps.get(alphabet);
  if (!map) {
    map = /* @__PURE__ */ new Map();
    for (let i = 0; i < alphabet.length; i++) map.set(alphabet[i], i);
    wireMaps.set(alphabet, map);
  }
  return map;
}
function decodeWire(wire, alphabet = DEFAULT_WIRE_ALPHABET) {
  const decMap = getWireMap(alphabet);
  const out = new Uint8Array(Math.floor(wire.length * 6 / 8));
  let acc = 0;
  let bits = 0;
  let idx = 0;
  for (let i = 0; i < wire.length; i++) {
    const val = decMap.get(wire[i]);
    if (val === void 0) {
      throw new Error("bad frame char");
    }
    acc = acc << 6 | val;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[idx++] = acc >> bits & 255;
    }
    acc &= (1 << bits) - 1;
  }
  return out.subarray(0, idx);
}
function resolveMakimaExports(wasm, rawExports) {
  const fns = Object.entries(wasm).filter(([, fn]) => typeof fn === "function");
  const findByArity = (arity, exclude = []) => {
    var _a;
    return (_a = fns.find(([name, fn]) => fn.length === arity && !exclude.includes(name))) == null ? void 0 : _a[0];
  };
  let alloc;
  let reset;
  let writeByte;
  let readByte;
  let decryptPepperWire;
  let decryptPepperLegacy;
  let decryptEnvelopeWire;
  let decryptEnvelopeLegacy;
  let dropPepper;
  if (Array.isArray(rawExports)) {
    const arr = rawExports;
    alloc = arr[0];
    reset = arr[1];
    writeByte = arr[2];
    readByte = arr[3];
    dropPepper = arr[7];
    for (let i = 4; i < arr.length; i++) {
      const name = arr[i];
      const fn = wasm[name];
      if (typeof fn !== "function") continue;
      if (fn.length === 6) decryptPepperWire = name;
      else if (fn.length === 10) decryptPepperLegacy = name;
      else if (fn.length === 9) decryptEnvelopeWire = name;
      else if (fn.length === 21) decryptEnvelopeLegacy = name;
    }
  } else if (rawExports && typeof rawExports === "object") {
    alloc = rawExports.alloc;
    reset = rawExports.reset;
    writeByte = rawExports.writeByte;
    readByte = rawExports.readByte;
    dropPepper = rawExports.dropPepper;
    for (const candidate of [rawExports.decryptPepper, rawExports.decryptEnvelope]) {
      const fn = candidate ? wasm[candidate] : null;
      if (typeof fn !== "function") continue;
      if (fn.length === 6) decryptPepperWire = candidate;
      else if (fn.length === 10) decryptPepperLegacy = candidate;
      else if (fn.length === 9) decryptEnvelopeWire = candidate;
      else if (fn.length === 21) decryptEnvelopeLegacy = candidate;
    }
  }
  if (!alloc || typeof wasm[alloc] !== "function" || wasm[alloc].length !== 1) alloc = findByArity(1);
  if (!reset || typeof wasm[reset] !== "function" || wasm[reset].length !== 0) reset = findByArity(0, dropPepper ? [dropPepper] : []);
  if (!writeByte || typeof wasm[writeByte] !== "function" || wasm[writeByte].length !== 3) writeByte = findByArity(3);
  if (!readByte || typeof wasm[readByte] !== "function" || wasm[readByte].length !== 2) readByte = findByArity(2);
  if (!decryptPepperWire) decryptPepperWire = findByArity(6);
  if (!decryptPepperLegacy) decryptPepperLegacy = findByArity(10);
  if (!decryptEnvelopeWire) decryptEnvelopeWire = findByArity(9);
  if (!decryptEnvelopeLegacy) decryptEnvelopeLegacy = findByArity(21);
  if (!dropPepper || typeof wasm[dropPepper] !== "function") dropPepper = findByArity(0, reset ? [reset] : []);
  if (!alloc || !reset || !writeByte || !readByte) return null;
  if (!decryptEnvelopeWire && !decryptEnvelopeLegacy) return null;
  return {
    alloc,
    reset,
    writeByte,
    readByte,
    decryptPepperWire,
    decryptPepperLegacy,
    decryptEnvelopeWire,
    decryptEnvelopeLegacy,
    dropPepper
  };
}
function instantiateMakimaWasm(b64Str, rawExports) {
  return __async(this, null, function* () {
    if (typeof WebAssembly === "undefined" || typeof WebAssembly.instantiate !== "function") {
      return instantiateMakimaJs();
    }
    try {
      const bytes = base64ToUint8Array(b64Str);
      const { instance } = yield WebAssembly.instantiate(bytes, {
        env: {
          abort: () => {
            throw new Error("wasm abort");
          }
        }
      });
      const exports2 = resolveMakimaExports(instance.exports, rawExports);
      if (!exports2) return null;
      return { instance: instance.exports, exports: exports2 };
    } catch (e) {
      return null;
    }
  });
}
function instantiateMakimaJs() {
  try {
    const instance = createMakimaJsExports();
    const exports2 = resolveMakimaExports(instance, EMBEDDED_EXPORTS_RAW);
    if (!exports2) return null;
    return { instance, exports: exports2 };
  } catch (e) {
    return null;
  }
}
function kvGetSafe(kvStore, key) {
  return __async(this, null, function* () {
    try {
      if (!kvStore || typeof kvStore.get !== "function") return null;
      const val = yield kvStore.get(key);
      return val != null ? val : null;
    } catch (e) {
      return null;
    }
  });
}
function kvSetSafe(kvStore, key, val) {
  return __async(this, null, function* () {
    try {
      if (!kvStore || typeof kvStore.set !== "function") return;
      yield kvStore.set(key, val);
    } catch (e) {
    }
  });
}
function kvDeleteSafe(kvStore, key) {
  return __async(this, null, function* () {
    try {
      if (!kvStore || typeof kvStore.delete !== "function") return;
      yield kvStore.delete(key);
    } catch (e) {
    }
  });
}
function normalizeUrlPath(u) {
  if (!u) return "";
  try {
    if (u.startsWith("http")) return new URL(u).pathname;
  } catch (e) {
  }
  return u.startsWith("/") ? u : "/" + u;
}
function getVidukiWasm(axios, kvStore, forceRefresh = false) {
  return __async(this, null, function* () {
    if (typeof WebAssembly === "undefined" || typeof WebAssembly.instantiate !== "function") {
      if (!activeWasmInstance || !activeExports) {
        const inst = instantiateMakimaJs();
        if (!inst) return null;
        activeWasmInstance = inst.instance;
        activeExports = inst.exports;
      }
      return { instance: activeWasmInstance, exports: activeExports };
    }
    const now = Date.now();
    if (!forceRefresh && activeWasmInstance && activeExports && now - activeWasmCheckedAt < MANIFEST_CHECK_TTL_MS) {
      return { instance: activeWasmInstance, exports: activeExports };
    }
    if (!forceRefresh && inFlightWasmPromise) {
      return inFlightWasmPromise;
    }
    inFlightWasmPromise = (() => __async(null, null, function* () {
      try {
        const commonHeaders = {
          Referer: "https://www.viduki.net/",
          Origin: "https://www.viduki.net",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        };
        const stored = yield kvGetSafe(kvStore, KV_WASM_KEY);
        if (!forceRefresh && stored && stored.wasmB64 && now - (stored.checkedAt || 0) < MANIFEST_CHECK_TTL_MS) {
          const inst = yield instantiateMakimaWasm(stored.wasmB64, stored.exportsRaw || EMBEDDED_EXPORTS_RAW);
          if (inst) {
            activeWasmInstance = inst.instance;
            activeExports = inst.exports;
            activeWasmUrl = stored.url;
            activeWasmCheckedAt = stored.checkedAt;
            return inst;
          }
        }
        if (axios) {
          try {
            const manifestRes = yield axios.get("https://www.viduki.net/makima-manifest.json?_=" + now, {
              headers: commonHeaders,
              timeout: 2500
            });
            const manifest = manifestRes.data;
            const rawUrl = (manifest == null ? void 0 : manifest.u) || (manifest == null ? void 0 : manifest.url);
            const rawExports = (manifest == null ? void 0 : manifest.e) || (manifest == null ? void 0 : manifest.exports);
            if (rawUrl && rawExports) {
              const urlPath = normalizeUrlPath(rawUrl);
              if (stored && stored.wasmB64 && normalizeUrlPath(stored.url) === urlPath) {
                const inst2 = yield instantiateMakimaWasm(stored.wasmB64, rawExports);
                if (inst2) {
                  activeWasmInstance = inst2.instance;
                  activeExports = inst2.exports;
                  activeWasmUrl = urlPath;
                  activeWasmCheckedAt = now;
                  yield kvSetSafe(kvStore, KV_WASM_KEY, {
                    url: urlPath,
                    exportsRaw: rawExports,
                    wasmB64: stored.wasmB64,
                    checkedAt: now
                  });
                  return inst2;
                }
              }
              if (urlPath === EMBEDDED_WASM_URL) {
                const inst2 = yield instantiateMakimaWasm(MAKIMA_WASM_BASE64, rawExports);
                if (inst2) {
                  activeWasmInstance = inst2.instance;
                  activeExports = inst2.exports;
                  activeWasmUrl = urlPath;
                  activeWasmCheckedAt = now;
                  yield kvSetSafe(kvStore, KV_WASM_KEY, {
                    url: urlPath,
                    exportsRaw: rawExports,
                    wasmB64: MAKIMA_WASM_BASE64,
                    checkedAt: now
                  });
                  return inst2;
                }
              }
              const fullWasmUrl = rawUrl.startsWith("http") ? rawUrl : "https://www.viduki.net" + urlPath;
              const wasmRes = yield axios.get(fullWasmUrl, {
                responseType: "arraybuffer",
                headers: commonHeaders,
                timeout: 4e3
              });
              const bytes = new Uint8Array(wasmRes.data);
              const newB64 = uint8ArrayToBase64(bytes);
              const inst = yield instantiateMakimaWasm(newB64, rawExports);
              if (inst) {
                activeWasmInstance = inst.instance;
                activeExports = inst.exports;
                activeWasmUrl = urlPath;
                activeWasmCheckedAt = now;
                activePepperNonce = null;
                memSession = null;
                yield kvDeleteSafe(kvStore, KV_SESSION_KEY);
                yield kvSetSafe(kvStore, KV_WASM_KEY, {
                  url: urlPath,
                  exportsRaw: rawExports,
                  wasmB64: newB64,
                  checkedAt: now
                });
                return inst;
              }
            }
          } catch (e) {
          }
        }
        if (stored && stored.wasmB64) {
          const inst = yield instantiateMakimaWasm(stored.wasmB64, stored.exportsRaw || EMBEDDED_EXPORTS_RAW);
          if (inst) {
            activeWasmInstance = inst.instance;
            activeExports = inst.exports;
            activeWasmUrl = stored.url;
            activeWasmCheckedAt = now;
            return inst;
          }
        }
        const fallbackInst = yield instantiateMakimaWasm(MAKIMA_WASM_BASE64, EMBEDDED_EXPORTS_RAW);
        if (fallbackInst) {
          activeWasmInstance = fallbackInst.instance;
          activeExports = fallbackInst.exports;
          activeWasmUrl = EMBEDDED_WASM_URL;
          activeWasmCheckedAt = now;
          return fallbackInst;
        }
        return null;
      } finally {
        inFlightWasmPromise = null;
      }
    }))();
    return inFlightWasmPromise;
  });
}
function writeWasmBytes(wasm, exp, bytes) {
  const ptr = wasm[exp.alloc](bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    wasm[exp.writeByte](ptr, i, bytes[i]);
  }
  return ptr;
}
function readWasmBytes(wasm, exp, ptr, len) {
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = wasm[exp.readByte](ptr, i);
  }
  return out;
}
function loadPepperIntoWasm(wasmInfo, nonce, pepPayload) {
  const { instance: wasm, exports: exp } = wasmInfo;
  try {
    wasm[exp.reset]();
    if (typeof pepPayload === "string" && exp.decryptPepperWire) {
      const raw = decodeWire(pepPayload);
      if (raw.length < 4) return false;
      const hdr = raw.subarray(0, 4);
      const body = raw.subarray(4);
      const nBytes = hexToBytes(nonce);
      const ok = wasm[exp.decryptPepperWire](
        writeWasmBytes(wasm, exp, hdr),
        hdr.length,
        writeWasmBytes(wasm, exp, body),
        body.length,
        writeWasmBytes(wasm, exp, nBytes),
        nBytes.length
      );
      if (ok > 0) {
        activePepperNonce = nonce;
        return true;
      }
      return false;
    }
    if (pepPayload && typeof pepPayload === "object" && pepPayload.bucket && exp.decryptPepperLegacy) {
      const pNonce = hexToBytes(nonce);
      const pBucketBuf = new Uint8Array(8);
      new DataView(pBucketBuf.buffer).setBigInt64(0, BigInt(pepPayload.bucket), false);
      const pIv = hexToBytes(pepPayload.iv);
      const pCt = hexToBytes(pepPayload.ct);
      const pTag = hexToBytes(pepPayload.tag);
      const ok = wasm[exp.decryptPepperLegacy](
        writeWasmBytes(wasm, exp, pNonce),
        pNonce.length,
        writeWasmBytes(wasm, exp, pBucketBuf),
        8,
        writeWasmBytes(wasm, exp, pIv),
        pIv.length,
        writeWasmBytes(wasm, exp, pCt),
        pCt.length,
        writeWasmBytes(wasm, exp, pTag),
        pTag.length
      );
      if (ok > 0) {
        activePepperNonce = nonce;
        return true;
      }
      return false;
    }
  } catch (e) {
  }
  return false;
}
function decryptEnvelopeFromWasm(wasmInfo, env, clientNonceHex, requestIdHex) {
  const { instance: wasm, exports: exp } = wasmInfo;
  try {
    if (typeof env === "string" && exp.decryptEnvelopeWire) {
      const raw = decodeWire(env);
      if (raw.length < 4) return null;
      const hdr = raw.subarray(0, 4);
      const body = raw.subarray(4);
      const cNonce = hexToBytes(clientNonceHex);
      const rId = hexToBytes(requestIdHex);
      const outPtr = wasm[exp.alloc](body.length);
      const dLen = wasm[exp.decryptEnvelopeWire](
        writeWasmBytes(wasm, exp, hdr),
        hdr.length,
        writeWasmBytes(wasm, exp, body),
        body.length,
        writeWasmBytes(wasm, exp, cNonce),
        cNonce.length,
        writeWasmBytes(wasm, exp, rId),
        rId.length,
        outPtr
      );
      if (dLen > 0) {
        return decodeUtf8(readWasmBytes(wasm, exp, outPtr, dLen));
      }
      return null;
    }
    if (env && typeof env === "object" && env.ct && exp.decryptEnvelopeLegacy) {
      const cNonce = hexToBytes(clientNonceHex);
      const sNonce = hexToBytes(env.sn);
      const tbBuf = new Uint8Array(8);
      new DataView(tbBuf.buffer).setBigInt64(0, BigInt(env.tb), false);
      const rId = hexToBytes(requestIdHex);
      const iv2 = hexToBytes(env.iv2);
      const wk = hexToBytes(env.wk);
      const tag2 = hexToBytes(env.tag2);
      const iv1 = hexToBytes(env.iv1);
      const ct = hexToBytes(env.ct);
      const tag1 = hexToBytes(env.tag1);
      const outPtr = wasm[exp.alloc](ct.length);
      const dLen = wasm[exp.decryptEnvelopeLegacy](
        writeWasmBytes(wasm, exp, cNonce),
        cNonce.length,
        writeWasmBytes(wasm, exp, sNonce),
        sNonce.length,
        writeWasmBytes(wasm, exp, tbBuf),
        8,
        writeWasmBytes(wasm, exp, rId),
        rId.length,
        writeWasmBytes(wasm, exp, iv2),
        iv2.length,
        writeWasmBytes(wasm, exp, wk),
        wk.length,
        writeWasmBytes(wasm, exp, tag2),
        tag2.length,
        writeWasmBytes(wasm, exp, iv1),
        iv1.length,
        writeWasmBytes(wasm, exp, ct),
        ct.length,
        writeWasmBytes(wasm, exp, tag1),
        tag1.length,
        outPtr
      );
      if (dLen > 0) {
        return decodeUtf8(readWasmBytes(wasm, exp, outPtr, dLen));
      }
    }
  } catch (e) {
  }
  return null;
}
function ensureVidukiSession(wasmInfo, axios, kvStore, forceRefresh = false) {
  return __async(this, null, function* () {
    const now = Date.now();
    if (!forceRefresh) {
      if (memSession && now - memSession.loadedAt < SESSION_TTL_MS) {
        if (activePepperNonce === memSession.nonce || loadPepperIntoWasm(wasmInfo, memSession.nonce, memSession.pepPayload)) {
          return memSession.nonce;
        }
      }
      const stored = yield kvGetSafe(kvStore, KV_SESSION_KEY);
      if (stored && stored.nonce && stored.pepPayload && now - (stored.loadedAt || 0) < SESSION_TTL_MS) {
        if (loadPepperIntoWasm(wasmInfo, stored.nonce, stored.pepPayload)) {
          memSession = stored;
          return stored.nonce;
        }
      }
    }
    if (!forceRefresh && inFlightSessionPromise) {
      return inFlightSessionPromise;
    }
    inFlightSessionPromise = (() => __async(null, null, function* () {
      var _a;
      try {
        const commonHeaders = {
          Referer: "https://www.viduki.net/",
          Origin: "https://www.viduki.net",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        };
        const chal1Res = yield axios.get("https://api.viduki.net/altcha-challenge", {
          headers: commonHeaders,
          timeout: 2500
        });
        const altcha1 = solveAltcha(chal1Res.data);
        if (!altcha1) return null;
        const bootRes = yield axios.get("https://api.viduki.net/bootstrap", {
          headers: __spreadProps(__spreadValues({}, commonHeaders), { "X-Altcha": altcha1 }),
          timeout: 2500
        });
        const nonce = (_a = bootRes.data) == null ? void 0 : _a.n;
        if (!nonce) return null;
        const chal2Res = yield axios.get("https://api.viduki.net/altcha-challenge", {
          headers: commonHeaders,
          timeout: 2500
        });
        const altcha2 = solveAltcha(chal2Res.data);
        if (!altcha2) return null;
        const pepperRes = yield axios.get("https://api.viduki.net/pepper-key", {
          headers: __spreadProps(__spreadValues({}, commonHeaders), {
            Accept: "application/json",
            "X-Nonce": nonce,
            "X-Altcha": altcha2
          }),
          timeout: 2500
        });
        const pepperPayload = pepperRes.data;
        if (!pepperPayload) return null;
        if (!loadPepperIntoWasm(wasmInfo, nonce, pepperPayload)) {
          return null;
        }
        const record = {
          nonce,
          pepPayload: pepperPayload,
          loadedAt: Date.now()
        };
        memSession = record;
        yield kvSetSafe(kvStore, KV_SESSION_KEY, record);
        return nonce;
      } catch (e) {
        return null;
      } finally {
        inFlightSessionPromise = null;
      }
    }))();
    return inFlightSessionPromise;
  });
}
function extractVidukiStreams(_0) {
  return __async(this, arguments, function* ({
    tmdbId,
    season,
    episode,
    isMovie,
    axios,
    kvStore,
    signal
  }) {
    const commonHeaders = {
      Referer: "https://www.viduki.net/",
      Origin: "https://www.viduki.net",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    };
    const vidukiServers = [
      { id: "Jill" },
      { id: "Ada" },
      { id: "Claire" },
      { id: "Rose" },
      { id: "Leon" },
      { id: "Sherry" },
      { id: "Hunk" },
      { id: "Ethan" },
      { id: "Chris", tag: "Hindi" },
      { id: "Wesker", tag: "Hindi" },
      { id: "Grace", tag: "Hindi" }
    ];
    function attemptExtraction(forceRefresh) {
      return __async(this, null, function* () {
        const wasmInfo = yield getVidukiWasm(axios, kvStore, forceRefresh);
        if (!wasmInfo) return { streams: [], needsHeal: false };
        const nonce = yield ensureVidukiSession(wasmInfo, axios, kvStore, forceRefresh);
        if (!nonce) return { streams: [], needsHeal: !forceRefresh };
        const fetchPromises = vidukiServers.map((srvItem) => __async(null, null, function* () {
          const srv = srvItem.id;
          try {
            const clientNonce = randomHex(16);
            const requestId = randomHex(16);
            const endpoint = isMovie ? "https://api.viduki.net/main/movie/" + tmdbId + "?srv=" + srv : "https://api.viduki.net/main/tv/" + tmdbId + "/" + (season || 1) + "/" + (episode || 1) + "?srv=" + srv;
            const res = yield axios.get(endpoint, {
              headers: __spreadProps(__spreadValues({}, commonHeaders), {
                Accept: "application/json",
                "X-Nonce": nonce,
                "X-Client-Nonce": clientNonce,
                "X-Request-Id": requestId
              }),
              signal,
              timeout: 3500,
              validateStatus: () => true
            });
            return { srv, tag: srvItem.tag, clientNonce, requestId, status: res.status, env: res.data };
          } catch (e) {
            return null;
          }
        }));
        const envResults = yield Promise.all(fetchPromises);
        const streams = [];
        let decryptErrors = 0;
        let authErrors = 0;
        let validPayloads = 0;
        for (const item of envResults) {
          if (!item) continue;
          if (item.status === 401 || item.status === 403) {
            authErrors++;
            continue;
          }
          if (!item.env) continue;
          const isWire = typeof item.env === "string" && item.env.length > 8;
          const isLegacy = typeof item.env === "object" && Boolean(item.env.ct);
          if (!isWire && !isLegacy) continue;
          validPayloads++;
          const dText = decryptEnvelopeFromWasm(wasmInfo, item.env, item.clientNonce, item.requestId);
          if (!dText) {
            decryptErrors++;
            continue;
          }
          try {
            const json = JSON.parse(dText);
            if (json.stream && json.stream.url) {
              const streamUrl = json.stream.url;
              const isM3u8 = streamUrl.includes(".m3u8");
              const labelSuffix = item.tag ? ` - ${item.tag}` : "";
              streams.push({
                server: `1Flex - Viduki (${item.srv}${labelSuffix})`,
                url: streamUrl,
                type: isM3u8 ? "m3u8" : "mp4",
                quality: item.srv === "Sherry" ? "720" : "1080",
                headers: {
                  Referer: "https://www.viduki.net/",
                  Origin: "https://www.viduki.net",
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
                }
              });
            }
          } catch (e) {
            decryptErrors++;
          }
        }
        const needsHeal = streams.length === 0 && (authErrors > 0 || validPayloads > 0 && decryptErrors === validPayloads);
        return { streams, needsHeal };
      });
    }
    try {
      const first = yield attemptExtraction(false);
      if (first.streams.length > 0 || !first.needsHeal) {
        return first.streams;
      }
      activeWasmCheckedAt = 0;
      activePepperNonce = null;
      memSession = null;
      yield kvDeleteSafe(kvStore, KV_SESSION_KEY);
      const second = yield attemptExtraction(true);
      return second.streams;
    } catch (e) {
      return [];
    }
  });
}
var R, t, SHA256_K, B64_STD, DEFAULT_WIRE_ALPHABET, wireMaps, EMBEDDED_WASM_URL, EMBEDDED_EXPORTS_RAW, MAKIMA_WASM_BASE64, KV_WASM_KEY, KV_SESSION_KEY, MANIFEST_CHECK_TTL_MS, SESSION_TTL_MS, activeWasmInstance, activeExports, activeWasmUrl, activeWasmCheckedAt, activePepperNonce, memSession, inFlightWasmPromise, inFlightSessionPromise;
var init_crypto = __esm({
  "providers/1flex/crypto.ts"() {
    "use strict";
    init_makimaJs();
    R = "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////////////////////////////9/D/////////////////////////////////7/////8BAwAAAB8AQZwrC0ogAAAAAADPvEDX///7////////////v///////////////////////A/z///////////////////////////7///9/AP//////AQBBiCwLDP////+/IP//////5wBBqCwLDP////////////8/PwBBxCwLUP8B///////nAAAAAAAAAAD///////////////////////////////8AAAAAAAAAAP//Pz//////Pz//qv///z/////////fX9wfzw//H9wfAEGiLQsGAoAAAP8fAEG0LQsRhPwvPlC9H/LgQwAA/////xgAQeotCzDA////////AwAA//////9///////9//////////////////////x94DAD/////vyAAQbwuCwz//////z8AAP///z8AQdguCz/8////////////////eP////////wHAAAAAGAHAAAAAAAA///////3/wH/////////////AAAAAAAAAAB/APgAQbgvCwj+//8H/v//BwBB1C8LCv////////////8AQeovCwr/////D/////8PAEGEMAsP////////BwD///////8HAEGoMAsI//////////8AQbwwCwj//////////wBB1DALiQH/////////////3///////////32Te/+vv/////////7/n39////97X/z9//////////////////////////////////////////////////////8//////f//9/////f//9/////f//9/////f/////3////9///3DwAAAAAAAP//////////DwBB+jELDP///wP///8D////AwBBlDILgAQHCAkKCwwGBgYGBgYGBgYGDQYGDgYGBgYGBgYGDxAREgYTBgYGBgYGBgYGBhQVBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGFhcGBgYYBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYZBgYGBhoGBgYGBgYGGwYGBgYGBgYGBgYGHAYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYdBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYeBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgBBgzcLFCQrKysrKysrKwEAVFZWVlZWVlZWAEGqNwufAxgAAAArKysrKysrBysrW1ZWVlZWVlZKVlYFMVAxUDFQMVAxUDFQMVAxUCRQeTFQMVAxOFAxUDFQMVAxUDFQMVAxUE4xAk4NDU4DTgAkbgBOMSZuUU4kUE45FIEbHR1TMVAxUA0xUDFQMVAbUyRQMQJce1x7XHtce1x7FHlce1x7XC0rSQNIA3hcexQAlgoBKygGBgAqBioqKwe7tSseACsHKysrASsrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrASsrKysrKysrKysrKysrKysrKysrKysrKisrKysrKysrKysrKyvNRs0rACUrBwEGAVVWVlZWVlVWVgIkgYGBgYEVgYGBAAArALLRstGy0bLRAADNzAEA19fX19eDgYGBgYGBgYGBgaysrKysrKysrKwcAAAAAAAxUDFQMVAxUDFQMQIAADFQMVAxUDFQMVAxUDFQMVAxUE4xUDFQTjFQMVAxUDFQMVAxUDFQMQKHpoemh6aHpoemh6aHpoemKisrKysrKysrKysrKwAAAFRWVlZWVlZWVlZWVlYAQac7CyFUVlZWVlZWVlZWVlZWDAAMKisrKysrKysrKysrKysHKgEAQf07C3cqKysrKysrKysrKysrKysrKysrKysrKysrKytWVmyBFQArKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysHbANBKytWVlZWVlZWVlZWVlZWVixWKysrKysrKysrKysrKysrKysrKysrAQBBnD0LCAxsAAAAAAAGAEHKPQvoAgYlBiUGJQYlBiUGJQYlBiUGJQYlBiUGJQYlBiUGJQYlBiUGJQYlBiUGJQYlBiUGJQYlVnqeJgYlBiUGJQYlBiUGJQYlBiUGJQYlBiUGJQYlBiUGJQYBKytPVlYsK39WVjkrK1VWVisrT1ZWLCt/VlaBN3Vbe1wrK09WVgKsBAAAOSsrVVZWKytPVlYsKytWVjITgVcAb4F+ydd+LYGBDn45f29XAIGBfhUAfgMrKysrKysrKysrKysHKyQrlysrKysrKysrKyorKysrK1ZWVlZWgIGBgYE5uyorKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrAYGBgYGBgYGBgYGBgYGBgcmsrKysrKysrKysrKysrKzQDQBOMQK0wcHX1yRQMVAxUDFQMVAxUDFQMVAxUDFQMVAxUDFQMVAxUDFQMVDX11PBR9TX19cFKysrKysrKysrKysrBwEAAQBBjcEACx9OMVAxUDFQMVAxUDFQMVANAAAAAAAkUDFQMVAxUDFQAEHOwQALVisrKysrKysrKysreVx7XHtPe1x7XHtce1x7XHtce1x7XHtce1wtKyt5FFx7XC15KlwnXHtce1x7pAAKtFx7XHtPA3g4KysrKysrKysrKysrK08tKysBAEG/wgALAUgAQcnCAAsbKisrKysrKysrKysrKysrKysrKysrKysrKysrAEGFwwALFCsrKysrKysrBwBIVlZWVlZWVlYCAEHQwwALGysrKysrKysrKysrKytVVlZWVlZWVlZWVlZWDgBBisQACxokKysrKysrKysrKysHAFZWVlZWVlZWVlZWVgBB0MQACyckKysrKysrKysrKysrKysrKwcAAAAAVlZWVlZWVlZWVlZWVlZWVlYAQbHFAAsWKisrKysrKysrKytWVlZWVlZWVlZWDgBB58UACxYqKysrKysrKysrK1ZWVlZWVlZWVlYOAEGoxgALFysrKysrKysrKysrVVZWVlZWVlZWVlYOAEGBxwALCAgAAFYBAAA5AEGQxwALvAcBIAAAAOD//wC/HQAA5wIAAHkAAAIkAAABAQAAAP///wAAAAABAgAAAP7//wE5//8AGP//AYf//wDU/v8AwwAAAdIAAAHOAAABzQAAAU8AAAHKAAABywAAAc8AAABhAAAB0wAAAdEAAACjAAAB1QAAAIIAAAHWAAAB2gAAAdkAAAHbAAAAOAAAAwAAAACx//8Bn///Acj//wIoJAAAAAAAAQEAAAD///8AM///ACb//wF+//8BKyoAAV3//wEoKgAAPyoAAT3//wFFAAABRwAAAB8qAAAcKgAAHioAAC7//wAy//8ANv//ADX//wBPpQAAS6UAADH//wAopQAARKUAAC///wAt//8A9ykAAEGlAAD9KQAAK///ACr//wDnKQAAQ6UAACqlAAC7//8AJ///ALn//wAl//8AFaUAABKlAAIkTAAAAAAAASAAAADg//8BAQAAAP///wBUAAABdAAAASYAAAElAAABQAAAAT8AAADa//8A2///AOH//wDA//8Awf//AQgAAADC//8Ax///ANH//wDK//8A+P//AKr//wCw//8ABwAAAIz//wHE//8AoP//Afn//wIacAABAQAAAP///wEgAAAA4P//AVAAAAEPAAAA8f//AAAAAAEwAAAA0P//AQEAAAD///8AAAAAAMALAAFgHAAAAAAAAdCXAAEIAAAA+P//AgWKAAAAAAABQPT/AJ7n/wDCiQAA2+f/AJLn/wCT5/8AnOf/AJ3n/wCk5/8AAAAAADiKAAAEigAA5g4AAQEAAAD///8AAAAAAMX//wFB4v8CHY8AAAgAAAH4//8AAAAAAFYAAAGq//8ASgAAAGQAAACAAAAAcAAAAH4AAAAJAAABtv//Aff//wDb4/8BnP//AZD//wGA//8Bgv//AgWsAAAAAAABEAAAAPD//wEcAAABAQAAAaPi/wFB3/8But//AOT//wILsQABAQAAAP///wEwAAAA0P//AAAAAAEJ1v8BGvH/ARnW/wDV1f8A2NX/AeTV/wED1v8B4dX/AeLV/wHB1f8AAAAAAKDj/wAAAAABAQAAAP///wIMvAAAAAAAAQEAAAD///8BvFr/AaADAAH8df8B2Fr/ADAAAAGxWv8BtVr/Ab9a/wHuWv8B1lr/Aeta/wHQ//8BvVr/Ach1/wAAAAAAMGj/AGD8/wAAAAABIAAAAOD//wAAAAABKAAAANj//wAAAAABQAAAAMD//wAAAAABIAAAAOD//wAAAAABIAAAAOD//wAAAAABIgAAAN7//wBBzc4ACwUGJ1FvdwBB3M4ACxJ8AAB/AAAAAAAAAACDjpKXAKoAQfjOAAsCtMQAQfLPAAsGxskAAADbAEHL0AALDt4AAAAA4QAAAAAAAADkAEHk0AALAecAQbrRAAsB6gBBtdIACwHtAEHM0gALkAMwDDENeA5/D4AQgRGGEokTihOOFI8VkBaTE5QXlRiWGZcamhucGZ0cnh2fHqYfqR+uH7EgsiC3Ib8ixSPII8sj3STyI/Yl9yYgLTouPS8+MD8xQDFDMkQzRTRQNVE2UjdTOFQ5WTpbO1w8YT1jPmU/ZkBoQWlCakBrQ2xEb0JxRXJGdUd9SIJJh0qJS4pMi0yMTZJOnU+eUEVXex18HX0df1iGWYhaiVqKWoxbjlyPXKxdrV6uXq9ewl/MYM1hzmHPYtBj0WTVZdZm12fwaPFp8mrza/Rs9W35bv0t/i3/LVBpUWlSaVNpVGlVaVZpV2lYaVlpWmlbaVxpXWleaV9pggCDAIQAhQCGAIcAiACJAMB1z3aAiYGKgouFjIaNcJ1xnXaed554n3mfeqB7oHyhfaGzorqju6O8pL6lw6LMpNqm26blauqn66fsbvOi+Kj5qPqp+6n8pCawKrErsk6zhAhiumO7ZLxlvWa+bb9uwG/BcMJ+w3/Dfc+N0JTRq9Ks063UsNWx1rLXxNjF2cbaAEHc1QALATwAQejVAAsrAgAAACQAAABJAG4AZABlAHgAIABvAHUAdAAgAG8AZgAgAHIAYQBuAGcAZQBBnNYACwEsAEGo1gALIQIAAAAaAAAAfgBsAGkAYgAvAGEAcgByAGEAeQAuAHQAcwBBzNYACwF8AEHY1gALZQIAAABeAAAARQBsAGUAbQBlAG4AdAAgAHQAeQBwAGUAIABtAHUAcwB0ACAAYgBlACAAbgB1AGwAbABhAGIAbABlACAAaQBmACAAYQByAHIAYQB5ACAAaQBzACAAaABvAGwAZQB5AEHM1wALASwAQdjXAAsjAgAAABwAAABJAG4AdgBhAGwAaQBkACAAbABlAG4AZwB0AGgAQfzXAAsBPABBiNgACy0CAAAAJgAAAH4AbABpAGIALwBhAHIAcgBhAHkAYgB1AGYAZgBlAHIALgB0AHMAQbzYAAsBPABByNgACy0CAAAAJgAAAH4AbABpAGIALwBzAHQAYQB0AGkAYwBhAHIAcgBhAHkALgB0AHMAQfzYAAsBPABBiNkACysCAAAAJAAAAH4AbABpAGIALwB0AHkAcABlAGQAYQByAHIAYQB5AC4AdABzAEG82QALATwAQcjZAAsxAgAAACoAAABPAGIAagBlAGMAdAAgAGEAbAByAGUAYQBkAHkAIABwAGkAbgBuAGUAZABBnNoACwE8AEGo2gALLwIAAAAoAAAATwBiAGoAZQBjAHQAIABpAHMAIABuAG8AdAAgAHAAaQBuAG4AZQBkAEGA2wALIQgAAAAgAAAAIAAAACAAAAAAAAAAQgAAAAJBAABBAAAAZA==";
    t = null;
    SHA256_K = [
      1116352408,
      1899447441,
      3049323471,
      3921009573,
      961987163,
      1508970993,
      2453635748,
      2870763221,
      3624381080,
      310598401,
      607225278,
      1426881987,
      1925078388,
      2162078206,
      2614888103,
      3248222580,
      3835390401,
      4022224774,
      264347078,
      604807628,
      770255983,
      1249150122,
      1555081692,
      1996064986,
      2554220882,
      2821834349,
      2952996808,
      3210313671,
      3336571891,
      3584528711,
      113926993,
      338241895,
      666307205,
      773529912,
      1294757372,
      1396182291,
      1695183700,
      1986661051,
      2177026350,
      2456956037,
      2730485921,
      2820302411,
      3259730800,
      3345764771,
      3516065817,
      3600352804,
      4094571909,
      275423344,
      430227734,
      506948616,
      659060556,
      883997877,
      958139571,
      1322822218,
      1537002063,
      1747873779,
      1955562222,
      2024104815,
      2227730452,
      2361852424,
      2428436474,
      2756734187,
      3204031479,
      3329325298
    ];
    B64_STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    DEFAULT_WIRE_ALPHABET = "KXpN7W3G9CojEd825gusxeFMOJfYiVhcytIRmDnkTw4rS60HzAlQqZU1bLBaPv-_";
    wireMaps = /* @__PURE__ */ new Map();
    EMBEDDED_WASM_URL = "/makima.dc8eb60bc71271af.wasm";
    EMBEDDED_EXPORTS_RAW = ["_nEwT", "_kgeC", "_iFma", "_EG0j", "_qv4w", "_skyr", "_vcUe", "_4qKw"];
    MAKIMA_WASM_BASE64 = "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";
    KV_WASM_KEY = "1flex:viduki:wasm:v2";
    KV_SESSION_KEY = "1flex:viduki:session:v2";
    MANIFEST_CHECK_TTL_MS = 10 * 60 * 1e3;
    SESSION_TTL_MS = 210 * 1e3;
    activeWasmInstance = null;
    activeExports = null;
    activeWasmUrl = "";
    activeWasmCheckedAt = 0;
    activePepperNonce = null;
    memSession = null;
    inFlightWasmPromise = null;
    inFlightSessionPromise = null;
  }
});

// providers/1flex/vidy.ts
function mix32(e) {
  e >>>= 0;
  e ^= e >>> 16;
  e = Math.imul(e, 2246822507) >>> 0;
  e ^= e >>> 13;
  e = Math.imul(e, 3266489909) >>> 0;
  return (e ^= e >>> 16) >>> 0;
}
function rotl32(e, t2) {
  e >>>= 0;
  t2 &= 31;
  return t2 === 0 ? e >>> 0 : (e << t2 | e >>> 32 - t2) >>> 0;
}
function base64UrlToBytes(payload) {
  const b64 = payload.replace(/-/g, "+").replace(/_/g, "/").padEnd(4 * Math.ceil(payload.length / 4), "=");
  if (typeof atob === "function") {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(b64, "base64"));
}
function decryptVidyPayload(payload, seed, mediaId) {
  const buf = base64UrlToBytes(payload);
  let S;
  let acc;
  if (isOddTri(seed.length)) {
    S = Array(256);
    for (let i = 0; i < 256; i++) S[i] = i;
    let a2 = 0;
    for (let i = 0; i < 256; i++) {
      a2 = a2 + S[i] + seed.charCodeAt(i % seed.length) & 255;
      const tmp = S[i];
      S[i] = S[a2];
      S[a2] = tmp;
    }
    let h = 1732584193;
    for (let i = 0; i < seed.length; i++) {
      h = rotl32((h ^ Math.imul(seed.charCodeAt(i), K_TABLE[i & 15])) >>> 0, 5);
    }
    acc = mix32(h);
  } else {
    S = Array(61);
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
    }
    let x = mix32(mix32(h) ^ mix32(mediaId >>> 0 ^ 2654435769)) >>> 0;
    for (let i = 0; i < 8; i++) {
      if (isEvenTri(i)) {
        const k = x % 61;
        x = rotl32(x + 2654435769 >>> 0, 7 + (i & 7));
        S[k] = (x ^ mix32(x)) >>> 0;
        x = mix32(x + k >>> 0);
      } else {
        S[i] = K_TABLE[i & 15];
      }
    }
    acc = mix32(2779096485 ^ x) >>> 0;
  }
  const key = new Uint8Array(buf.length);
  for (let i = 0, n = 0; i < buf.length; ) {
    const d = acc % 61;
    const r = 0 - Number(d in S);
    const iv = S[d] >>> 0;
    const rhs = (iv ^ Math.imul(2654435769, n + 1) >>> 0) >>> 0;
    const w = (acc ^ rhs) >>> 0 | (acc & rhs & r) >>> 0;
    acc = mix32(
      ((rotl32(w + acc >>> 0, d & 31) ^ rotl32(acc, Math.imul(d, 7) & 31)) >>> 0) + 2654435769 >>> 0
    );
    S[d] = acc >>> 0;
    n++;
    key[i++] = acc & 255;
    if (i < buf.length) key[i++] = acc >>> 8 & 255;
    if (i < buf.length) key[i++] = acc >>> 16 & 255;
    if (i < buf.length) key[i++] = acc >>> 24 & 255;
  }
  for (let i = 0; i < buf.length; i++) buf[i] ^= key[i];
  for (let i = 0; i < MAGIC_PREFIX.length; i++) {
    if (buf[i] !== MAGIC_PREFIX[i]) {
      throw new Error("Vidy decrypt failed: bad seed");
    }
  }
  const jsonStr = decodeUtf82(buf.subarray(MAGIC_PREFIX.length));
  return JSON.parse(jsonStr);
}
function decodeUtf82(bytes) {
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder("utf-8").decode(bytes);
  }
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("utf8");
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return decodeURIComponent(escape(binary));
}
function parseQuality(label) {
  const match = String(label || "").match(/(2160|1080|720|480|360)/);
  if (match) return match[1];
  return "1080";
}
function getVidySeed(tmdbId, axios, kvStore, signal) {
  return __async(this, null, function* () {
    const now = Date.now();
    const mem = memSeedCache.get(tmdbId);
    if (mem && mem.expiresAt > now) {
      return mem.seed;
    }
    try {
      if (kvStore && typeof kvStore.get === "function") {
        const stored = yield kvStore.get(`${SEED_CACHE_PREFIX}${tmdbId}`);
        if (stored && stored.seed && stored.expiresAt > now) {
          memSeedCache.set(tmdbId, stored);
          return stored.seed;
        }
      }
    } catch (e) {
    }
    const pending = inFlightSeeds.get(tmdbId);
    if (pending) return pending;
    const promise = axios.get(`${WE_API}/seed?mediaId=${tmdbId}`, {
      signal,
      timeout: 4e3,
      headers: VIDY_API_HEADERS,
      validateStatus: () => true
    }).then((res) => __async(null, null, function* () {
      var _a, _b;
      if ((res == null ? void 0 : res.status) !== 200 || !((_a = res.data) == null ? void 0 : _a.seed)) return void 0;
      const ttlMs = Number((_b = res.data) == null ? void 0 : _b.ttlMs) || 3e4;
      const record = {
        seed: String(res.data.seed),
        expiresAt: Date.now() + Math.max(Math.min(ttlMs, 12e4) - 5e3, 1e4)
      };
      memSeedCache.set(tmdbId, record);
      try {
        if (kvStore && typeof kvStore.set === "function") {
          yield kvStore.set(`${SEED_CACHE_PREFIX}${tmdbId}`, record);
        }
      } catch (e) {
      }
      return record.seed;
    })).catch(() => void 0).finally(() => {
      inFlightSeeds.delete(tmdbId);
    });
    inFlightSeeds.set(tmdbId, promise);
    return promise;
  });
}
function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function extractVidyStreams(_0) {
  return __async(this, arguments, function* ({
    tmdbId,
    season,
    episode,
    isMovie,
    title,
    year,
    imdbId,
    dbBase,
    axios,
    kvStore,
    signal
  }) {
    const mediaIdNum = Number(tmdbId);
    if (!Number.isFinite(mediaIdNum)) return { streams: [], subtitles: [] };
    try {
      const metaPromise = title && year && imdbId ? Promise.resolve({ title, year, imdbId }) : axios.get(
        `${dbBase}/${isMovie ? "movie" : "tv"}/${tmdbId}?append_to_response=external_ids`,
        {
          signal,
          timeout: 2500,
          headers: {
            Referer: "https://www.1flow.st/",
            Origin: "https://www.1flow.st"
          }
        }
      ).then((res) => {
        var _a;
        const d = res.data || {};
        const date = d.release_date || d.first_air_date || "";
        return {
          title: title || d.title || d.name || d.original_title || "",
          year: year || (date ? String(date).slice(0, 4) : ""),
          imdbId: imdbId || d.imdb_id || ((_a = d.external_ids) == null ? void 0 : _a.imdb_id) || ""
        };
      }).catch(() => ({
        title: title || "",
        year: year || "",
        imdbId: imdbId || ""
      }));
      const seedPromise = getVidySeed(tmdbId, axios, kvStore, signal);
      const [meta, seed] = yield Promise.all([metaPromise, seedPromise]);
      if (!seed) return { streams: [], subtitles: [] };
      const params = {
        title: encodeURIComponent(meta.title || ""),
        mediaType: isMovie ? "movie" : "tv",
        year: meta.year || "",
        episodeId: Number(episode || 1),
        seasonId: Number(season || 1),
        tmdbId: mediaIdNum,
        imdbId: meta.imdbId || "",
        seed
      };
      const cityResults = yield Promise.all(
        VIDY_CITIES.map((city) => __async(null, null, function* () {
          try {
            const res = yield axios.get(`${WE_API}/${city}/sources`, {
              params,
              headers: VIDY_API_HEADERS,
              signal,
              timeout: 4500,
              validateStatus: () => true
            });
            if (res.status !== 200 || typeof res.data !== "string") return null;
            const decoded = decryptVidyPayload(res.data, seed, mediaIdNum);
            return { city, decoded };
          } catch (e) {
            return null;
          }
        }))
      );
      const streams = [];
      const subtitles = [];
      const seenUrls = /* @__PURE__ */ new Set();
      const seenSubUris = /* @__PURE__ */ new Set();
      for (const item of cityResults) {
        if (!(item == null ? void 0 : item.decoded)) continue;
        const sources = Array.isArray(item.decoded.sources) ? item.decoded.sources : [];
        for (const src of sources) {
          if (!(src == null ? void 0 : src.url) || seenUrls.has(src.url)) continue;
          seenUrls.add(src.url);
          const qLabel = src.quality ? ` (${src.quality})` : "";
          const isMp4 = src.url.includes(".mp4") || src.url.includes(".mkv");
          const isMpd = src.url.includes(".mpd");
          streams.push({
            server: `1Flex - ${cap(item.city)}${qLabel}`,
            link: src.url,
            type: isMpd ? "mpd" : isMp4 ? "mp4" : "m3u8",
            quality: parseQuality(src.quality),
            headers: VIDY_PLAY_HEADERS
          });
        }
        if (Array.isArray(item.decoded.subtitles)) {
          for (const sub of item.decoded.subtitles) {
            const uri = (sub == null ? void 0 : sub.url) || (sub == null ? void 0 : sub.file);
            if (!uri || seenSubUris.has(uri) || uri.includes("api.playhq.net/sub")) {
              continue;
            }
            seenSubUris.add(uri);
            const isSrt = /\.srt(\?|$)/i.test(uri);
            subtitles.push({
              title: sub.lang || sub.label || "Unknown",
              language: sub.lang || sub.label || "en",
              type: isSrt ? "application/x-subrip" : "text/vtt",
              uri
            });
          }
        }
      }
      return { streams, subtitles };
    } catch (e) {
      return { streams: [], subtitles: [] };
    }
  });
}
var WE_API, VIDY_API_HEADERS, VIDY_PLAY_HEADERS, K_TABLE, MAGIC_PREFIX, isEvenTri, isOddTri, VIDY_CITIES, SEED_CACHE_PREFIX, memSeedCache, inFlightSeeds;
var init_vidy = __esm({
  "providers/1flex/vidy.ts"() {
    "use strict";
    WE_API = "https://api.wecollege.net";
    VIDY_API_HEADERS = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:154.0) Gecko/20100101 Firefox/154.0",
      Accept: "*/*",
      "Accept-Language": "en-US,en;q=0.9",
      "Sec-GPC": "1",
      "Sec-Fetch-Dest": "empty",
      "Sec-Fetch-Mode": "cors",
      "Sec-Fetch-Site": "cross-site",
      Priority: "u=0",
      Referer: "https://www.vidy.st/",
      Origin: "https://www.vidy.st"
    };
    VIDY_PLAY_HEADERS = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:154.0) Gecko/20100101 Firefox/154.0",
      Referer: "https://vidy.st/",
      Origin: "https://vidy.st"
    };
    K_TABLE = [
      1116352408,
      1899447441,
      3049323471,
      3921009573,
      961987163,
      1508970993,
      2453635748,
      2870763221,
      3624381080,
      310598401,
      607225278,
      1426881987,
      1925078388,
      2162078206,
      2614888103,
      3248222580
    ];
    MAGIC_PREFIX = [109, 118, 109, 49];
    isEvenTri = (e) => (e * (e + 1) & 1) === 0;
    isOddTri = (e) => (e * (e + 1) & 1) === 1;
    VIDY_CITIES = [
      "miami",
      "boise",
      "chicago",
      "vegas",
      "reno",
      "oakland",
      "seattle",
      "phoenix",
      "austin",
      "dallas",
      "delhi"
    ];
    SEED_CACHE_PREFIX = "1flex:vidy:seed:";
    memSeedCache = /* @__PURE__ */ new Map();
    inFlightSeeds = /* @__PURE__ */ new Map();
  }
});

// providers/1flex/probe.ts
function resolveUrl(base, rel) {
  if (/^https?:\/\//i.test(rel)) return rel;
  if (rel.startsWith("//")) {
    const protoMatch = base.match(/^(https?:)/i);
    return `${protoMatch ? protoMatch[1] : "https:"}${rel}`;
  }
  try {
    return new URL(rel, base).toString();
  } catch (e) {
    const originMatch = base.match(/^(https?:\/\/[^/]+)/i);
    const origin = originMatch ? originMatch[1] : "";
    if (rel.startsWith("/")) return `${origin}${rel}`;
    const cleanBase = base.split(/[?#]/)[0];
    const dir = cleanBase.slice(0, cleanBase.lastIndexOf("/") + 1);
    const cleanRel = rel.startsWith("./") ? rel.slice(2) : rel;
    return `${dir}${cleanRel}`;
  }
}
function isBinaryLike(raw) {
  if (!raw || typeof raw !== "object") return false;
  if (typeof ArrayBuffer !== "undefined") {
    if (raw instanceof ArrayBuffer) return true;
    if (typeof ArrayBuffer.isView === "function" && ArrayBuffer.isView(raw)) {
      return true;
    }
  }
  return Array.isArray(raw);
}
function parseJsonSafe(raw) {
  if (raw && typeof raw === "object") {
    return isBinaryLike(raw) ? null : raw;
  }
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("{")) return null;
  try {
    const parsed = JSON.parse(trimmed);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    return null;
  }
}
function inferStreamType(url, fallback) {
  if (/\.m3u8(\?|$)/i.test(url)) return "m3u8";
  if (/\.mpd(\?|$)/i.test(url)) return "mpd";
  if (DIRECT_VIDEO_EXT_RE.test(url)) return "mp4";
  return fallback;
}
function isOkStatus(status) {
  return status >= 200 && status < 400;
}
function probeSingleStream(stream, axios, signal, depth = 0) {
  return __async(this, null, function* () {
    var _a;
    if (!(stream == null ? void 0 : stream.link)) return null;
    const isDirectCandidate = stream.type === "mp4" || DIRECT_VIDEO_EXT_RE.test(stream.link);
    const reqHeaders = isDirectCandidate ? __spreadValues(__spreadValues({}, stream.headers || {}), RANGE_HEADERS) : __spreadValues({}, stream.headers || {});
    try {
      const res = yield axios.get(stream.link, __spreadValues({
        headers: reqHeaders,
        timeout: PROBE_TIMEOUT_MS,
        signal,
        validateStatus: () => true
      }, isDirectCandidate ? {} : { responseType: "text" }));
      if (!res || !isOkStatus(res.status)) {
        return null;
      }
      const contentType = String(((_a = res.headers) == null ? void 0 : _a["content-type"]) || "").toLowerCase();
      const json = contentType.includes("json") || typeof res.data === "object" && res.data !== null || typeof res.data === "string" && res.data.trimStart().startsWith("{") ? parseJsonSafe(res.data) : null;
      if (json) {
        const unwrappedUrl = typeof json.url === "string" ? json.url.trim() : "";
        if (depth < 1 && /^https?:\/\//i.test(unwrappedUrl)) {
          return probeSingleStream(
            __spreadProps(__spreadValues({}, stream), {
              link: unwrappedUrl,
              type: inferStreamType(unwrappedUrl, stream.type)
            }),
            axios,
            signal,
            depth + 1
          );
        }
        return null;
      }
      const body = typeof res.data === "string" ? res.data : "";
      const looksPlaylist = body.includes("#EXTM3U");
      if (body.includes("<MPD")) {
        return __spreadProps(__spreadValues({}, stream), { type: "mpd" });
      }
      if (stream.type === "m3u8" || looksPlaylist) {
        if (!looksPlaylist) return null;
        const lines = body.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0 && !line.startsWith("#"));
        if (lines.length === 0) return null;
        const isMaster = body.includes("#EXT-X-STREAM-INF");
        const nextUrl = resolveUrl(stream.link, lines[0]);
        const step2Headers = isMaster ? __spreadValues({}, stream.headers || {}) : __spreadValues(__spreadValues({}, stream.headers || {}), SEG_RANGE_HEADERS);
        const res2 = yield axios.get(nextUrl, {
          headers: step2Headers,
          timeout: PROBE_TIMEOUT_MS,
          signal,
          validateStatus: () => true,
          responseType: isMaster ? "text" : "arraybuffer"
        });
        if (!res2 || !isOkStatus(res2.status)) {
          return null;
        }
        if (isMaster) {
          const subBody = typeof res2.data === "string" ? res2.data : "";
          if (!subBody.includes("#EXTM3U")) return null;
        }
        return __spreadProps(__spreadValues({}, stream), { type: "m3u8" });
      }
      if (contentType.includes("text/html") || body.trimStart().startsWith("<")) {
        return null;
      }
      return stream;
    } catch (e) {
      return null;
    }
  });
}
function verifyStreams(streams, axios, signal) {
  return __async(this, null, function* () {
    if (!streams.length) return [];
    const deduped = [];
    const seen = /* @__PURE__ */ new Set();
    for (const s of streams) {
      if (!(s == null ? void 0 : s.link) || seen.has(s.link)) continue;
      seen.add(s.link);
      deduped.push(s);
    }
    const verified = yield Promise.all(
      deduped.map((s) => probeSingleStream(s, axios, signal))
    );
    return verified.filter((s) => s !== null);
  });
}
var PROBE_TIMEOUT_MS, DIRECT_VIDEO_EXT_RE, RANGE_HEADERS, SEG_RANGE_HEADERS;
var init_probe = __esm({
  "providers/1flex/probe.ts"() {
    "use strict";
    PROBE_TIMEOUT_MS = 3500;
    DIRECT_VIDEO_EXT_RE = /\.(mp4|mkv|webm|mov|avi)(\?|$)/i;
    RANGE_HEADERS = { Range: "bytes=0-4095" };
    SEG_RANGE_HEADERS = { Range: "bytes=0-1023" };
  }
});

// providers/1flex/stream.ts
var stream_exports = {};
__export(stream_exports, {
  getStream: () => getStream
});
function parseStreamLink(link, defaultType) {
  try {
    if (link.startsWith("{")) {
      const parsed = JSON.parse(link);
      return {
        id: String(parsed.id || parsed.tmdbId || ""),
        type: parsed.type || defaultType,
        season: parsed.season ? Number(parsed.season) : void 0,
        episode: parsed.episode ? Number(parsed.episode) : void 0,
        title: parsed.title,
        year: parsed.year ? String(parsed.year).slice(0, 4) : void 0,
        imdbId: parsed.imdbId
      };
    }
    const u = new URL(link);
    let id = u.searchParams.get("id") || u.searchParams.get("tmdbId") || "";
    let type = u.searchParams.get("type") || defaultType;
    let season = u.searchParams.get("season") ? Number(u.searchParams.get("season")) : void 0;
    let episode = u.searchParams.get("episode") ? Number(u.searchParams.get("episode")) : void 0;
    if (!id && u.pathname) {
      const parts = u.pathname.split("/").filter(Boolean);
      if (parts[0] === "movie" || parts[0] === "tv") {
        type = parts[0];
        id = parts[1] || "";
        if (parts[2]) season = Number(parts[2]);
        if (parts[3]) episode = Number(parts[3]);
      } else if (parts.length > 0) {
        id = parts[parts.length - 1];
      }
    }
    return { id, type, season, episode };
  } catch (e) {
    const idMatch = link.match(/(?:id|tmdbId)=([^&]+)/);
    const typeMatch = link.match(/type=([^&]+)/);
    const sMatch = link.match(/season=([^&]+)/);
    const eMatch = link.match(/episode=([^&]+)/);
    const pathMatch = link.match(/\/(movie|tv)\/(\d+)(?:\/(\d+)\/(\d+))?/);
    return {
      id: idMatch ? idMatch[1] : pathMatch ? pathMatch[2] : link,
      type: typeMatch ? typeMatch[1] : pathMatch ? pathMatch[1] : defaultType,
      season: sMatch ? Number(sMatch[1]) : pathMatch && pathMatch[3] ? Number(pathMatch[3]) : void 0,
      episode: eMatch ? Number(eMatch[1]) : pathMatch && pathMatch[4] ? Number(pathMatch[4]) : void 0
    };
  }
}
var CORE_BASE, DB_BASE3, getStream;
var init_stream = __esm({
  "providers/1flex/stream.ts"() {
    "use strict";
    init_crypto();
    init_vidy();
    init_probe();
    CORE_BASE = "https://core.vidzee.wtf";
    DB_BASE3 = "https://db.1flow.st";
    getStream = function(_0) {
      return __async(this, arguments, function* ({
        link,
        type,
        signal,
        providerContext,
        isDownload
      }) {
        const { axios, kvStore } = providerContext;
        const parsed = parseStreamLink(link, type);
        const tmdbId = parsed.id;
        const isMovie = parsed.type === "movie";
        const season = parsed.season || 1;
        const episode = parsed.episode || 1;
        if (!tmdbId) return [];
        const headers = __spreadProps(__spreadValues({}, providerContext.commonHeaders), {
          Referer: "https://player.vidzee.wtf/",
          Origin: "https://player.vidzee.wtf",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        });
        const subsEndpoint = isMovie ? `${CORE_BASE}/subs/movie/${tmdbId}` : `${CORE_BASE}/subs/tv/${tmdbId}/${season}/${episode}`;
        const subsPromise = axios.get(subsEndpoint, { signal, timeout: 2500, headers, validateStatus: () => true }).then((res) => {
          if (Array.isArray(res == null ? void 0 : res.data)) {
            return res.data.filter((sub) => sub == null ? void 0 : sub.file).map((sub) => ({
              title: sub.label || "Unknown",
              language: sub.label || "en",
              type: /\.srt(\?|$)/i.test(String(sub.file)) ? "application/x-subrip" : "text/vtt",
              uri: sub.file
            }));
          }
          return [];
        }).catch(() => []);
        const vidyPromise = extractVidyStreams({
          tmdbId,
          season: Number(season),
          episode: Number(episode),
          isMovie,
          title: parsed.title,
          year: parsed.year,
          imdbId: parsed.imdbId,
          dbBase: DB_BASE3,
          axios,
          kvStore,
          signal
        }).then((res) => __async(null, null, function* () {
          return {
            streams: yield verifyStreams(res.streams, axios, signal),
            subtitles: res.subtitles
          };
        })).catch(() => ({ streams: [], subtitles: [] }));
        const vidukiPromise = extractVidukiStreams({
          tmdbId,
          season: Number(season),
          episode: Number(episode),
          isMovie,
          axios,
          kvStore,
          signal
        }).then(
          (vStreams) => vStreams.map((v) => ({
            server: v.server,
            link: v.url,
            type: v.type,
            quality: v.quality,
            headers: v.headers
          }))
        ).then((streams) => verifyStreams(streams, axios, signal)).catch(() => []);
        const vidzeeServers = [
          { id: "peak", name: "1Flex - Peak (1080p)" },
          { id: "dcloud", name: "1Flex - Dcloud (1080p)" }
        ];
        const fetchVidzeeServerStream = (s) => __async(null, null, function* () {
          var _a, _b;
          try {
            const streamEndpoint = isMovie ? `${CORE_BASE}/streams/movie/${tmdbId}?s=${s.id}&e=1` : `${CORE_BASE}/streams/tv/${tmdbId}/${season}/${episode}?s=${s.id}&e=1`;
            const res = yield axios.get(streamEndpoint, {
              signal,
              timeout: 3500,
              headers,
              validateStatus: () => true
            });
            if (res.status !== 200 || !res.data) return null;
            let streamUrl = (_a = res.data) == null ? void 0 : _a.url;
            const encrypted = (_b = res.data) == null ? void 0 : _b.c;
            if (!streamUrl && encrypted) {
              const decrypted = yield decryptStreamPayload(encrypted);
              if (decrypted == null ? void 0 : decrypted.url) streamUrl = decrypted.url;
            }
            if (streamUrl) {
              return {
                server: s.name,
                link: streamUrl,
                type: streamUrl.includes(".mp4") || streamUrl.includes(".mkv") ? "mp4" : "m3u8",
                quality: "1080",
                headers: {
                  Referer: "https://player.vidzee.wtf/",
                  Origin: "https://player.vidzee.wtf",
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
                }
              };
            }
          } catch (e) {
          }
          return null;
        });
        const vidzeePromise = Promise.all(
          vidzeeServers.map((s) => fetchVidzeeServerStream(s))
        ).then((res) => res.filter((s) => s !== null)).then((streams) => verifyStreams(streams, axios, signal)).catch(() => []);
        const [vidyResult, vidukiStreams, vidzeeStreams] = yield Promise.all([
          vidyPromise,
          vidukiPromise,
          vidzeePromise
        ]);
        const combined = [];
        const seenLinks = /* @__PURE__ */ new Set();
        for (const s of [...vidyResult.streams, ...vidukiStreams, ...vidzeeStreams]) {
          if (!(s == null ? void 0 : s.link) || seenLinks.has(s.link)) continue;
          seenLinks.add(s.link);
          combined.push(s);
        }
        if (combined.length === 0) return [];
        const subsTimeout = new Promise((resolve) => {
          if (typeof setTimeout === "function") {
            setTimeout(() => resolve([]), 600);
          } else {
            resolve([]);
          }
        });
        const extraSubs = yield Promise.race([subsPromise, subsTimeout]).catch(
          () => []
        );
        const mergedSubs = [];
        const seenSubUris = /* @__PURE__ */ new Set();
        for (const sub of [...vidyResult.subtitles, ...extraSubs]) {
          if (!(sub == null ? void 0 : sub.uri) || seenSubUris.has(sub.uri)) continue;
          seenSubUris.add(sub.uri);
          mergedSubs.push(sub);
        }
        return combined.map((s) => __spreadProps(__spreadValues({}, s), {
          subtitles: s.subtitles && s.subtitles.length > 0 ? s.subtitles : mergedSubs.length > 0 ? mergedSubs : void 0
        }));
      });
    };
  }
});

// providers/1flex/episodes.ts
var episodes_exports = {};
__export(episodes_exports, {
  getEpisodes: () => getEpisodes
});
function parseEpisodeUrl(url) {
  try {
    if (url.startsWith("{")) {
      const parsed = JSON.parse(url);
      return {
        id: String(parsed.id),
        season: Number(parsed.season) || 1,
        title: parsed.title,
        year: parsed.year,
        imdbId: parsed.imdbId
      };
    }
    const u = new URL(url);
    const id = u.searchParams.get("id") || "";
    const season = Number(u.searchParams.get("season")) || 1;
    return { id, season };
  } catch (e) {
    const idMatch = url.match(/id=([^&]+)/);
    const seasonMatch = url.match(/season=([^&]+)/);
    return {
      id: idMatch ? idMatch[1] : url,
      season: seasonMatch ? Number(seasonMatch[1]) : 1
    };
  }
}
var DB_BASE4, getEpisodes;
var init_episodes = __esm({
  "providers/1flex/episodes.ts"() {
    "use strict";
    init_tracking();
    DB_BASE4 = "https://db.1flow.st";
    getEpisodes = function(_0) {
      return __async(this, arguments, function* ({
        url,
        providerContext
      }) {
        var _a;
        const { axios } = providerContext;
        const { id, season, title, year, imdbId } = parseEpisodeUrl(url);
        const endpoint = `${DB_BASE4}/tv/${id}/season/${season}`;
        const response = yield axios.get(endpoint, {
          headers: __spreadProps(__spreadValues({}, providerContext.commonHeaders), {
            Referer: "https://www.1flow.st/",
            Origin: "https://www.1flow.st"
          })
        });
        const episodes = ((_a = response.data) == null ? void 0 : _a.episodes) || [];
        const validSeason = toValidSeason(season);
        return episodes.map((ep) => {
          const validEpisode = toValidEpisode(ep.episode_number);
          return __spreadProps(__spreadValues(__spreadValues({}, validSeason !== void 0 ? { seasonNumber: validSeason } : {}), validEpisode !== void 0 ? { episodeNumber: validEpisode } : {}), {
            title: `Episode ${ep.episode_number}: ${ep.name || ""}`.trim(),
            link: JSON.stringify(__spreadValues(__spreadValues(__spreadValues({
              id: String(id),
              season: Number(season),
              episode: Number(ep.episode_number),
              type: "tv"
            }, title ? { title } : {}), year ? { year } : {}), imdbId ? { imdbId } : {})),
            id: String(ep.id || `${id}-${season}-${ep.episode_number}`),
            description: ep.overview || void 0,
            image: ep.still_path ? `https://image.tmdb.org/t/p/w500${ep.still_path}` : void 0
          });
        });
      });
    };
  }
});

// providers/1flex/1flex.entry.js
Object.assign(exports, (init_catalog(), __toCommonJS(catalog_exports)));
Object.assign(exports, (init_posts(), __toCommonJS(posts_exports)));
Object.assign(exports, (init_meta(), __toCommonJS(meta_exports)));
Object.assign(exports, (init_stream(), __toCommonJS(stream_exports)));
Object.assign(exports, (init_episodes(), __toCommonJS(episodes_exports)));
