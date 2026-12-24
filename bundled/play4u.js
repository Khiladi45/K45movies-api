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

// providers/play4u/catalog.ts
var catalog_exports = {};
__export(catalog_exports, {
  catalog: () => catalog,
  genres: () => genres
});
var catalog, genres;
var init_catalog = __esm({
  "providers/play4u/catalog.ts"() {
    "use strict";
    catalog = [
      { title: "Latest", filter: "?cat=latest" },
      { title: "Movies", filter: "?type=movie" },
      { title: "Series", filter: "?type=series" }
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

// providers/play4u/posts.ts
var posts_exports = {};
__export(posts_exports, {
  getPosts: () => getPosts,
  getSearchPosts: () => getSearchPosts
});
function getPosts(_0) {
  return __async(this, arguments, function* ({ filter = "", page = 1, signal, providerContext }) {
    const root = yield base();
    const suffix = filter || "?cat=latest";
    const url = `${root}/${suffix.replace(/^\//, "")}${page > 1 ? `${suffix.includes("?") ? "&" : "?"}page=${page}` : ""}`;
    return parse(url, root, signal, providerContext);
  });
}
function getSearchPosts(_0) {
  return __async(this, arguments, function* ({ searchQuery, page = 1, signal, providerContext }) {
    const root = yield base();
    return parse(`${root}/?q=${encodeURIComponent(searchQuery)}&page=${page}`, root, signal, providerContext);
  });
}
function parse(url, root, signal, ctx) {
  return __async(this, null, function* () {
    const res = yield ctx.axios.get(url, { signal, headers: __spreadProps(__spreadValues({}, ctx.commonHeaders), { Referer: `${root}/` }) });
    const $ = ctx.cheerio.load(res.data || "");
    const out = [];
    $("article.poster-card").each((_, el) => {
      var _a;
      const card = $(el);
      const a = card.find("a.poster-link[href]").first();
      const href = a.attr("href");
      const title = card.attr("data-title") || a.attr("aria-label") || card.find("img").attr("alt") || "";
      const image = card.find("img").first().attr("src") || card.find("img").first().attr("data-src") || "";
      if (href && title) out.push({ title: title.trim(), link: new URL(href, root).href, image, tag: (_a = card.attr("data-quality")) == null ? void 0 : _a.toUpperCase() });
    });
    return out;
  });
}
var base;
var init_posts = __esm({
  "providers/play4u/posts.ts"() {
    "use strict";
    init_getBaseUrl();
    base = () => __async(null, null, function* () {
      return (yield getBaseUrl("play4u").catch(() => "")) || "https://play4u.org";
    });
  }
});

// providers/play4u/meta.ts
var meta_exports = {};
__export(meta_exports, {
  getMeta: () => getMeta
});
function getMeta(_0) {
  return __async(this, arguments, function* ({ link, providerContext }) {
    var _a;
    const root = (yield getBaseUrl("play4u").catch(() => "")) || "https://play4u.org";
    const url = new URL(link, `${root}/`).href;
    const res = yield providerContext.axios.get(url, { headers: __spreadProps(__spreadValues({}, providerContext.commonHeaders), { Referer: `${root}/` }) });
    const $ = providerContext.cheerio.load(res.data || "");
    const title = $("h1").first().text().trim() || $("meta[property='og:title']").attr("content") || "Play4u";
    const image = $("meta[property='og:image']").attr("content") || $("article img").first().attr("src") || "";
    const synopsis = $("meta[name='description']").attr("content") || $(".synopsis,.overview,.description").first().text().trim() || "";
    const isSeries = /\/series\//i.test(url);
    const video = $("a[href*='/video/']").first().attr("href") || $("video source").first().attr("src") || $("iframe").first().attr("src") || "";
    const links = isSeries ? [{ title: "Season 1", episodesLink: url }] : video ? [{ title: "Play4u", quality: "HD", directLinks: [{ title: "Watch", link: new URL(video, url).href, type: "movie" }] }] : [{ title: "Play4u", directLinks: [{ title: "Watch", link: url, type: "movie" }] }];
    return { title, image, poster: image, synopsis, imdbId: ((_a = url.match(/tt\d+/)) == null ? void 0 : _a[0]) || "", type: isSeries ? "series" : "movie", linkList: links, webUrl: url };
  });
}
var init_meta = __esm({
  "providers/play4u/meta.ts"() {
    "use strict";
    init_getBaseUrl();
  }
});

// providers/1tamilmv/utils.ts
var unpackPacked, playerSourceFrom;
var init_utils = __esm({
  "providers/1tamilmv/utils.ts"() {
    "use strict";
    unpackPacked = (html) => {
      const evalIdx = html.indexOf("eval(function(p,a,c,k");
      if (evalIdx < 0) return null;
      const startIdx = html.indexOf("}('", evalIdx);
      if (startIdx < 0) return null;
      const tailRe = /',(\d+),(\d+),'([^']*)'\.split\('\|'\)/g;
      tailRe.lastIndex = startIdx;
      const tail = tailRe.exec(html);
      if (!tail || tail.index <= startIdx) return null;
      const payload = html.slice(startIdx + 3, tail.index);
      const radix = Number(tail[1]);
      const count = Number(tail[2]);
      if (radix < 2 || radix > 36 || count > 2048 || payload.length > 128e3) return null;
      const words = tail[3].split("|");
      let result = payload;
      for (let i = count - 1; i >= 0; i--) {
        const token = i.toString(radix);
        if (!words[i]) continue;
        result = result.replace(new RegExp(`\\b${token}\\b`, "g"), () => words[i]);
      }
      return result;
    };
    playerSourceFrom = (unpacked) => {
      const file = unpacked.match(/(?:file|src)\s*:\s*["']([^"']*(?:\.m3u8|\.mp4|\.mkv)[^"']*)["']/i);
      return file ? file[1] : null;
    };
  }
});

// providers/play4u/stream.ts
var stream_exports = {};
__export(stream_exports, {
  getStream: () => getStream
});
function scriptSources(html) {
  const values = /* @__PURE__ */ new Set();
  const add = (value) => {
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
function getStream(_0) {
  return __async(this, arguments, function* ({
    link,
    signal,
    providerContext
  }) {
    const { axios, cheerio, commonHeaders } = providerContext;
    const request = (url, referer) => axios.get(url, {
      signal,
      timeout: 15e3,
      headers: __spreadProps(__spreadValues({}, commonHeaders), { Referer: referer })
    });
    try {
      const page = yield request(link, link);
      const html = typeof page.data === "string" ? page.data : String(page.data || "");
      const $ = cheerio.load(html);
      const out = [];
      const seen = /* @__PURE__ */ new Set();
      const addMedia = (src, referer, server) => {
        const value = absolute(src, referer);
        if (!/^https?:\/\//i.test(value) || seen.has(value)) return;
        seen.add(value);
        out.push({ server, link: value, type: mediaType(value), headers: __spreadProps(__spreadValues({}, commonHeaders), { Referer: referer }) });
      };
      $("video source[src], video[src], source[src]").each((_i, el) => {
        addMedia($(el).attr("src") || "", link, "Play4u");
      });
      const iframeUrls = [];
      $("iframe[src], iframe[data-src], [data-iframe]").each((_i, el) => {
        const src = $(el).attr("src") || $(el).attr("data-src") || $(el).attr("data-iframe") || "";
        if (src) iframeUrls.push(absolute(src, link));
      });
      const primaryIframe = iframeUrls[0];
      for (const src of scriptSources(html)) addMedia(src, link, "Play4u");
      for (const iframe of iframeUrls.slice(0, 3)) {
        try {
          const iframeResponse = yield request(iframe, link);
          const iframeHtml = typeof iframeResponse.data === "string" ? iframeResponse.data : String(iframeResponse.data || "");
          const iframe$ = cheerio.load(iframeHtml);
          iframe$("video source[src], video[src], source[src]").each((_i, el) => {
            addMedia(iframe$(el).attr("src") || "", iframe, "Play4u Embed");
          });
          for (const src of scriptSources(iframeHtml)) addMedia(src, iframe, "Play4u Embed");
        } catch (error) {
          console.warn("[play4u] iframe resolution failed:", (error == null ? void 0 : error.message) || error);
        }
      }
      if (out.length) return out;
      const fallback = primaryIframe || link;
      console.warn("[play4u] no direct media found; returning iframe fallback", fallback);
      return [{ server: "Play4u Embed", link: fallback, type: "iframe", headers: __spreadProps(__spreadValues({}, commonHeaders), { Referer: link }) }];
    } catch (error) {
      console.warn("[play4u] stream extraction failed; returning iframe fallback:", (error == null ? void 0 : error.message) || error);
      return [{ server: "Play4u Embed", link, type: "iframe", headers: __spreadProps(__spreadValues({}, commonHeaders), { Referer: link }) }];
    }
  });
}
var absolute, mediaType;
var init_stream = __esm({
  "providers/play4u/stream.ts"() {
    "use strict";
    init_utils();
    absolute = (value, base2) => {
      try {
        return new URL(value, base2).href;
      } catch (e) {
        return value;
      }
    };
    mediaType = (url) => {
      const clean = url.split("?")[0].toLowerCase();
      if (clean.endsWith(".m3u8")) return "m3u8";
      if (clean.endsWith(".mpd")) return "mpd";
      return "mp4";
    };
  }
});

// providers/play4u/episodes.ts
var episodes_exports = {};
__export(episodes_exports, {
  getEpisodes: () => getEpisodes
});
function getEpisodes(_0) {
  return __async(this, arguments, function* ({ url, providerContext }) {
    const res = yield providerContext.axios.get(url);
    const $ = providerContext.cheerio.load(res.data || "");
    const out = [];
    $("a[href*='/series/'][href*='/ep-'], a[href*='/video/'], a.episode[href]").each((_, el) => {
      const href = $(el).attr("href");
      if (href) out.push({ title: $(el).text().trim() || `Episode ${out.length + 1}`, link: new URL(href, url).href });
    });
    return out;
  });
}
var init_episodes = __esm({
  "providers/play4u/episodes.ts"() {
    "use strict";
  }
});

// providers/play4u/play4u.entry.js
Object.assign(exports, (init_catalog(), __toCommonJS(catalog_exports)));
Object.assign(exports, (init_posts(), __toCommonJS(posts_exports)));
Object.assign(exports, (init_meta(), __toCommonJS(meta_exports)));
Object.assign(exports, (init_stream(), __toCommonJS(stream_exports)));
Object.assign(exports, (init_episodes(), __toCommonJS(episodes_exports)));
