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

// providers/liveM3u.ts
function parseM3u(text) {
  const lines = String(text || "").split(/\r?\n/).map((line) => line.trim());
  const out = [];
  let extinf = "";
  for (const line of lines) {
    if (!line) continue;
    if (/^#EXTINF\s*:/i.test(line)) {
      extinf = line;
      continue;
    }
    if (line.startsWith("#") || !/^https?:\/\//i.test(line)) continue;
    let fallbackTitle = "Live Channel";
    try {
      fallbackTitle = new URL(line).hostname;
    } catch (e) {
    }
    const title = extinfTitle(extinf) || fallbackTitle;
    out.push({
      title: title || "Live Channel",
      link: line,
      image: attribute(extinf, "tvg-logo"),
      tag: attribute(extinf, "group-title") || "Live TV",
      aspectRatio: 16 / 9,
      isLive: true
    });
    extinf = "";
  }
  return out;
}
function requestPlaylist(source2, ctx, signal) {
  return __async(this, null, function* () {
    var _a, _b, _c;
    const response = yield ctx.axios.get(source2, {
      signal,
      timeout: 15e3,
      maxRedirects: 5,
      headers: __spreadValues(__spreadValues({}, DEFAULT_HEADERS), ctx.commonHeaders || {}),
      validateStatus: (status) => status >= 200 && status < 400
    });
    const body = typeof response.data === "string" ? response.data : String(response.data || "");
    const contentType = String(((_a = response.headers) == null ? void 0 : _a["content-type"]) || ((_b = response.headers) == null ? void 0 : _b["Content-Type"]) || "");
    if (isHtml(body, contentType)) throw new Error("HTML/anti-bot response from " + source2);
    if (isM3u(body)) return body;
    const redirected = (_c = body.trim().match(/^https?:\/\/\S+$/i)) == null ? void 0 : _c[0];
    if (redirected && redirected !== source2) return requestPlaylist(redirected, ctx, signal);
    throw new Error("Response is not an #EXTM3U playlist from " + source2);
  });
}
function load(source2, ctx, signal) {
  return __async(this, null, function* () {
    const candidates = [...new Set([source2.url, ...source2.fallback || []].filter(Boolean))];
    for (const candidate of candidates) {
      try {
        const posts = parseM3u(yield requestPlaylist(candidate, ctx, signal));
        if (posts.length) return posts;
        console.warn("[" + source2.name + "] playlist parsed but contained no channels: " + candidate);
      } catch (error) {
        console.warn("[" + source2.name + "] playlist candidate failed: " + candidate, (error == null ? void 0 : error.message) || error);
      }
    }
    console.error("[" + source2.name + "] all playlist candidates failed");
    return [];
  });
}
function makeCatalog(_source) {
  return [{ title: "Live Channels", filter: "live" }];
}
function makePosts(source2) {
  return (_0) => __async(null, [_0], function* ({ signal, providerContext }) {
    return (yield load(source2, providerContext, signal)).slice(0, 500).map(encodePost);
  });
}
function makeSearch(source2) {
  return (_0) => __async(null, [_0], function* ({ searchQuery, signal, providerContext }) {
    const query = searchQuery.trim().toLowerCase();
    return (yield load(source2, providerContext, signal)).filter((post) => !query || post.title.toLowerCase().includes(query)).slice(0, 100).map(encodePost);
  });
}
function getMeta(_0) {
  return __async(this, arguments, function* ({ link }) {
    let item;
    try {
      item = JSON.parse(link);
    } catch (e) {
      item = { title: "Live", link };
    }
    return {
      title: item.title || "Live Channel",
      image: item.image || "",
      synopsis: "Live channel",
      imdbId: "",
      type: "live",
      linkList: [{ title: "Live", directLinks: [{ title: "Watch", link: item.link, type: "movie" }] }]
    };
  });
}
function getStream(_0) {
  return __async(this, arguments, function* ({ link, providerContext }) {
    try {
      const item = (() => {
        try {
          return JSON.parse(link);
        } catch (e) {
          return { title: "Live", link };
        }
      })();
      if (!item.link || !/^https?:\/\//i.test(item.link)) {
        console.warn("[liveM3u] invalid stream URL");
        return [];
      }
      const type = /\.mpd(?:$|[?#])/i.test(item.link) ? "mpd" : /\.m3u8(?:$|[?#])/i.test(item.link) ? "m3u8" : "mp4";
      let referer = "";
      try {
        referer = new URL(item.link).origin + "/";
      } catch (e) {
      }
      return [{ server: item.title || "Live", link: item.link, type, headers: __spreadProps(__spreadValues({}, providerContext.commonHeaders || {}), { Referer: referer }) }];
    } catch (error) {
      console.warn("[liveM3u] stream resolution failed:", (error == null ? void 0 : error.message) || error);
      return [];
    }
  });
}
function getEpisodes() {
  return __async(this, null, function* () {
    return [];
  });
}
var DEFAULT_HEADERS, isHtml, isM3u, attribute, extinfTitle, encodePost;
var init_liveM3u = __esm({
  "providers/liveM3u.ts"() {
    "use strict";
    DEFAULT_HEADERS = {
      Accept: "application/x-mpegURL, audio/mpegurl, text/plain, */*",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
    };
    isHtml = (body, contentType) => /text\/html/i.test(contentType || "") || /^\s*(?:<!doctype\s+html|<html[\s>]|<head[\s>]|<body[\s>])/i.test(body);
    isM3u = (body) => /^\s*#EXTM3U\b/i.test(body);
    attribute = (line, name) => {
      var _a, _b;
      const quoted = line.match(new RegExp("(?:^|\\s)" + name + `\\s*=\\s*["']([^"']*)["']`, "i"));
      if (quoted) return quoted[1].trim();
      return ((_b = (_a = line.match(new RegExp("(?:^|\\s)" + name + "\\s*=\\s*([^\\s,]+)", "i"))) == null ? void 0 : _a[1]) == null ? void 0 : _b.trim()) || "";
    };
    extinfTitle = (line) => {
      let quote = "";
      for (let index = 0; index < line.length; index++) {
        const char = line[index];
        if ((char === '"' || char === "'") && (!quote || quote === char)) {
          quote = quote ? "" : char;
        } else if (char === "," && !quote) {
          return line.slice(index + 1).trim();
        }
      }
      return "";
    };
    encodePost = (post) => __spreadProps(__spreadValues({}, post), { link: JSON.stringify({ title: post.title, link: post.link, image: post.image }) });
  }
});

// providers/Sportzx/catalog.ts
var catalog_exports = {};
__export(catalog_exports, {
  catalog: () => catalog,
  genres: () => genres
});
var catalog, genres;
var init_catalog = __esm({
  "providers/Sportzx/catalog.ts"() {
    "use strict";
    init_liveM3u();
    catalog = makeCatalog({
      name: "SportzX",
      url: "https://rc.sxcce.dpdns.org/url/sportzx",
      fallback: [
        "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/in.m3u",
        "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/us.m3u",
        "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8"
      ]
    });
    genres = [];
  }
});

// providers/Sportzx/posts.ts
var posts_exports = {};
__export(posts_exports, {
  getPosts: () => getPosts,
  getSearchPosts: () => getSearchPosts
});
var source, getPosts, getSearchPosts;
var init_posts = __esm({
  "providers/Sportzx/posts.ts"() {
    "use strict";
    init_liveM3u();
    source = {
      name: "SportzX",
      url: "https://rc.sxcce.dpdns.org/url/sportzx",
      fallback: [
        "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/in.m3u",
        "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/us.m3u",
        "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8"
      ]
    };
    getPosts = makePosts(source);
    getSearchPosts = makeSearch(source);
  }
});

// providers/Sportzx/meta.ts
var meta_exports = {};
__export(meta_exports, {
  getMeta: () => getMeta
});
var init_meta = __esm({
  "providers/Sportzx/meta.ts"() {
    "use strict";
    init_liveM3u();
  }
});

// providers/Sportzx/stream.ts
var stream_exports = {};
__export(stream_exports, {
  getStream: () => getStream
});
var init_stream = __esm({
  "providers/Sportzx/stream.ts"() {
    "use strict";
    init_liveM3u();
  }
});

// providers/Sportzx/episodes.ts
var episodes_exports = {};
__export(episodes_exports, {
  getEpisodes: () => getEpisodes
});
var init_episodes = __esm({
  "providers/Sportzx/episodes.ts"() {
    "use strict";
    init_liveM3u();
  }
});

// providers/Sportzx/Sportzx.entry.js
Object.assign(exports, (init_catalog(), __toCommonJS(catalog_exports)));
Object.assign(exports, (init_posts(), __toCommonJS(posts_exports)));
Object.assign(exports, (init_meta(), __toCommonJS(meta_exports)));
Object.assign(exports, (init_stream(), __toCommonJS(stream_exports)));
Object.assign(exports, (init_episodes(), __toCommonJS(episodes_exports)));
