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

// providers/liveTgTv/playlist.ts
function channelId(link) {
  if (!link.startsWith(prefix)) throw new Error("LiveTG TV: invalid channel link");
  return decodeURIComponent(link.slice(prefix.length));
}
function header(headers, name, value) {
  const aliases = { cookie: "Cookie", origin: "Origin", referer: "Referer", referrer: "Referer", "user-agent": "User-Agent" };
  const key = aliases[name.toLowerCase()] || name;
  if (!key || /[\r\n]/.test(key + value)) return;
  const old = Object.keys(headers).find((k) => k.toLowerCase() === key.toLowerCase());
  if (old) delete headers[old];
  headers[key] = value;
}
function normalizeImage(image) {
  if (typeof image !== "string") return "";
  const trimmed = image.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return trimmed.startsWith("/") ? website + trimmed : "";
}
function decodeText(data) {
  if (typeof data === "string") return data;
  const bytes = ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : new Uint8Array(data);
  const chunks = [];
  for (let i = 0; i < bytes.length; i += 8192) chunks.push(String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + 8192))));
  return decodeURIComponent(escape(chunks.join("")));
}
function parseJson(data) {
  if (data && typeof data === "object" && !ArrayBuffer.isView(data) && !(data instanceof ArrayBuffer)) return data;
  return JSON.parse(decodeText(data));
}
function requestBuffer(url, providerContext, signal) {
  return __async(this, null, function* () {
    const { data } = yield providerContext.axios.get(url + (url.includes("?") ? "&" : "?") + "_vega_refresh=" + Date.now(), {
      signal,
      timeout: 3e4,
      responseType: "arraybuffer",
      headers: __spreadProps(__spreadValues({}, providerContext.commonHeaders), { "Cache-Control": "no-cache", Pragma: "no-cache" })
    });
    return data;
  });
}
function buildSourceUrl(rawUrl, headers) {
  const pipe = rawUrl.indexOf("|");
  const url = pipe < 0 ? rawUrl : rawUrl.slice(0, pipe);
  if (pipe >= 0) new URLSearchParams(rawUrl.slice(pipe + 1)).forEach((value, key) => header(headers, key, value));
  const signed = url.match(/^https?:\/\/([^/?#]+)[^?#]*\?([^#]*)/i);
  if (signed && /(?:^|\.)cdn\.jio\.com$/i.test(signed[1])) {
    const token = new URLSearchParams(signed[2]).get("__hdnea__");
    if (token) {
      const cookieName = Object.keys(headers).find((key) => key.toLowerCase() === "cookie");
      const cookies = cookieName ? headers[cookieName] : "";
      if (!/(?:^|;\s*)__hdnea__=/.test(cookies)) header(headers, "Cookie", (cookies ? cookies + "; " : "") + "__hdnea__=" + token);
    }
  }
  return url;
}
function applyDrmProperties(drm, properties) {
  var _a, _b;
  if (drm == null) return;
  if (typeof drm !== "object") {
    properties["inputstream.adaptive.license_type"] = "invalid";
    return;
  }
  const value = drm;
  const kind = typeof value.type === "string" ? value.type.trim() : "";
  properties["inputstream.adaptive.license_type"] = kind || "invalid";
  if (value.clearKeys && typeof value.clearKeys === "object" && !Array.isArray(value.clearKeys)) {
    properties["inputstream.adaptive.license_key"] = Object.entries(value.clearKeys).map(([k, v]) => `${String(k)}:${String(v)}`).join(",");
  } else if (value.keyId !== void 0 || value.key !== void 0) {
    properties["inputstream.adaptive.license_key"] = `${String((_a = value.keyId) != null ? _a : "")}:${String((_b = value.key) != null ? _b : "")}`;
  } else {
    properties["inputstream.adaptive.license_key"] = "";
  }
}
function parseChannelsApi(data) {
  const payload = parseJson(data);
  if (!payload || !Array.isArray(payload.channels)) throw new Error("LiveTG TV: invalid channels response");
  const map = /* @__PURE__ */ new Map();
  for (const item of payload.channels) {
    if (!item || typeof item !== "object") continue;
    const record = item;
    const rawId = typeof record.id === "string" || typeof record.id === "number" ? String(record.id).trim() : "";
    const title = typeof record.name === "string" ? record.name.trim() : "";
    if (!rawId || !title) continue;
    const group = (typeof record.category === "string" ? record.category.trim() : "") || "Other";
    const image = normalizeImage(record.logo);
    const id = rawId + ":" + title.toLowerCase().replace(/\s+/g, " ").trim();
    const existing = map.get(id);
    if (existing) {
      if (!existing.groups.includes(group)) existing.groups.push(group);
      if (!existing.image && image) existing.image = image;
    } else map.set(id, { id, title, image, groups: [group] });
  }
  if (!map.size) throw new Error("LiveTG TV: channels response contains no channels");
  return Array.from(map.values());
}
function parseChannelDetail(id, data) {
  const payload = parseJson(data);
  if (!payload || !Array.isArray(payload.sources)) throw new Error("LiveTG TV: invalid channel detail response");
  const colon = id.indexOf(":");
  const fallbackTitle = colon >= 0 ? id.slice(colon + 1) : id;
  const title = typeof payload.name === "string" && payload.name.trim() ? payload.name.trim() : fallbackTitle;
  const group = typeof payload.category === "string" && payload.category.trim() || "Live TV";
  const image = normalizeImage(payload.logo);
  const channel = { id, title, image, groups: [group] };
  const baseHeaders = {};
  if (payload.headers && typeof payload.headers === "object") {
    for (const [k, v] of Object.entries(payload.headers)) if (typeof v === "string") header(baseHeaders, k, v);
  }
  const baseProperties = {};
  applyDrmProperties(payload.drm, baseProperties);
  const sources = [];
  for (const item of payload.sources) {
    let rawUrl = "";
    const headers = __spreadValues({}, baseHeaders);
    const properties = __spreadValues({}, baseProperties);
    if (typeof item === "string") rawUrl = item.trim();
    else if (item && typeof item === "object") {
      const entry = item;
      if (typeof entry.url === "string") rawUrl = entry.url.trim();
      if (entry.headers && typeof entry.headers === "object") {
        for (const [k, v] of Object.entries(entry.headers)) if (typeof v === "string") header(headers, k, v);
      }
      if ("drm" in entry) {
        delete properties["inputstream.adaptive.license_type"];
        delete properties["inputstream.adaptive.license_key"];
        applyDrmProperties(entry.drm, properties);
      }
    }
    if (!/^https?:\/\//i.test(rawUrl)) continue;
    sources.push({ channel, group, url: buildSourceUrl(rawUrl, headers), headers, properties });
  }
  return sources;
}
function parsePlaylist(text) {
  if (!text.replace(/^\uFEFF/, "").trimStart().startsWith("#EXTM3U")) throw new Error("LiveTG TV: invalid playlist response");
  const sources = [];
  let entry;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("#EXTINF:")) {
      const attrs = {};
      const re = /([\w-]+)="([^"]*)"/g;
      let match;
      while (match = re.exec(line)) attrs[match[1]] = match[2];
      let quoted = false, comma = -1;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '"') quoted = !quoted;
        if (line[i] === "," && !quoted) {
          comma = i;
          break;
        }
      }
      const title = (comma >= 0 ? line.slice(comma + 1).trim() : "") || attrs["tvg-name"];
      if (!title) {
        entry = void 0;
        continue;
      }
      const group = attrs["group-title"] || "Other";
      const id = (attrs["tvg-id"] || "") + ":" + title.toLowerCase().replace(/\s+/g, " ").trim();
      entry = { channel: { id, title, image: attrs["tvg-logo"] || "", groups: [group] }, group, url: "", headers: {}, properties: {} };
    } else if (entry && line.startsWith("#KODIPROP:")) {
      const value = line.slice(10), equal = value.indexOf("=");
      if (equal >= 0) entry.properties[value.slice(0, equal)] = value.slice(equal + 1);
    } else if (entry && line.startsWith("#EXTHTTP:")) {
      try {
        const values = JSON.parse(line.slice(9));
        for (const [key, value] of Object.entries(values)) if (typeof value === "string") header(entry.headers, key, value);
      } catch (e) {
      }
    } else if (entry && line.startsWith("#EXTVLCOPT:")) {
      const value = line.slice(11), equal = value.indexOf("=");
      const key = value.slice(0, equal), content = value.slice(equal + 1);
      if (key === "http-extra-headers") {
        for (const item of content.split(/\\r\\n|\\n/)) {
          const colon = item.indexOf(":");
          if (colon > 0) header(entry.headers, item.slice(0, colon).trim(), item.slice(colon + 1).trim());
        }
      } else if (["http-user-agent", "http-referrer", "http-cookie"].includes(key)) header(entry.headers, key.slice(5), content);
    } else if (entry && /^https?:\/\//i.test(line)) {
      entry.url = buildSourceUrl(line, entry.headers);
      sources.push(entry);
      entry = void 0;
    }
  }
  if (!sources.length) throw new Error("LiveTG TV: playlist contains no channels");
  return sources;
}
function loadSources(providerContext, signal) {
  return __async(this, null, function* () {
    return parsePlaylist(decodeText(yield requestBuffer(playlistUrl, providerContext, signal)));
  });
}
function loadChannelSources(id, providerContext, signal) {
  return __async(this, null, function* () {
    var _a;
    const colon = id.indexOf(":");
    const apiId = (colon >= 0 ? id.slice(0, colon) : id).trim();
    let detailError;
    let missingFromDetail = false;
    if (apiId) {
      try {
        const sources = parseChannelDetail(id, yield requestBuffer(channelDetailUrl(apiId), providerContext, signal));
        if (sources.length) return sources;
        missingFromDetail = true;
      } catch (err) {
        const status = err && typeof err === "object" && "response" in err ? (_a = err.response) == null ? void 0 : _a.status : void 0;
        if (status === 404) missingFromDetail = true;
        detailError = err;
      }
    }
    try {
      const matched = (yield loadSources(providerContext, signal)).filter((item) => item.channel.id === id);
      if (matched.length) return matched;
      throw new Error("LiveTG TV: channel is no longer available");
    } catch (err) {
      if (missingFromDetail) throw new Error("LiveTG TV: channel is no longer available");
      throw detailError || err;
    }
  });
}
function channels(providerContext, signal) {
  return __async(this, null, function* () {
    var _a, _b;
    const cached = yield (_a = providerContext.kvStore) == null ? void 0 : _a.get("channelMetadataV1");
    if (cached && Date.now() - cached.time < 3e5) return cached.channels;
    let result;
    try {
      result = parseChannelsApi(yield requestBuffer(channelsUrl, providerContext, signal));
    } catch (apiError) {
      try {
        const map = /* @__PURE__ */ new Map();
        for (const source of yield loadSources(providerContext, signal)) {
          const existing = map.get(source.channel.id);
          if (existing) {
            if (!existing.groups.includes(source.group)) existing.groups.push(source.group);
            if (!existing.image) existing.image = source.channel.image;
          } else map.set(source.channel.id, __spreadProps(__spreadValues({}, source.channel), { groups: [...source.channel.groups] }));
        }
        result = Array.from(map.values());
      } catch (e) {
        throw apiError;
      }
    }
    yield (_b = providerContext.kvStore) == null ? void 0 : _b.set("channelMetadataV1", { time: Date.now(), channels: result });
    return result;
  });
}
function sourceDrm(source) {
  const kind = source.properties["inputstream.adaptive.license_type"];
  const license = source.properties["inputstream.adaptive.license_key"];
  if (!kind && !license) return;
  if (!["clearkey", "org.w3.clearkey"].includes((kind || "").toLowerCase())) throw new Error("LiveTG TV: unsupported DRM");
  const clearKeys = {};
  for (const pair of (license || "").split(",")) {
    const match = pair.trim().match(/^([a-f\d]{32}):([a-f\d]{32})$/i);
    if (!match) throw new Error("LiveTG TV: invalid ClearKey configuration");
    clearKeys[match[1].toLowerCase()] = match[2].toLowerCase();
  }
  return { type: "clearkey", clearKeys };
}
var website, channelsUrl, channelDetailUrl, playlistUrl, prefix, channelLink;
var init_playlist = __esm({
  "providers/liveTgTv/playlist.ts"() {
    "use strict";
    website = "https://livetgtv.lovable.app";
    channelsUrl = website + "/api/public/channels";
    channelDetailUrl = (id) => website + "/api/public/channels/" + encodeURIComponent(id);
    playlistUrl = website + "/api/public/playlist.m3u";
    prefix = "livetgtv://channel/";
    channelLink = (id) => prefix + encodeURIComponent(id);
  }
});

