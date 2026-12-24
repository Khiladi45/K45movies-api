var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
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

// providers/hiAnime/catalog.ts
var catalog_exports = {};
__export(catalog_exports, {
  catalog: () => catalog,
  genres: () => genres
});
var catalog, genres;
var init_catalog = __esm({
  "providers/hiAnime/catalog.ts"() {
    "use strict";
    catalog = [
      {
        title: "Recent",
        filter: "/home"
      },
      {
        title: "Top Airing",
        filter: "/home"
      },
      {
        title: "Most Popular",
        filter: "/most-popular"
      },
      {
        title: "Most Favorited",
        filter: "/most-popular"
      }
    ];
    genres = [];
  }
});

// providers/getBaseUrl.ts
function getCache() {
  var _a;
  const state = typeof providerGlobal !== "undefined" && providerGlobal ? providerGlobal : globalThis;
  (_a = state.__vegaProviderBaseUrlCache__) != null ? _a : state.__vegaProviderBaseUrlCache__ = { expiresAt: 0 };
  return state.__vegaProviderBaseUrlCache__;
}
function fetchProviderUrls() {
  return __async(this, null, function* () {
    const cache = getCache();
    if (cache.data && Date.now() < cache.expiresAt) {
      return cache.data;
    }
    if (cache.request) {
      return cache.request;
    }
    const request = fetch(urlsEndpoint).then((response) => __async(null, null, function* () {
      if (!response.ok) {
        throw new Error(`URL configuration request failed: ${response.status}`);
      }
      const data = yield response.json();
      console.log("Fetched provider URL configuration");
      cache.data = data;
      cache.expiresAt = Date.now() + cacheTtl;
      return data;
    })).catch((error) => {
      if (cache.data) {
        console.warn("Using stale provider URL configuration", error);
        return cache.data;
      }
      throw error;
    }).finally(() => {
      cache.request = void 0;
    });
    Object.defineProperty(cache, "request", {
      configurable: true,
      enumerable: false,
      value: request,
      writable: true
    });
    return request;
  });
}
var urlsEndpoint, cacheTtl, getBaseUrl;
var init_getBaseUrl = __esm({
  "providers/getBaseUrl.ts"() {
    "use strict";
    urlsEndpoint = "https://raw.githubusercontent.com/Khiladi45/K45movies-api/main/urls.json";
    cacheTtl = 60 * 60 * 1e3;
    getBaseUrl = (providerValue) => __async(null, null, function* () {
      var _a, _b;
      try {
        const providerUrls = yield fetchProviderUrls();
        return (_b = (_a = providerUrls[providerValue]) == null ? void 0 : _a.url) != null ? _b : "";
      } catch (error) {
        console.error(`Error fetching baseUrl: ${providerValue}`, error);
        throw error;
      }
    });
  }
});

// providers/hiAnime/posts.ts
var posts_exports = {};
__export(posts_exports, {
  getPosts: () => getPosts,
  getSearchPosts: () => getSearchPosts
});
function posts(_0) {
  return __async(this, arguments, function* ({
    url,
    signal,
    providerContext
  }) {
    try {
      const res = yield providerContext.axios.get(url, { signal, headers: providerContext.commonHeaders });
      const $ = providerContext.cheerio.load(res.data || "");
      const catalog2 = [];
      $(".flw-item").each((_, el) => {
        const card = $(el);
        const a = card.find(".film-poster-ahref[href]").first();
        const title = card.find(".film-name").first().text().trim() || a.attr("title") || "";
        const link = a.attr("href") || "";
        const image = card.find("img").first().attr("src") || card.find("img").first().attr("data-src") || "";
        if (title && link) catalog2.push({ title, link: new URL(link, url).href, image });
      });
      return catalog2;
    } catch (err) {
      console.error("zoro error ", err);
      return [];
    }
  });
}
var getPosts, getSearchPosts;
var init_posts = __esm({
  "providers/hiAnime/posts.ts"() {
    "use strict";
    init_getBaseUrl();
    getPosts = function(_0) {
      return __async(this, arguments, function* ({
        filter,
        page,
        signal,
        providerContext
      }) {
        const baseUrl = (yield getBaseUrl("consumet").catch(() => "")) || "https://hianime.ba";
        const url = new URL(filter || "/most-popular", `${baseUrl}/`);
        if (page > 1) url.searchParams.set("page", String(page));
        return posts({ url: url.href, signal, providerContext });
      });
    };
    getSearchPosts = function(_0) {
      return __async(this, arguments, function* ({
        searchQuery,
        page,
        signal,
        providerContext
      }) {
        const baseUrl = (yield getBaseUrl("consumet").catch(() => "")) || "https://hianime.ba";
        return posts({ url: `${baseUrl}/search?keyword=${encodeURIComponent(searchQuery)}&page=${page}`, signal, providerContext });
      });
    };
  }
});

