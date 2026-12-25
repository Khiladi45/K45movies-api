import { Post, ProviderContext } from "../types";
import {
  YT_HEADERS,
  CHANNEL_TAB_PARAMS,
  collectChannels,
  collectVideos,
  extractContinuationToken,
  extractInnertubeConfig,
  extractVisitorData,
  isShortsQuery,
  parseChannelInfo,
  parseChannelTabs,
  selectedChannelTab,
  parseContinuationResponse,
  parseInitialData,
  parsePlaylistPanel,
  parseWatchNext,
  type ChannelInfo,
  type ChannelTab,
  type WatchDetails,
  parseShortsSequence,
  parseSuggestions,
  shortsSequenceParams,
  InnertubeConfig,
  FALLBACK_CLIENT_VERSION,
} from "./parse";

// ---------------------------------------------------------------------------
// Continuation paging
//
// YouTube's results page only contains the first ~20 videos. Every further page
// is fetched with the continuation token the previous page returned, so the
// token for page N+1 is remembered when page N is read. Tokens are kept in
// memory and (briefly) in the provider kvStore; if one is missing, the pages
// before it are walked sequentially. A page past the end returns [] — it never
// repeats an earlier page.
// ---------------------------------------------------------------------------

const TOKEN_TTL_MS = 20 * 60 * 1000;

type StoredToken = { token: string; at: number };

const memoryTokens = new Map<string, StoredToken>();
let innertubeConfig: InnertubeConfig = { clientVersion: FALLBACK_CLIENT_VERSION };

const tokenKey = (query: string, page: number) => `yt:cont:${query}:${page}`;

async function readToken(
  ctx: ProviderContext,
  query: string,
  page: number,
): Promise<string | undefined> {
  const key = tokenKey(query, page);
  const now = Date.now();

  const inMemory = memoryTokens.get(key);
  if (inMemory && now - inMemory.at < TOKEN_TTL_MS) return inMemory.token;
  // An empty token ("") is the end marker: there is no page after the last one.

  try {
    const stored = await ctx.kvStore?.get<StoredToken>(key);
    if (stored && typeof stored.token === "string" && now - stored.at < TOKEN_TTL_MS) {
      memoryTokens.set(key, stored);
      return stored.token;
    }
  } catch {
    // kvStore is optional.
  }
  return undefined;
}

async function writeToken(
  ctx: ProviderContext,
  query: string,
  page: number,
  token: string | undefined,
): Promise<void> {
  const key = tokenKey(query, page);
  const entry: StoredToken = { token: token ?? "", at: Date.now() };
  memoryTokens.set(key, entry);
  try {
    await ctx.kvStore?.set(key, entry);
  } catch {
    // kvStore is optional.
  }
}

/**
 * "tamil songs {sp:CAMSBAgCEAE=}" is the search "tamil songs" with YouTube's
 * own result filter: newest, most viewed this week, and so on.
 */
function splitFilter(query: string): { text: string; sp: string } {
  const match = (query || "").match(/^(.*?)\s*\{sp:([^}]+)\}\s*$/);
  return match ? { text: match[1], sp: match[2] } : { text: query, sp: "" };
}

async function rememberVisitor(ctx: ProviderContext, visitor?: string) {
  if (!visitor) return;
  try {
    if (!(await ctx.kvStore?.get("youtube_visitor_data"))) {
      await ctx.kvStore?.set("youtube_visitor_data", visitor);
    }
  } catch {
    // kvStore is optional.
  }
}