// providers/liveTgTv/catalog.ts
var catalog_exports = {};
__export(catalog_exports, {
  catalog: () => catalog
});
var catalog;
var init_catalog = __esm({
  "providers/liveTgTv/catalog.ts"() {
    "use strict";
    init_playlist();
    catalog = (params) => __async(null, null, function* () {
      const all = [{ title: "All Channels", filter: "all" }];
      if (!(params == null ? void 0 : params.providerContext)) return all;
      const groups = /* @__PURE__ */ new Set();
      for (const channel of yield channels(params.providerContext, params.signal)) channel.groups.forEach((group) => groups.add(group));
      return all.concat(Array.from(groups).sort().map((title) => ({ title, filter: "group:" + encodeURIComponent(title) })));
    });
  }
});

// providers/liveTgTv/images.ts
function channelImage(image, layout = "card") {
  if (!image) return "";
  const size = layout === "poster" ? "&w=300&h=450&fit=contain" : layout === "backdrop" ? "&w=1280&h=720&fit=contain" : "&w=400&h=300&fit=contain";
  return "https://wsrv.nl/?url=" + encodeURIComponent(image) + size + "&bg=grey&cbg=grey";
}
var init_images = __esm({
  "providers/liveTgTv/images.ts"() {
    "use strict";
  }
});

