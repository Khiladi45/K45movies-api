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

// providers/uhd/catalog.ts
var catalog_exports = {};
__export(catalog_exports, {
  catalog: () => catalog,
  genres: () => genres
});
var catalog, genres;
var init_catalog = __esm({
  "providers/uhd/catalog.ts"() {
    "use strict";
    catalog = [
      {
        title: "Latest",
        filter: ""
      },
      {
        title: "Web Series",
        filter: "/web-series"
      },
      {
        title: "Movies",
        filter: "/movies"
      },
      {
        title: "4K HDR",
        filter: "/4k-hdr"
      },
      {
        title: "4K HEVC",
        filter: "/2160p-hevc"
      },
      {
        title: "HD 10bit",
        filter: "/1080p-10bit"
      },
      {
        title: "English Movies",
        filter: "/movies/english-movies"
      },
      {
        title: "Dual Audio",
        filter: "/movies/dual-audio-movies"
      },
      {
        title: "IMAX",
        filter: "/imax"
      }
    ];
    genres = [
      {
        title: "4K HEVC",
        filter: "/2160p-hevc"
      },
      {
        title: "HD 10bit",
        filter: "/1080p-10bit"
      },
      {
        title: "English Movies",
        filter: "/movies/english-movies"
      },
      {
        title: "Dual Audio",
        filter: "/movies/dual-audio-movies"
      },
      {
        title: "IMAX",
        filter: "/imax"
      }
    ];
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

// providers/providerErrors.ts
function getErrorMessage(error) {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  try {
    return JSON.stringify(error);
  } catch (e) {
    return String(error);
  }
}
function throwProviderError(provider, operation, error) {
  var _a, _b;
  const response = error == null ? void 0 : error.response;
  const status = response == null ? void 0 : response.status;
  const statusText = response == null ? void 0 : response.statusText;
  const url = ((_a = response == null ? void 0 : response.config) == null ? void 0 : _a.url) || ((_b = error == null ? void 0 : error.config) == null ? void 0 : _b.url);
  const details = [
    status ? `HTTP ${status}${statusText ? ` ${statusText}` : ""}` : "",
    url ? `URL ${url}` : "",
    getErrorMessage(error)
  ].filter(Boolean);
  throw new Error(`${provider} ${operation} failed: ${details.join(" | ")}`);
}
var init_providerErrors = __esm({
  "providers/providerErrors.ts"() {
    "use strict";
  }
});

// providers/uhd/posts.ts
var posts_exports = {};
__export(posts_exports, {
  getPosts: () => getPosts,
  getSearchPosts: () => getSearchPosts
});
function getWithWAF(url, axios, openWebView, headers) {
  return __async(this, null, function* () {
    var _a;
    const baseUrl = url.split("/").slice(0, 3).join("/");
    try {
      return yield axios.get(url, { headers: __spreadProps(__spreadValues({}, headers), { Referer: baseUrl }) });
    } catch (error) {
      if (((_a = error.response) == null ? void 0 : _a.status) === 403 && openWebView) {
        console.log(`WAF detected (403) for ${url}, using solver...`);
        const wafResult = yield openWebView(baseUrl, {
          title: "Solve the captcha below and click done",
          description: "Required to bypass anti-bot protection.",
          headers: __spreadProps(__spreadValues({}, headers), { Referer: baseUrl }),
          waitForCookie: "cf_clearance",
          force: true
        });
        return yield axios.get(url, {
          headers: __spreadProps(__spreadValues({}, headers), { Referer: baseUrl, Cookie: wafResult.cookie })
        });
      }
      throw error;
    }
  });
}
function posts(baseURL, url, signal, providerContext, operation) {
  return __async(this, null, function* () {
    try {
      const { axios, cheerio, openWebView, commonHeaders } = providerContext;
      const res = yield getWithWAF(url, axios, openWebView, commonHeaders);
      const html = res.data;
      const $ = cheerio.load(html);
      const uhdCatalog = [];
      $(".gridlove-posts").find(".layout-masonry").each((index, element) => {
        const title = $(element).find("a").attr("title");
        const link = $(element).find("a").attr("href");
        const image = $(element).find("a").find("img").attr("src");
        if (title && link && image) {
          const postUrl = new URL(link, `${baseURL}/`);
          uhdCatalog.push({
            title: title.replace("Download", "").trim(),
            link: `${postUrl.pathname}${postUrl.search}${postUrl.hash}`,
            image
          });
        }
      });
      return uhdCatalog;
    } catch (err) {
      throwProviderError("UHDMovies", operation, err);
    }
  });
}
var getPosts, getSearchPosts;
var init_posts = __esm({
  "providers/uhd/posts.ts"() {
    "use strict";
    init_getBaseUrl();
    init_providerErrors();
    getPosts = (_0) => __async(null, [_0], function* ({
      filter,
      page,
      // providerValue,
      signal,
      providerContext
    }) {
      const baseUrl = yield getBaseUrl("UhdMovies");
      const url = page === 1 ? `${baseUrl}/${filter}/` : `${baseUrl + filter}/page/${page}/`;
      console.log("url", url);
      return posts(baseUrl, url, signal, providerContext, "posts");
    });
    getSearchPosts = (_0) => __async(null, [_0], function* ({
      searchQuery,
      page,
      // providerValue,
      signal,
      providerContext
    }) {
      const baseUrl = yield getBaseUrl("UhdMovies");
      const url = `${baseUrl}/search/${searchQuery}/page/${page}/`;
      return posts(baseUrl, url, signal, providerContext, "search posts");
    });
  }
});

// providers/uhd/meta.ts
var meta_exports = {};
__export(meta_exports, {
  getMeta: () => getMeta
});
function getWithWAF2(url, axios, openWebView, headers) {
  return __async(this, null, function* () {
    var _a;
    const baseUrl = url.split("/").slice(0, 3).join("/");
    try {
      return yield axios.get(url, { headers: __spreadProps(__spreadValues({}, headers), { Referer: baseUrl }) });
    } catch (error) {
      if (((_a = error.response) == null ? void 0 : _a.status) === 403 && openWebView) {
        console.log(`WAF detected (403) for ${url}, using solver...`);
        const wafResult = yield openWebView(baseUrl, {
          title: "Solve the captcha below and click done",
          description: "Required to bypass anti-bot protection.",
          headers: __spreadProps(__spreadValues({}, headers), { Referer: baseUrl }),
          waitForCookie: "cf_clearance",
          force: true
        });
        return yield axios.get(url, {
          headers: __spreadProps(__spreadValues({}, headers), { Referer: baseUrl, Cookie: wafResult.cookie })
        });
      }
      throw error;
    }
  });
}
var getMeta;
var init_meta = __esm({
  "providers/uhd/meta.ts"() {
    "use strict";
    init_getBaseUrl();
    init_providerErrors();
    getMeta = function(_0) {
      return __async(this, arguments, function* ({
        link,
        providerContext
      }) {
        try {
          const { axios, cheerio, openWebView, commonHeaders } = providerContext;
          const baseUrl = yield getBaseUrl("UhdMovies");
          const url = new URL(link, `${baseUrl}/`).href;
          const res = yield getWithWAF2(url, axios, openWebView, commonHeaders);
          const html = yield res.data;
          const $ = cheerio.load(html);
          const rawTitle = $("h2:first").text() || $("h1.entry-title").text() || $("title").text().split("-")[0].trim() || "";
          const image = $("h2").siblings().find("img").attr("src") || $(".entry-content img").first().attr("src") || "";
          const episodes = [];
          const isJunkText = (t) => {
            const lower = t.toLowerCase().trim();
            return !lower || lower === "\xA0" || lower.includes("here you can download") || lower.includes("we do not host") || lower.includes("join telegram");
          };
          const isJunkLink = (title, link2) => {
            const lower = title.toLowerCase().trim();
            if (lower.includes("zip")) return true;
            if (lower === "3d movies" || lower === "4k hdr" || lower === "4k 2160p" || lower === "1080p x264 uhd" || lower === "1080p 60fps" || lower === "1080p x265 10bit") {
              return true;
            }
            return false;
          };
          $(".mks_separator, p:contains('mks_separator')").each((_, element) => {
            $(element).nextUntil(".mks_separator").each((_2, el) => {
              const sectionTitle = $(el).text().replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
              if (isJunkText(sectionTitle)) return;
              const episodesList = [];
              $(el).next("p").find("a").each((_3, a) => {
                const aTitle = $(a).text().replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
                const aLink = $(a).attr("href");
                if (aTitle && aLink && !isJunkLink(aTitle, aLink)) {
                  episodesList.push({ title: aTitle, link: aLink });
                }
              });
              if (sectionTitle && episodesList.length > 0) {
                episodes.push({
                  title: sectionTitle,
                  directLinks: episodesList
                });
              }
            });
          });
          if (episodes.length === 0) {
            $("hr").each((_, element) => {
              $(element).nextUntil("hr").each((_2, el) => {
                const sectionTitle = $(el).text().replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
                if (isJunkText(sectionTitle)) return;
                const episodesList = [];
                $(el).next("p").find("a").each((_3, a) => {
                  const aTitle = $(a).text().replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
                  const aLink = $(a).attr("href");
                  if (aTitle && aLink && !isJunkLink(aTitle, aLink)) {
                    episodesList.push({ title: aTitle, link: aLink });
                  }
                });
                if (sectionTitle && episodesList.length > 0) {
                  episodes.push({
                    title: sectionTitle,
                    directLinks: episodesList
                  });
                }
              });
            });
          }
          const cleanTitle = rawTitle.replace(/^Download\s+/i, "").replace(/\s+Esubs.*$/i, "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
          const isSeries = rawTitle.toLowerCase().includes("season") || rawTitle.toLowerCase().includes("series") || episodes.some(
            (e) => {
              var _a;
              return (_a = e.directLinks) == null ? void 0 : _a.some(
                (d) => d.title.toLowerCase().includes("episode") || d.title.toLowerCase().includes("ep ") || /e\d+/i.test(d.title)
              );
            }
          );
          return {
            title: cleanTitle || rawTitle,
            image,
            imdbId: "",
            synopsis: cleanTitle || rawTitle,
            type: isSeries ? "series" : "movie",
            linkList: episodes,
            webUrl: url
          };
        } catch (error) {
          throwProviderError("UHDMovies", "metadata", error);
        }
      });
    };
  }
});

// providers/extractors/gofile.ts
function getOrFetchGenerateWT(axios) {
  return __async(this, null, function* () {
    const now = Date.now();
    if (cachedGenerateWT && now - cachedWTTime < 3 * 60 * 60 * 1e3) {
      return cachedGenerateWT;
    }
    try {
      const res = yield axios.get("https://gofile.io/js/wt.obf.js", {
        headers: {
          "User-Agent": GOFILE_USER_AGENT,
          Referer: "https://gofile.io/"
        }
      });
      const code = res.data;
      const runner = new Function(
        "navigator",
        "window",
        "document",
        "location",
        `${code}
return generateWT;`
      );
      const fakeNav = {
        userAgent: GOFILE_USER_AGENT,
        language: GOFILE_LANGUAGE
      };
      const fakeWin = {
        navigator: fakeNav,
        location: {
          href: "https://gofile.io/",
          protocol: "https:",
          host: "gofile.io"
        }
      };
      const generateWT = runner(fakeNav, fakeWin, {}, fakeWin.location);
      if (typeof generateWT === "function") {
        cachedGenerateWT = generateWT;
        cachedWTTime = now;
        return generateWT;
      }
    } catch (err) {
      console.warn("gofile: failed to fetch/execute wt.obf.js:", (err == null ? void 0 : err.message) || err);
    }
    return (accountToken) => accountToken;
  });
}
function getOrFetchToken(axios, providerContext) {
  return __async(this, null, function* () {
    var _a, _b;
    if (cachedAccountToken) return cachedAccountToken;
    const kvStore = providerContext == null ? void 0 : providerContext.kvStore;
    try {
      const saved = yield kvStore == null ? void 0 : kvStore.get("gofile_account_token");
      if (saved && typeof saved === "string") {
        cachedAccountToken = saved;
        return saved;
      }
    } catch (e) {
    }
    const accountResponse = yield axios.post(
      `${GOFILE_API}/accounts`,
      {},
      {
        headers: {
          "User-Agent": GOFILE_USER_AGENT,
          Origin: "https://gofile.io",
          Referer: "https://gofile.io/"
        }
      }
    );
    const token = (_b = (_a = accountResponse.data) == null ? void 0 : _a.data) == null ? void 0 : _b.token;
    if (!token) throw new Error("Gofile did not return an account token");
    cachedAccountToken = token;
    try {
      yield kvStore == null ? void 0 : kvStore.set("gofile_account_token", token);
    } catch (e) {
    }
    return token;
  });
}
function findFirstFile(content) {
  var _a;
  if ((content == null ? void 0 : content.type) === "file" && (content == null ? void 0 : content.link)) return content;
  for (const child of Object.values((_a = content == null ? void 0 : content.children) != null ? _a : {})) {
    const file = findFirstFile(child);
    if (file) return file;
  }
  return void 0;
}
function gofileExtractor(id, axios, providerContext) {
  return __async(this, null, function* () {
    var _a, _b, _c, _d, _e, _f, _g;
    try {
      const token = yield getOrFetchToken(axios, providerContext);
      const generateWT = yield getOrFetchGenerateWT(axios);
      const websiteToken = generateWT(token);
      const response = yield axios.get(`${GOFILE_API}/contents/${id}`, {
        params: {
          contentFilter: "",
          page: 1,
          pageSize: 1e3,
          sortField: "name",
          sortDirection: 1
        },
        headers: {
          Accept: "*/*",
          "Accept-Language": `${GOFILE_LANGUAGE},en;q=0.9`,
          Authorization: `Bearer ${token}`,
          Origin: "https://gofile.io",
          Referer: "https://gofile.io/",
          "User-Agent": GOFILE_USER_AGENT,
          "X-BL": GOFILE_LANGUAGE,
          "X-Website-Token": websiteToken
        }
      });
      if (((_a = response.data) == null ? void 0 : _a.status) !== "ok") {
        if (((_b = response.data) == null ? void 0 : _b.status) === "error-auth" || response.status === 401) {
          cachedAccountToken = null;
          try {
            yield (_c = providerContext == null ? void 0 : providerContext.kvStore) == null ? void 0 : _c.delete("gofile_account_token");
          } catch (e) {
          }
        }
        throw new Error(
          `Gofile API returned ${(_e = (_d = response.data) == null ? void 0 : _d.status) != null ? _e : "invalid data"}`
        );
      }
      const file = findFirstFile(response.data.data);
      if (!(file == null ? void 0 : file.link)) throw new Error("No downloadable file found in Gofile response");
      return { link: file.link, token };
    } catch (error) {
      if (((_f = error == null ? void 0 : error.response) == null ? void 0 : _f.status) === 401) {
        cachedAccountToken = null;
        try {
          yield (_g = providerContext == null ? void 0 : providerContext.kvStore) == null ? void 0 : _g.delete("gofile_account_token");
        } catch (e) {
        }
      }
      throwProviderError("Gofile", `extract ${id}`, error);
    }
  });
}
var GOFILE_API, GOFILE_LANGUAGE, GOFILE_USER_AGENT, cachedAccountToken, cachedGenerateWT, cachedWTTime;
var init_gofile = __esm({
  "providers/extractors/gofile.ts"() {
    "use strict";
    init_providerErrors();
    GOFILE_API = "https://api.gofile.io";
    GOFILE_LANGUAGE = "en-US";
    GOFILE_USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
    cachedAccountToken = null;
    cachedGenerateWT = null;
    cachedWTTime = 0;
  }
});

// providers/extractors/hubcloud.ts
function resolveGofileLink(gofileLink, axios, providerContext) {
  return __async(this, null, function* () {
    try {
      const gofileUrl = new URL(gofileLink);
      const id = gofileUrl.pathname.split("/").filter(Boolean).pop();
      if (!id) return null;
      const gfResult = yield gofileExtractor(id, axios, providerContext);
      if (!(gfResult == null ? void 0 : gfResult.link) || !(gfResult == null ? void 0 : gfResult.token)) return null;
      return {
        server: "Gofile",
        link: gfResult.link,
        type: "mkv",
        headers: {
          Referer: "https://gofile.io/",
          Cookie: `accountToken=${gfResult.token}`
        }
      };
    } catch (error) {
      console.log("hubcloudExtractor: resolveGofileLink error:", error);
      return null;
    }
  });
}
function hubcloudExtractor(link, signal, axios, cheerio, headers, providerContext, isDownload, providerValue) {
  return __async(this, null, function* () {
    var _a, _b, _c, _d, _e, _f, _g;
    try {
      headers = __spreadValues({}, headers);
      console.log("hubcloudExtractor", link);
      const baseUrl = link.split("/").slice(0, 3).join("/");
      const streamLinks = [];
      const openWebView = providerContext == null ? void 0 : providerContext.openWebView;
      let vLinkRes;
      try {
        vLinkRes = yield axios(`${link}`, { headers, signal });
      } catch (error) {
        if (((_a = error.response) == null ? void 0 : _a.status) === 403) {
          if (openWebView) {
            console.log(
              `hubcloudExtractor: WAF detected (403) for ${link}, using solver...`
            );
            const cleanHeaders = __spreadProps(__spreadValues({}, headers), { Referer: baseUrl });
            const wafResult = yield openWebView(baseUrl, {
              title: "Solve the captcha below and click done",
              description: "Required to bypass anti-bot protection.",
              headers: cleanHeaders,
              waitForCookie: "cf_clearance",
              force: true
            });
            if (wafResult.userAgent) headers["User-Agent"] = wafResult.userAgent;
            headers["Cookie"] = mergeCookies(headers["Cookie"], wafResult.cookies);
            vLinkRes = yield axios(`${link}`, { headers, signal });
          } else {
            console.log(
              `hubcloudExtractor: 403 Forbidden for ${link}, but openWebView solver is not available!`
            );
            throw error;
          }
        } else {
          throw error;
        }
      }
      const vLinkText = vLinkRes.data;
      const $vLink = cheerio.load(vLinkText);
      const vLinkGofileBtns = $vLink("a[href*='gofile.io']");
      for (const el of vLinkGofileBtns) {
        const gfHref = $vLink(el).attr("href");
        if (gfHref) {
          const gfStream = yield resolveGofileLink(gfHref, axios, providerContext);
          if (gfStream && !streamLinks.some((s) => s.link === gfStream.link)) {
            streamLinks.push(gfStream);
          }
        }
      }
      let vcloudLink = extractUrlFromScript(vLinkText) || $vLink(".fa-file-download.fa-lg").parent().attr("href") || link;
      console.log("vcloudLink", vcloudLink);
      if (vcloudLink == null ? void 0 : vcloudLink.startsWith("/")) {
        vcloudLink = `${baseUrl}${vcloudLink}`;
        console.log("New vcloudLink", vcloudLink);
      }
      if (vcloudLink == null ? void 0 : vcloudLink.includes("gofile.io")) {
        const gfStream = yield resolveGofileLink(vcloudLink, axios, providerContext);
        if (gfStream && !streamLinks.some((s) => s.link === gfStream.link)) {
          streamLinks.push(gfStream);
        }
      }
      let vcloudText = "";
      if (vcloudLink && !vcloudLink.includes("gofile.io") && vcloudLink !== link) {
        try {
          const vcloudRes = yield axios.get(vcloudLink, { headers, signal });
          vcloudText = vcloudRes.data;
        } catch (error) {
          if (((_b = error.response) == null ? void 0 : _b.status) === 403 && openWebView) {
            console.log(
              `hubcloudExtractor: WAF detected (403) for ${vcloudLink}, using solver...`
            );
            const vcloudBaseUrl = vcloudLink.split("/").slice(0, 3).join("/");
            const cleanHeaders2 = __spreadProps(__spreadValues({}, headers), { Referer: vcloudBaseUrl });
            const wafResult = yield openWebView(vcloudBaseUrl, {
              title: "Solve the captcha below and click done",
              description: "Required to bypass anti-bot protection.",
              headers: cleanHeaders2,
              waitForCookie: "cf_clearance",
              force: true
            });
            if (wafResult.userAgent) headers["User-Agent"] = wafResult.userAgent;
            headers["Cookie"] = mergeCookies(headers["Cookie"], wafResult.cookies);
            const retryRes = yield axios.get(vcloudLink, { headers, signal });
            vcloudText = retryRes.data;
          } else {
            throw error;
          }
        }
      }
      const $ = cheerio.load(vcloudText);
      const linkClass = $(".btn-success.btn-lg.h6,.btn-danger,.btn-secondary,.btn,.download-btn,a[href]");
      for (const element of linkClass) {
        const itm = $(element);
        let link2 = itm.attr("href") || itm.attr("data-url") || itm.attr("data-href") || "";
        if (!/^https?:\/\//i.test(link2)) link2 = absoluteHref(link2, vcloudLink || link2);
        switch (true) {
          case (link2 == null ? void 0 : link2.includes("pixeld")):
            console.log("Pixeldrain link found:", link2);
            if (!(link2 == null ? void 0 : link2.includes("api"))) {
              const redirectedPixelDrainUrl = getRedirectedPixelDrainUrl(
                vLinkText,
                vcloudText
              );
              if (redirectedPixelDrainUrl) {
                console.log(
                  "Special case for token negn6f",
                  redirectedPixelDrainUrl
                );
                link2 = redirectedPixelDrainUrl;
              }
              const token = (_c = link2.split("/").pop()) == null ? void 0 : _c.split("?")[0];
              const baseUrl2 = link2.split("/").slice(0, -2).join("/");
              link2 = `${baseUrl2}/api/file/${token}?download`;
            }
            streamLinks.push({ server: "Pixeldrain", link: link2, type: "mkv" });
            break;
          case ((link2 == null ? void 0 : link2.includes(".dev")) && !(link2 == null ? void 0 : link2.includes("/?id="))):
            streamLinks.push({ server: "CF Worker", link: link2, type: "mkv" });
            break;
          case ((link2 == null ? void 0 : link2.includes("hubcloud")) || (link2 == null ? void 0 : link2.includes("/?id="))):
            try {
              let newLink = link2;
              try {
                if (typeof fetch !== "undefined") {
                  const fRes = yield fetch(link2, {
                    headers,
                    signal,
                    redirect: "follow"
                  });
                  if (fRes.url && fRes.url.includes("googleusercontent")) {
                    newLink = fRes.url.split("?link=")[1] || fRes.url;
                  } else if (fRes.url && fRes.url !== link2) {
                    newLink = fRes.url;
                  }
                }
              } catch (e) {
              }
              if (!newLink.includes("googleusercontent")) {
                try {
                  const res1 = yield axios.get(newLink, {
                    headers,
                    signal,
                    maxRedirects: 0,
                    validateStatus: (s) => s >= 200 && s < 400
                  });
                  if ((_d = res1.headers) == null ? void 0 : _d["location"]) {
                    newLink = res1.headers["location"];
                  }
                  if (newLink.includes("googleusercontent")) {
                    newLink = newLink.split("?link=")[1] || newLink;
                  } else if (newLink.includes("http")) {
                    const res2 = yield axios.get(newLink, {
                      headers,
                      signal,
                      maxRedirects: 0,
                      validateStatus: (s) => s >= 200 && s < 400
                    });
                    if ((_e = res2.headers) == null ? void 0 : _e["location"]) {
                      const loc2 = res2.headers["location"];
                      newLink = loc2.includes("?link=") ? loc2.split("?link=")[1] : loc2;
                    }
                  }
                } catch (e) {
                }
              }
              if (newLink.includes("?link=")) {
                newLink = newLink.split("?link=")[1] || newLink;
              }
              streamLinks.push({
                server: "GDrive (download only)",
                link: newLink,
                type: "mkv"
              });
            } catch (error) {
              console.log("hubcloudExtractor error in hubcloud link: ", error);
            }
            break;
          case (link2 == null ? void 0 : link2.includes("gofile.io")):
            try {
              const gfStream = yield resolveGofileLink(link2, axios, providerContext);
              if (gfStream && !streamLinks.some((s) => s.link === gfStream.link)) {
                streamLinks.push(gfStream);
              }
            } catch (error) {
              console.log("hubcloudExtractor error in gofile link: ", error);
            }
            break;
          case (link2 == null ? void 0 : link2.includes("cloudflarestorage")):
            streamLinks.push({ server: "CF Storage", link: link2, type: "mkv" });
            break;
          case ((link2 == null ? void 0 : link2.includes("fastdl")) || (link2 == null ? void 0 : link2.includes("fsl."))):
            streamLinks.push({ server: "FastDl", link: link2, type: "mkv" });
            break;
          case (link2.includes("hubcdn") && !link2.includes("/?id=")):
            streamLinks.push({
              server: "HubCdn",
              link: link2,
              type: "mkv"
            });
            break;
          default:
            if ((link2 == null ? void 0 : link2.includes(".mkv")) || (link2 == null ? void 0 : link2.includes("?token="))) {
              const serverName = "CF Worker";
              streamLinks.push({ server: serverName, link: link2, type: "mkv" });
            }
            break;
        }
      }
      let preferredServer = "auto";
      try {
        const specificKey = providerValue ? `${providerValue}_preferredDownloadServer` : "";
        preferredServer = ((specificKey ? yield (_f = providerContext == null ? void 0 : providerContext.kvStore) == null ? void 0 : _f.get(specificKey) : void 0) || (yield (_g = providerContext == null ? void 0 : providerContext.kvStore) == null ? void 0 : _g.get("preferredDownloadServer")) || "auto").toLowerCase().trim();
      } catch (e) {
      }
      const getPriority = (serverName = "") => {
        const s = serverName.toLowerCase();
        if (isDownload && preferredServer !== "auto" && preferredServer !== "" && s.includes(preferredServer)) {
          return 0;
        }
        if (isDownload) {
          if (s.includes("cf storage") || s.includes("storage") || s.includes("resumable")) return 1;
          if (s.includes("gdrive") || s.includes("google") || s.includes("instant")) return 2;
          if (s.includes("pixeldrain")) return 3;
          if (s.includes("gofile")) return 4;
          if (s.includes("fastdl") || s.includes("fsl")) return 5;
          if (s.includes("hubcdn")) return 6;
          if (s.includes("cf worker") || s.includes("worker") || s.includes("fast cloud")) return 8;
          return 10;
        } else {
          if (s.includes("cf storage") || s.includes("storage")) return 1;
          if (s.includes("cf worker") || s.includes("worker") || s.includes("fast cloud")) return 2;
          if (s.includes("gofile")) return 3;
          if (s.includes("pixeldrain")) return 4;
          if (s.includes("fastdl") || s.includes("fsl")) return 5;
          if (s.includes("hubcdn")) return 6;
          if (s.includes("gdrive") || s.includes("google")) return 7;
          return 10;
        }
      };
      streamLinks.sort((a, b) => getPriority(a.server) - getPriority(b.server));
      if (!streamLinks.length) {
        const fallback = genericCandidates(vcloudText || vLinkText, $, baseUrl)[0] || link;
        console.warn("hubcloudExtractor: no direct stream found; returning iframe fallback", fallback);
        return [{ server: "HubCloud Embed", link: fallback, type: "iframe" }];
      }
      console.log("streamLinks", streamLinks);
      return streamLinks;
    } catch (error) {
      console.warn("hubcloudExtractor failed; returning iframe fallback:", (error == null ? void 0 : error.message) || error);
      return [{ server: "HubCloud Embed", link, type: "iframe" }];
    }
  });
}
var hubcloudDecode, extractUrlFromScript, getPixelDrainUrl, getRedirectedPixelDrainUrl, mergeCookies, absoluteHref, genericCandidates;
var init_hubcloud = __esm({
  "providers/extractors/hubcloud.ts"() {
    "use strict";
    init_gofile();
    hubcloudDecode = function(value) {
      if (value === void 0) {
        return "";
      }
      return atob(value.toString());
    };
    extractUrlFromScript = (html) => {
      var _a, _b, _c;
      const doubleAtobMatch = html.match(
        /(?:var|let|const)\s+\w+\s*=\s*atob\(atob\(['"]([^'"]+)['"]\)\)/
      );
      if (doubleAtobMatch == null ? void 0 : doubleAtobMatch[1]) {
        return atob(atob(doubleAtobMatch[1]));
      }
      const plainMatch = html.match(/var\s+url\s*=\s*['"]([^'"]+)['"]/);
      return hubcloudDecode((_c = (_b = (_a = plainMatch == null ? void 0 : plainMatch[1]) == null ? void 0 : _a.split("r=")) == null ? void 0 : _b[1]) != null ? _c : "") || (plainMatch == null ? void 0 : plainMatch[1]) || "";
    };
    getPixelDrainUrl = (html) => {
      const match = html.match(/var\s+pxl\s*=\s*['"]([^'"]+)['"];?/i);
      return (match == null ? void 0 : match[1]) || "";
    };
    getRedirectedPixelDrainUrl = (...htmlSources) => {
      for (const html of htmlSources) {
        if (!html) {
          continue;
        }
        const redirectedUrl = getPixelDrainUrl(html);
        if (redirectedUrl) {
          return redirectedUrl;
        }
      }
      return "";
    };
    mergeCookies = (current, next) => {
      var _a;
      const values = `${current || ""}; ${next || ""}`.split(";").map((part) => part.trim()).filter(Boolean);
      const seen = /* @__PURE__ */ new Map();
      for (const value of values) {
        const name = (_a = value.split("=", 1)[0]) == null ? void 0 : _a.trim();
        if (name) seen.set(name, value);
      }
      return [...seen.values()].join("; ");
    };
    absoluteHref = (href, base) => {
      try {
        return new URL(href, base).href;
      } catch (e) {
        return href;
      }
    };
    genericCandidates = (html, $, base) => {
      const found = /* @__PURE__ */ new Set();
      $("a[href], button[data-url], [data-href]").each((_i, el) => {
        const value = $(el).attr("href") || $(el).attr("data-url") || $(el).attr("data-href") || "";
        const url = absoluteHref(value, base);
        if (/hubcloud|hubcdn|gdflix|r2\.dev|pixeldrain|gofile|fastdl|cloudflarestorage/i.test(url)) found.add(url);
      });
      const matches = html.match(/https?:\/\/[^"'\s<>]*(?:hubcloud|hubcdn|gdflix|r2\.dev|pixeldrain|gofile|fastdl|cloudflarestorage)[^"'\s<>]*/gi) || [];
      matches.forEach((url) => found.add(url.replace(/&amp;/g, "&")));
      return [...found];
    };
  }
});

// providers/extractors/gdflix.ts
function gdflixExtractor(link, signal, axios, cheerio, headers, providerContext) {
  return __async(this, null, function* () {
    var _a, _b, _c, _d, _e, _f, _g;
    try {
      let wafCookies;
      try {
        yield axios.get(link, { headers, signal });
      } catch (error) {
        if (((_a = error.response) == null ? void 0 : _a.status) === 403 && (providerContext == null ? void 0 : providerContext.openWebView)) {
          console.log("gdflix: WAF detected (403), using solver...");
          const baseUrl = link.split("/").slice(0, 3).join("/");
          const wafResult = yield providerContext.openWebView(link, {
            title: "Solve the captcha below and click done",
            description: "Required to bypass GDFlix anti-bot protection.",
            headers: __spreadProps(__spreadValues({}, headers), { Referer: baseUrl }),
            force: true,
            waitForCookie: "cf_clearance"
          });
          wafCookies = wafResult.cookies;
          if (wafResult.userAgent) headers["User-Agent"] = wafResult.userAgent;
        } else {
          throw error;
        }
      }
      if (wafCookies) {
        headers["Cookie"] = mergeCookies2(headers["Cookie"], wafCookies);
      }
      const streamLinks = [];
      const res = yield axios(`${link}`, { headers, signal });
      console.log("gdflixExtractor", link);
      const data = res.data;
      let $drive = cheerio.load(data);
      if ((_b = $drive("body").attr("onload")) == null ? void 0 : _b.includes("location.replace")) {
        const newLink = (_e = (_d = (_c = $drive("body").attr("onload")) == null ? void 0 : _c.split("location.replace('")) == null ? void 0 : _d[1].split("'")) == null ? void 0 : _e[0];
        console.log("newLink", newLink);
        if (newLink) {
          const newRes = yield axios.get(newLink, { headers, signal });
          $drive = cheerio.load(newRes.data);
        }
      }
      try {
        const baseUrl = link.split("/").slice(0, 3).join("/");
        const resumeDrive = $drive(".btn-secondary").attr("href") || "";
        console.log("resumeDrive", resumeDrive);
        if (resumeDrive.includes("indexbot")) {
          const resumeBotRes = yield axios.get(resumeDrive, { headers });
          const resumeBotToken = resumeBotRes.data.match(
            /formData\.append\('token', '([a-f0-9]+)'\)/
          )[1];
          const resumeBotBody = new FormData();
          resumeBotBody.append("token", resumeBotToken);
          const resumeBotPath = resumeBotRes.data.match(
            /fetch\('\/download\?id=([a-zA-Z0-9\/+]+)'/
          )[1];
          const resumeBotBaseUrl = resumeDrive.split("/download")[0];
          const resumeBotDownload = yield fetch(
            resumeBotBaseUrl + "/download?id=" + resumeBotPath,
            {
              method: "POST",
              body: resumeBotBody,
              headers: {
                Referer: resumeDrive,
                Cookie: "PHPSESSID=7e9658ce7c805dab5bbcea9046f7f308"
              }
            }
          );
          const resumeBotDownloadData = yield resumeBotDownload.json();
          console.log("resumeBotDownloadData", resumeBotDownloadData.url);
          streamLinks.push({
            server: "ResumeBot",
            link: resumeBotDownloadData.url,
            type: "mkv"
          });
        } else {
          const url = absoluteHref2(resumeDrive, baseUrl);
          const resumeDriveRes = yield axios.get(url, { headers });
          const resumeDriveHtml = resumeDriveRes.data;
          const $resumeDrive = cheerio.load(resumeDriveHtml);
          const resumeLink = $resumeDrive(".btn-success,.btn-danger,.btn-primary,a[href*='pixeldrain'],a[href*='r2.dev']").first().attr("href");
          if (resumeLink) {
            streamLinks.push({
              server: "ResumeCloud",
              link: resumeLink,
              type: "mkv"
            });
          }
        }
      } catch (err) {
        console.log("Resume link not found");
      }
      try {
        const seed = $drive(".btn-danger").attr("href") || "";
        if (seed && seed.startsWith("http")) {
          if (seed.includes("url=")) {
            const directPart = decodeURIComponent(seed.split("url=")[1]);
            if (directPart && directPart.startsWith("http")) {
              streamLinks.push({ server: "Instant Download", link: directPart, type: "mkv" });
            }
          }
          try {
            const vRes = yield axios.get(seed, {
              headers: __spreadProps(__spreadValues({}, headers), { Referer: link }),
              maxRedirects: 0,
              validateStatus: (s) => s >= 200 && s < 400,
              signal
            });
            const loc = (_f = vRes.headers) == null ? void 0 : _f.location;
            if (loc) {
              let directGoogleUrl = null;
              if (loc.includes("url=")) {
                directGoogleUrl = decodeURIComponent(loc.split("url=")[1]);
              } else if (loc.includes("googleusercontent.com") || loc.startsWith("http")) {
                directGoogleUrl = loc;
              }
              if (directGoogleUrl && directGoogleUrl.startsWith("http")) {
                streamLinks.push({ server: "Instant Download", link: directGoogleUrl, type: "mkv" });
              }
            } else if (typeof vRes.data === "string") {
              const upMatch = vRes.data.match(/window\.location\.href\s*=\s*["']([^"']+)["']/);
              if (upMatch) {
                const upPath = upMatch[1];
                const vOrigin = new URL(seed).origin;
                const upUrl = upPath.startsWith("http") ? upPath : vOrigin + upPath;
                const upRes = yield axios.get(upUrl, {
                  headers: __spreadProps(__spreadValues({}, headers), { Referer: seed }),
                  signal
                });
                const loc2 = (_g = upRes.headers) == null ? void 0 : _g.location;
                if (loc2 && loc2.startsWith("http")) {
                  streamLinks.push({ server: "Instant Download", link: loc2, type: "mkv" });
                } else if (typeof upRes.data === "string") {
                  const $up = cheerio.load(upRes.data);
                  const dlBtn = $up("#downloadBtn, a.btn-danger, a.btn-success").attr("href");
                  if (dlBtn && dlBtn.startsWith("http")) {
                    streamLinks.push({ server: "Instant Download", link: dlBtn, type: "mkv" });
                  }
                }
              }
            }
          } catch (e) {
          }
        }
      } catch (e) {
      }
      if (!streamLinks.length) {
        const candidates = [];
        $drive("a[href], [data-href], [data-url]").each((_i, el) => {
          const href = $drive(el).attr("href") || $drive(el).attr("data-href") || $drive(el).attr("data-url") || "";
          const value = absoluteHref2(href, link);
          if (/gdflix|hubcloud|r2\.dev|pixeldrain|fastdl|gofile/i.test(value)) candidates.push(value);
        });
        const regex = data.match(/https?:\/\/[^"'\s<>]*(?:gdflix|hubcloud|r2\.dev|pixeldrain|fastdl|gofile)[^"'\s<>]*/gi) || [];
        const fallback = candidates[0] || regex[0] || link;
        console.warn("gdflixExtractor: no direct stream found; returning iframe fallback", fallback);
        return [{ server: "GDFlix Embed", link: fallback, type: "iframe" }];
      }
      return streamLinks;
    } catch (error) {
      console.warn("gdflixExtractor failed; returning iframe fallback:", (error == null ? void 0 : error.message) || error);
      return [{ server: "GDFlix Embed", link, type: "iframe" }];
    }
  });
}
var mergeCookies2, absoluteHref2;
var init_gdflix = __esm({
  "providers/extractors/gdflix.ts"() {
    "use strict";
    mergeCookies2 = (current, next) => {
      const seen = /* @__PURE__ */ new Map();
      `${current || ""}; ${next || ""}`.split(";").map((part) => part.trim()).filter(Boolean).forEach((value) => {
        var _a;
        const name = (_a = value.split("=", 1)[0]) == null ? void 0 : _a.trim();
        if (name) seen.set(name, value);
      });
      return [...seen.values()].join("; ");
    };
    absoluteHref2 = (href, base) => {
      try {
        return new URL(href, base).href;
      } catch (e) {
        return href;
      }
    };
  }
});

// providers/uhd/stream.ts
var stream_exports = {};
__export(stream_exports, {
  getStream: () => getStream
});
function bypassThenaukriadda(initialUrl, providerContext, signal) {
  return __async(this, null, function* () {
    var _a, _b, _c, _d, _e, _f;
    const { axios, cheerio, commonHeaders } = providerContext;
    const headers = __spreadProps(__spreadValues({}, commonHeaders), {
      Referer: "https://uhdmovies.my/"
    });
    const res1 = yield axios.get(initialUrl, { headers, signal });
    const html1 = typeof res1.data === "string" ? res1.data : "";
    const redirect1 = html1.match(/location\.replace\(["']([^"']+)["']\)/);
    if (redirect1 && !redirect1[1].includes("thenaukriadda")) {
      return redirect1[1].replace(/\\/g, "");
    }
    let cookies = ((_b = (_a = res1.headers) == null ? void 0 : _a["set-cookie"]) == null ? void 0 : _b.map((c) => c.split(";")[0]).join("; ")) || "lp_ck_test=1";
    const $1 = cheerio.load(html1);
    const form1 = $1("form");
    const action1 = form1.attr("action") || initialUrl.split("?")[0];
    const input1 = form1.find("input[name='_lp_http']").val() || form1.find("input[name='_wp_http']").val() || form1.find("input").val() || initialUrl.split("sid=")[1];
    if (!input1) {
      return initialUrl;
    }
    const inputName1 = form1.find("input[name='_lp_http']").length ? "_lp_http" : "_wp_http";
    const params1 = new URLSearchParams();
    params1.append(inputName1, input1);
    const res2 = yield axios.post(action1, params1.toString(), {
      headers: __spreadProps(__spreadValues({}, headers), {
        "Content-Type": "application/x-www-form-urlencoded",
        Referer: initialUrl,
        Cookie: cookies,
        Origin: new URL(action1).origin
      }),
      signal
    });
    if ((_c = res2.headers) == null ? void 0 : _c["set-cookie"]) {
      cookies += "; " + res2.headers["set-cookie"].map((c) => c.split(";")[0]).join("; ");
    }
    const html2 = typeof res2.data === "string" ? res2.data : "";
    const $2 = cheerio.load(html2);
    const form2 = $2("#lp-s1-form, form[id*='lp-'], form[id*='wp-']").first();
    const action2 = form2.attr("action");
    if (!action2) {
      const directMatch = html2.match(/setAttribute\("href",\s*"(.*?)"/);
      if (directMatch) return directMatch[1];
      return initialUrl;
    }
    const params2 = new URLSearchParams();
    form2.find("input").each((_, el) => {
      const name = $2(el).attr("name");
      const val = $2(el).val();
      if (name) params2.append(name, val || "");
    });
    const res3 = yield axios.post(action2, params2.toString(), {
      headers: __spreadProps(__spreadValues({}, headers), {
        "Content-Type": "application/x-www-form-urlencoded",
        Referer: action1,
        Cookie: cookies,
        Origin: new URL(action2).origin
      }),
      signal
    });
    if ((_d = res3.headers) == null ? void 0 : _d["set-cookie"]) {
      cookies += "; " + res3.headers["set-cookie"].map((c) => c.split(";")[0]).join("; ");
    }
    const html3 = typeof res3.data === "string" ? res3.data : "";
    const scMatch = html3.match(/sc\(["']([^"']+)["'],\s*["']([^"']+)["']/);
    if (!scMatch) {
      const directGo = html3.match(/href=["'](https?:\/\/[^"']+\?lp_go=[^"']+)["']/);
      if (directGo) return directGo[1];
      const directMatch = html3.match(/location\.replace\(["']([^"']+)["']\)/);
      if (directMatch) return directMatch[1].replace(/\\/g, "");
      return action2;
    }
    const tokenName = scMatch[1];
    const tokenVal = scMatch[2];
    const origin2 = new URL(action2).origin;
    const lpGoUrl = `${origin2}/?lp_go=${tokenName}`;
    cookies += `; ${tokenName}=${tokenVal}`;
    const res4 = yield axios.get(lpGoUrl, {
      headers: __spreadProps(__spreadValues({}, headers), {
        Referer: action2,
        Cookie: cookies
      }),
      signal
    });
    const html4 = typeof res4.data === "string" ? res4.data : "";
    const redirectMatch = html4.match(/location\.replace\(["']([^"']+)["']\)/);
    if (redirectMatch) {
      return redirectMatch[1].replace(/\\/g, "");
    }
    return ((_f = (_e = res4.request) == null ? void 0 : _e.res) == null ? void 0 : _f.responseUrl) || lpGoUrl;
  });
}
function extractStreamsFromDriveseed(driveUrl, providerContext, signal) {
  return __async(this, null, function* () {
    var _a, _b;
    const { axios, cheerio, commonHeaders: headers } = providerContext;
    const streams = [];
    const addedUrls = /* @__PURE__ */ new Set();
    const addStream = (server, link) => {
      if (link && link.startsWith("http") && !addedUrls.has(link)) {
        addedUrls.add(link);
        streams.push({ server, link, type: "mkv" });
      }
    };
    let fileUrl = driveUrl;
    if (driveUrl.includes("/r?")) {
      try {
        const rRes = yield axios.get(driveUrl, {
          headers: __spreadProps(__spreadValues({}, headers), { Referer: "https://en.thenaukriadda.in/" }),
          signal
        });
        const html = typeof rRes.data === "string" ? rRes.data : "";
        const pathMatch = html.match(/location\.replace\(["']([^"']+)["']\)/);
        if (pathMatch) {
          const p = pathMatch[1].replace(/\\/g, "");
          const origin = new URL(driveUrl).origin;
          fileUrl = p.startsWith("http") ? p : origin + p;
        }
      } catch (e) {
      }
    }
    try {
      const fileRes = yield axios.get(fileUrl, {
        headers: __spreadProps(__spreadValues({}, headers), { Referer: driveUrl }),
        signal
      });
      const fileHtml = typeof fileRes.data === "string" ? fileRes.data : "";
      const $file = cheerio.load(fileHtml);
      try {
        const zfileUrl = fileUrl.replace("/file/", "/zfile/");
        const zRes = yield axios.get(zfileUrl, {
          headers: __spreadProps(__spreadValues({}, headers), { Referer: fileUrl }),
          signal
        });
        const zHtml = typeof zRes.data === "string" ? zRes.data : "";
        const $z = cheerio.load(zHtml);
        $z("a").each((_, el) => {
          const href = $z(el).attr("href");
          if (href && (href.includes("workers.dev") || href.includes("r2.dev") || href.includes("drive.google.com") || /\.(mp4|mkv|m3u8)($|\?)/i.test(href))) {
            const serverName = href.includes("drive.google.com") ? "Google Drive" : "Resume Cloud (Fast)";
            addStream(serverName, href);
          }
        });
        $z("iframe, video, source").each((_, el) => {
          const src = $z(el).attr("src");
          if (src) {
            const match = src.match(/link=(https?:\/\/[^&"']+)/);
            if (match && match[1]) {
              addStream("Direct Stream", match[1]);
            }
          }
        });
      } catch (e) {
      }
      $file("a").each((_, el) => {
        const href = $file(el).attr("href");
        if (href && (href.includes("workers.dev") || href.includes("r2.dev") || href.includes("drive.google.com") || /\.(mp4|mkv|m3u8)($|\?)/i.test(href))) {
          const serverName = href.includes("drive.google.com") ? "Google Drive" : "Direct File Stream";
          addStream(serverName, href);
        }
      });
      try {
        const instantHref = $file(".btn-danger, a:contains('Instant Download')").attr("href");
        if (instantHref && instantHref.startsWith("http")) {
          let added = false;
          if (instantHref.includes("url=")) {
            const directPart = decodeURIComponent(instantHref.split("url=")[1]);
            if (directPart && directPart.startsWith("http")) {
              addStream("Instant Download", directPart);
              added = true;
            }
          }
          if (!added) {
            try {
              const vRes = yield axios.get(instantHref, {
                headers: __spreadProps(__spreadValues({}, headers), { Referer: fileUrl }),
                maxRedirects: 0,
                validateStatus: (s) => s >= 200 && s < 400,
                signal
              });
              const loc = (_a = vRes.headers) == null ? void 0 : _a.location;
              if (loc) {
                let directGoogleUrl = null;
                if (loc.includes("url=")) {
                  directGoogleUrl = decodeURIComponent(loc.split("url=")[1]);
                } else if (loc.includes("googleusercontent.com") || loc.startsWith("http")) {
                  directGoogleUrl = loc;
                }
                if (directGoogleUrl && directGoogleUrl.startsWith("http")) {
                  addStream("Instant Download", directGoogleUrl);
                }
              } else if (typeof vRes.data === "string") {
                const upMatch = vRes.data.match(/window\.location\.href\s*=\s*["']([^"']+)["']/);
                if (upMatch) {
                  const upPath = upMatch[1];
                  const vOrigin = new URL(instantHref).origin;
                  const upUrl = upPath.startsWith("http") ? upPath : vOrigin + upPath;
                  const upRes = yield axios.get(upUrl, {
                    headers: __spreadProps(__spreadValues({}, headers), { Referer: instantHref }),
                    maxRedirects: 0,
                    validateStatus: (s) => s >= 200 && s < 400,
                    signal
                  });
                  const loc2 = (_b = upRes.headers) == null ? void 0 : _b.location;
                  if (loc2 && loc2.startsWith("http")) {
                    addStream("Instant Download", loc2);
                  } else if (typeof upRes.data === "string") {
                    const $up = cheerio.load(upRes.data);
                    const dlBtn = $up("#downloadBtn, a.btn-danger, a.btn-success").attr("href");
                    if (dlBtn && dlBtn.startsWith("http")) {
                      addStream("Instant Download", dlBtn);
                    }
                  }
                }
              }
            } catch (e) {
            }
          }
        }
      } catch (e) {
      }
      for (const t of [1, 2]) {
        try {
          const wfileUrl = fileUrl.replace("/file/", "/wfile/") + `?type=${t}`;
          const wRes = yield axios.get(wfileUrl, {
            headers: __spreadProps(__spreadValues({}, headers), { Referer: fileUrl }),
            signal
          });
          const wHtml = typeof wRes.data === "string" ? wRes.data : "";
          const $w = cheerio.load(wHtml);
          $w(".btn-success, a.btn").each((i, el) => {
            const href = $w(el).attr("href");
            if (href) addStream(`Worker ${t}.${i + 1}`, href);
          });
        } catch (e) {
        }
      }
    } catch (e) {
    }
    if (streams.length === 0) {
      try {
        const gdStreams = yield gdflixExtractor(
          fileUrl,
          signal,
          axios,
          cheerio,
          headers,
          providerContext
        );
        if (Array.isArray(gdStreams)) {
          for (const s of gdStreams) {
            addStream(s.server || "GDFlix", s.link);
          }
        }
      } catch (e) {
      }
    }
    return streams;
  });
}
var getStream;
var init_stream = __esm({
  "providers/uhd/stream.ts"() {
    "use strict";
    init_providerErrors();
    init_hubcloud();
    init_gdflix();
    getStream = (_0) => __async(null, [_0], function* ({
      link: url,
      signal,
      providerContext,
      isDownload
    }) {
      try {
        const { axios, cheerio, commonHeaders: headers } = providerContext;
        let targetUrl = url;
        if (url.includes("thenaukriadda") || url.includes("sid=")) {
          console.log("UHDMovies: bypassing thenaukriadda shortlink:", url);
          try {
            const bypassed = yield bypassThenaukriadda(url, providerContext, signal);
            if (bypassed) {
              targetUrl = bypassed;
              console.log("UHDMovies: bypassed to:", targetUrl);
            }
          } catch (bypassErr) {
            console.warn("UHDMovies: thenaukriadda bypass failed:", bypassErr.message);
          }
        }
        if (targetUrl.includes("hubcloud")) {
          return yield hubcloudExtractor(
            targetUrl,
            signal,
            axios,
            cheerio,
            headers,
            providerContext,
            isDownload,
            "UHDMovies"
          );
        }
        if (targetUrl.includes("gdflix")) {
          return yield gdflixExtractor(
            targetUrl,
            signal,
            axios,
            cheerio,
            headers,
            providerContext
          );
        }
        if (targetUrl.includes("driveseed") || targetUrl.includes("driveleech") || targetUrl.includes("appdrive")) {
          const driveStreams = yield extractStreamsFromDriveseed(
            targetUrl,
            providerContext,
            signal
          );
          if (driveStreams.length > 0) {
            return driveStreams;
          }
        }
        if (/\.(mp4|mkv|m3u8|avi)($|\?)/i.test(targetUrl)) {
          return [
            {
              server: "Direct Stream",
              link: targetUrl,
              type: targetUrl.includes(".m3u8") ? "m3u8" : "mkv"
            }
          ];
        }
        return [];
      } catch (err) {
        throwProviderError("UHDMovies", "stream", err);
        return [];
      }
    });
  }
});

// providers/uhd/uhd.entry.js
Object.assign(exports, (init_catalog(), __toCommonJS(catalog_exports)));
Object.assign(exports, (init_posts(), __toCommonJS(posts_exports)));
Object.assign(exports, (init_meta(), __toCommonJS(meta_exports)));
Object.assign(exports, (init_stream(), __toCommonJS(stream_exports)));