// providers/hiAnime/meta.ts
var meta_exports = {};
__export(meta_exports, {
  getMeta: () => getMeta
});
var getMeta;
var init_meta = __esm({
  "providers/hiAnime/meta.ts"() {
    "use strict";
    init_getBaseUrl();
    getMeta = function(_0) {
      return __async(this, arguments, function* ({
        link,
        providerContext
      }) {
        try {
          const baseUrl = (yield getBaseUrl("consumet").catch(() => "")) || "https://hianime.ba";
          const url = new URL(link, `${baseUrl}/`).href;
          const res = yield providerContext.axios.get(url, { headers: providerContext.commonHeaders });
          const $ = providerContext.cheerio.load(res.data || "");
          const title = $("h1").first().text().trim() || $("meta[property='og:title']").attr("content") || "Anime";
          const image = $(".film-poster-img").first().attr("src") || $("meta[property='og:image']").attr("content") || "";
          const meta = {
            title,
            synopsis: $(".film-description,.description,.film-text").first().text().trim() || $("meta[name='description']").attr("content") || "",
            image,
            tags: ["Anime"],
            imdbId: "",
            type: "series"
          };
          const linkList = [];
          const subLinks = [];
          $(".ss-list a[href], .episodes-list a[href], a.ep-item[href]").each((_, el) => {
            const ep = $(el).text().trim() || `Episode ${subLinks.length + 1}`;
            const href = $(el).attr("href");
            if (href) subLinks.push({ title: ep, link: new URL(href, url).href });
          });
          linkList.push({
            title: meta.title + " (Sub)",
            directLinks: subLinks
          });
          if (subLinks.length === 0) subLinks.push({ title: "Watch", link: url });
          return __spreadProps(__spreadValues({}, meta), {
            linkList
          });
        } catch (err) {
          console.error(err);
          return {
            title: "",
            synopsis: "",
            image: "",
            imdbId: "",
            type: "movie",
            linkList: []
          };
        }
      });
    };
  }
});

// providers/hiAnime/stream.ts
var stream_exports = {};
__export(stream_exports, {
  getStream: () => getStream
});
var getStream;
var init_stream = __esm({
  "providers/hiAnime/stream.ts"() {
    "use strict";
    init_getBaseUrl();
    getStream = function(_0) {
      return __async(this, arguments, function* ({
        link: id,
        providerContext
      }) {
        try {
          const baseUrl = ((yield getBaseUrl("consumet").catch(() => "")) || "https://hianime.ba").replace(/\/+$/, "");
          const streamUrl = typeof id === "string" && /^https?:\/\//i.test(id) ? id : `${baseUrl}/watch/${id}`;
          return [{ server: "HiAnime", link: streamUrl, type: "iframe", headers: { Referer: `${baseUrl}/` } }];
        } catch (err) {
          console.error(err);
          return [];
        }
      });
    };
  }
});

// providers/hiAnime/hiAnime.entry.js
Object.assign(exports, (init_catalog(), __toCommonJS(catalog_exports)));
Object.assign(exports, (init_posts(), __toCommonJS(posts_exports)));
Object.assign(exports, (init_meta(), __toCommonJS(meta_exports)));
Object.assign(exports, (init_stream(), __toCommonJS(stream_exports)));