// providers/liveTgTv/posts.ts
var posts_exports = {};
__export(posts_exports, {
  getPosts: () => getPosts,
  getSearchPosts: () => getSearchPosts
});
function list(_0) {
  return __async(this, arguments, function* ({ filter, searchQuery, page = 1, providerContext, signal }) {
    const group = (filter == null ? void 0 : filter.startsWith("group:")) ? decodeURIComponent(filter.slice(6)) : void 0;
    const query = (searchQuery || "").trim().toLowerCase();
    const items = (yield channels(providerContext, signal)).filter((item) => (!group || item.groups.includes(group)) && (!query || item.title.toLowerCase().includes(query)));
    const offset = (Math.max(1, page) - 1) * 40;
    return items.slice(offset, offset + 40).map((item) => ({ title: item.title, image: channelImage(item.image), link: channelLink(item.id), tag: "LIVE", aspectRatio: 4 / 3 }));
  });
}
var getPosts, getSearchPosts;
var init_posts = __esm({
  "providers/liveTgTv/posts.ts"() {
    "use strict";
    init_playlist();
    init_images();
    getPosts = (params) => list(params);
    getSearchPosts = (params) => list(params);
  }
});

// providers/liveTgTv/meta.ts
var meta_exports = {};
__export(meta_exports, {
  getMeta: () => getMeta
});
var getMeta;
var init_meta = __esm({
  "providers/liveTgTv/meta.ts"() {
    "use strict";
    init_playlist();
    init_images();
    getMeta = (_0) => __async(null, [_0], function* ({ link, providerContext, signal }) {
      const id = channelId(link);
      const channel = (yield channels(providerContext, signal)).find((item) => item.id === id);
      if (!channel) throw new Error("LiveTG TV: channel is no longer available");
      return {
        title: channel.title,
        image: channelImage(channel.image, "backdrop"),
        poster: channelImage(channel.image, "poster"),
        synopsis: "Watch " + channel.title + " live.",
        imdbId: "",
        type: "movie",
        quickDownload: false,
        tags: ["Live TV", ...channel.groups],
        webUrl: website,
        linkList: [{ title: "Live TV", quickDownload: false, directLinks: [{ title: "Watch Live", link, type: "movie", quickDownload: false }] }]
      };
    });
  }
});