async function innertube(
  ctx: ProviderContext,
  endpoint: string,
  body: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<any> {
  let visitorData: string | undefined;
  try {
    visitorData = (await ctx.kvStore?.get<string>("youtube_visitor_data")) || undefined;
  } catch {
    // kvStore is optional.
  }
  const res = await ctx.axios.post(
    `https://www.youtube.com/youtubei/v1/${endpoint}?prettyPrint=false`,
    {
      context: {
        client: {
          clientName: "WEB",
          clientVersion: innertubeConfig.clientVersion,
          hl: "en",
          gl: "IN",
          visitorData,
        },
      },
      ...body,
    },
    {
      headers: {
        ...YT_HEADERS,
        "Content-Type": "application/json",
        "X-YouTube-Client-Name": "1",
        "X-YouTube-Client-Version": innertubeConfig.clientVersion,
        ...(visitorData ? { "X-Goog-Visitor-Id": visitorData } : {}),
        Origin: "https://www.youtube.com",
      },
      timeout: 8000,
      signal,
    },
  );
  await rememberVisitor(ctx, extractVisitorData(res.data));
  return res.data;
}

/**
 * The endless Shorts feed YouTube itself plays: what comes after `videoId`, or
 * the next batch for `continuation`. Every call returns a fresh selection.
 */
export const getShortsFeed = async function ({
  videoId,
  continuation,
  signal,
  providerContext,
}: {
  videoId?: string;
  continuation?: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
}): Promise<{ posts: Post[]; continuation?: string }> {
  if (!videoId && !continuation) return { posts: [] };
  const data = await innertube(
    providerContext,
    "reel/reel_watch_sequence",
    continuation ? { continuation } : { sequenceParams: shortsSequenceParams(videoId!) },
    signal,
  );
  return parseShortsSequence(data);
};

/** Videos YouTube suggests next to `videoId`. */
export const getRelated = async function ({
  videoId,
  signal,
  providerContext,
}: {
  videoId: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  const data = await innertube(providerContext, "next", { videoId }, signal);
  return collectVideos(data, "videos").filter((v) => v.videoId !== videoId);
};

/**
 * Title, channel, likes, description, related videos and the comments token of
 * a video. A single JSON request: the watch page itself is 1.5 MB of HTML.
 */
export const getWatch = async function ({
  videoId,
  signal,
  providerContext,
}: {
  videoId: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
}): Promise<WatchDetails> {
  const data = await innertube(providerContext, "next", { videoId }, signal);
  return parseWatchNext(data, videoId);
};

/**
 * One page of search results: videos and Shorts apart, and the token of the
 * next page. `query` may end in a result filter: "cricket {sp:...}".
 */
export const getSearch = async function ({
  query,
  continuation,
  signal,
  providerContext,
}: {
  query?: string;
  continuation?: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
}): Promise<{ videos: Post[]; shorts: Post[]; channels: ChannelInfo[]; continuation?: string }> {
  const { text, sp } = splitFilter(query || "");
  const data = await innertube(
    providerContext,
    "search",
    continuation ? { continuation } : { query: text, ...(sp ? { params: sp } : {}) },
    signal,
  );
  return {
    videos: collectVideos(data, "videos").filter((v) => !v.isShort),
    shorts: collectVideos(data, "shorts"),
    channels: collectChannels(data),
    continuation: extractContinuationToken(data),
  };
};

/**
 * One page of a channel: its details (first page only), the tabs it has, and
 * the videos of the wanted tab.
 */
export const getChannel = async function ({
  channelId,
  tab = "videos",
  continuation,
  signal,
  providerContext,
}: {
  channelId: string;
  tab?: ChannelTab;
  continuation?: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
}): Promise<{
  info?: ChannelInfo;
  tabs: ChannelTab[];
  videos: Post[];
  shorts: Post[];
  continuation?: string;
}> {
  const data = await innertube(
    providerContext,
    "browse",
    continuation ? { continuation } : { browseId: channelId, params: CHANNEL_TAB_PARAMS[tab] },
    signal,
  );
  const opened = continuation ? tab : selectedChannelTab(data);
  const there = !opened || opened === tab;
  const info = parseChannelInfo(data);
  // A channel's own pages leave its name out of every video.
  const own = (posts: Post[]) =>
    posts.map((p) => ({
      ...p,
      channelId: p.channelId || channelId,
      channelName: p.channelName || info?.name,
      channelAvatar: p.channelAvatar || info?.avatar,
    }));
  return {
    info,
    tabs: parseChannelTabs(data),
    videos: there && tab !== "shorts" ? own(collectVideos(data, "videos").filter((v) => !v.isShort)) : [],
    shorts: there && (tab === "shorts" || tab === "home") ? own(collectVideos(data, "shorts")) : [],
    // Home is a page of shelves; only the lists go on.
    // The page's header carries a token too, for its "about" panel.
    continuation:
      there && tab !== "home"
        ? extractContinuationToken({ first: data?.contents, next: data?.onResponseReceivedActions })
        : undefined,
  };
};

/** The video a channel is streaming live right now, if it is. */
export const getLive = async function ({
  channelId,
  signal,
  providerContext,
}: {
  channelId: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
}): Promise<{ videoId?: string }> {
  const data = await innertube(
    providerContext,
    "navigation/resolve_url",
    { url: `https://www.youtube.com/channel/${channelId}/live` },
    signal,
  );
  const videoId = data?.endpoint?.watchEndpoint?.videoId;
  return { videoId: typeof videoId === "string" ? videoId : undefined };
};

/** YouTube's automatic mix ("radio") that starts from `videoId`. */
export const getMix = async function ({
  videoId,
  signal,
  providerContext,
}: {
  videoId: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
}): Promise<{ title: string; posts: Post[] }> {
  const data = await innertube(
    providerContext,
    "next",
    { videoId, playlistId: `RD${videoId}` },
    signal,
  );
  return parsePlaylistPanel(data);
};

async function fetchFirstPage(
  ctx: ProviderContext,
  query: string,
  mode: "videos" | "shorts",
): Promise<Post[]> {
  const { text, sp } = splitFilter(query);
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    text,
  )}${sp ? `&sp=${encodeURIComponent(sp)}` : ""}`;
  const res = await ctx.axios.get(url, { headers: YT_HEADERS });
  innertubeConfig = extractInnertubeConfig(res.data);
  // The player needs a visitor id; saving one here spares it a page load.
  await rememberVisitor(ctx, extractVisitorData(res.data));

  const data = parseInitialData(res.data);
  if (!data) return [];

  await writeToken(ctx, query, 2, extractContinuationToken(data));
  return collectVideos(data, mode);
}

async function fetchContinuationPage(
  ctx: ProviderContext,
  query: string,
  page: number,
  token: string,
  mode: "videos" | "shorts",
): Promise<Post[]> {
  const apiKey = innertubeConfig.apiKey
    ? `&key=${encodeURIComponent(innertubeConfig.apiKey)}`
    : "";
  const res = await ctx.axios.post(
    `https://www.youtube.com/youtubei/v1/search?prettyPrint=false${apiKey}`,
    {
      context: {
        client: {
          clientName: "WEB",
          clientVersion: innertubeConfig.clientVersion,
          hl: "en",
          gl: "US",
        },
      },
      continuation: token,
    },
    {
      headers: {
        ...YT_HEADERS,
        "Content-Type": "application/json",
        "X-YouTube-Client-Name": "1",
        "X-YouTube-Client-Version": innertubeConfig.clientVersion,
        Origin: "https://www.youtube.com",
      },
      timeout: 8000,
    },
  );

  const { posts, continuation } = parseContinuationResponse(res.data, mode);
  await writeToken(ctx, query, page + 1, continuation);
  return posts;
}