// providers/liveTgTv/stream.ts
var stream_exports = {};
__export(stream_exports, {
  getStream: () => getStream
});
var getStream;
var init_stream = __esm({
  "providers/liveTgTv/stream.ts"() {
    "use strict";
    init_playlist();
    getStream = (_0) => __async(null, [_0], function* ({ link, providerContext, signal, isDownload }) {
      const id = channelId(link);
      const sources = yield loadChannelSources(id, providerContext, signal);
      if (!sources.length) throw new Error("LiveTG TV: channel is no longer available");
      const streams = [], seen = /* @__PURE__ */ new Set();
      let invalid = false;
      for (const source of sources) {
        try {
          const drm = sourceDrm(source);
          if (isDownload && drm) continue;
          const hint = source.properties["inputstream.adaptive.manifest_type"] || "";
          const type = hint === "mpd" || /\.mpd(?:[?/#]|$)/i.test(source.url) ? "mpd" : hint === "hls" || /\.m3u8(?:[?/#]|$)/i.test(source.url) ? "m3u8" : /\.mp4(?:[?/#]|$)/i.test(source.url) ? "mp4" : drm ? "mpd" : "m3u8";
          const fingerprint = JSON.stringify([source.url, Object.entries(source.headers).sort(), drm]);
          if (seen.has(fingerprint)) continue;
          seen.add(fingerprint);
          streams.push(__spreadValues({ server: source.group + " \u2022 " + type.toUpperCase(), link: source.url, type, headers: source.headers }, drm ? { drm } : {}));
        } catch (e) {
          invalid = true;
        }
      }
      if (!streams.length && invalid) throw new Error("LiveTG TV: no source has a supported DRM configuration");
      return streams.sort((a, b) => Number(b.type === (isDownload ? "mp4" : "m3u8")) - Number(a.type === (isDownload ? "mp4" : "m3u8")));
    });
  }
});

// providers/liveTgTv/episodes.ts
var episodes_exports = {};
__export(episodes_exports, {
  getEpisodes: () => getEpisodes
});
function getEpisodes() {
  return __async(this, null, function* () {
    return [];
  });
}
var init_episodes = __esm({
  "providers/liveTgTv/episodes.ts"() {
    "use strict";
  }
});

// providers/liveTgTv/liveTgTv.entry.js
Object.assign(exports, (init_catalog(), __toCommonJS(catalog_exports)));
Object.assign(exports, (init_posts(), __toCommonJS(posts_exports)));
Object.assign(exports, (init_meta(), __toCommonJS(meta_exports)));
Object.assign(exports, (init_stream(), __toCommonJS(stream_exports)));
Object.assign(exports, (init_episodes(), __toCommonJS(episodes_exports)));