async function fetchPage(
  ctx: ProviderContext,
  query: string,
  page: number,
): Promise<Post[]> {
  const mode = isShortsQuery(query) ? "shorts" : "videos";
  if (page <= 1) return fetchFirstPage(ctx, query, mode);

  // Make sure a token for this page exists, walking the earlier pages if not.
  let token = await readToken(ctx, query, page);
  for (let p = 1; token === undefined && p < page; p++) {
    if ((await readToken(ctx, query, p + 1)) !== undefined) continue;
    if (p === 1) {
      await fetchFirstPage(ctx, query, mode);
    } else {
      const previous = await readToken(ctx, query, p);
      if (!previous) return []; // chain ended before this page
      await fetchContinuationPage(ctx, query, p, previous, mode);
    }
  }
  token = await readToken(ctx, query, page);
  if (!token) return []; // undefined or "" end marker: past the last page

  try {
    return await fetchContinuationPage(ctx, query, page, token, mode);
  } catch (err) {
    // An expired token must not be retried forever: mark this page as the end.
    await writeToken(ctx, query, page, undefined);
    throw err;
  }
}

export const getPosts = async function ({
  filter,
  page,
  providerContext,
}: {
  filter: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  try {
    return await fetchPage(providerContext, filter || "trending", page || 1);
  } catch (err) {
    console.error("YouTube getPosts error:", err);
    return [];
  }
};

export const getSearchPosts = async function ({
  searchQuery,
  page,
  providerContext,
}: {
  searchQuery: string;
  page: number;
  providerValue: string;
  signal: AbortSignal;
  providerContext: ProviderContext;
}): Promise<Post[]> {
  try {
    return await fetchPage(providerContext, searchQuery, page || 1);
  } catch (err) {
    console.error("YouTube getSearchPosts error:", err);
    return [];
  }
};

/** Live search suggestions for the search box. */
export const getSuggestions = async function ({
  query,
  signal,
  providerContext,
}: {
  query: string;
  signal?: AbortSignal;
  providerContext: ProviderContext;
}): Promise<string[]> {
  const text = (query || "").trim();
  if (!text) return [];
  try {
    const res = await providerContext.axios.get(
      `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=en&q=${encodeURIComponent(
        text,
      )}`,
      { headers: YT_HEADERS, timeout: 4000, signal },
    );
    return parseSuggestions(res.data, 10);
  } catch (err) {
    console.error("YouTube getSuggestions error:", err);
    return [];
  }
};
