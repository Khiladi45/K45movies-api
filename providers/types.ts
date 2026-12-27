import { AxiosStatic } from "axios";
import * as cheerio from "cheerio";

// Content type for providers (replaces zustand import)
export interface Content {
  provider: string;
  [key: string]: any;
}

// getPosts
export interface Post {
  title: string;
  link: string;
  image: string;
  provider?: string;
  aspectRatio?: number | string;
  borderRadius?: number;
  tag?: string;
  cornerTag?: string;
  // Structured video metadata. Only video providers (e.g. YouTube) fill these;
  // every other provider simply leaves them undefined.
  videoId?: string;
  channelId?: string;
  channelName?: string;
  channelAvatar?: string;
  views?: string; // e.g. "1.2M views"
  publishedTime?: string; // e.g. "2 days ago"
  duration?: string; // e.g. "14:20"; empty for Shorts and live streams
  isShort?: boolean;
  isLive?: boolean;
}

// getComments (video providers): one top-level comment.
export interface Comment {
  id: string;
  author: string;
  authorAvatar?: string;
  text: string;
  publishedTime: string; // e.g. "2 weeks ago"
  likes: string; // e.g. "4.1K"; empty when none
  replyCount: string; // e.g. "11"; empty when none
  // Pass to getComments({ continuation }) to load this comment's replies.
  replyToken?: string;
}

export type TextTracks = {
  title: string;
  language: string;
  type: "application/x-subrip" | "application/ttml+xml" | "text/vtt";
  uri: string;
}[];

export interface SkipInterval {
  title?: string;
  from: number;
  to: number;
}

export interface StreamDrm {
  type: "clearkey" | "widevine" | "playready";
  licenseUrl?: string;
  headers?: Record<string, string>;
  clearKeys?: Record<string, string>;
}

// getStream
export interface Stream {
  server: string;
  link: string;
  type: string;
  downloadOnly?: boolean;
  quality?: "360" | "480" | "720" | "1080" | "2160" | string;
  tag?: string;
  tags?: string[];
  subtitles?: TextTracks;
  headers?: any;
  drm?: StreamDrm;
  skip?: SkipInterval[];
  /** Adaptive (single-track) MP4 files: which track, byte size, codec, kbps. */
  kind?: "video" | "audio" | "dash";
  /** With kind "dash": byte ranges and codec, to build a manifest from. */
  dash?: Record<string, any>;
  /** First stream only: title, channel and views of the video. */
  info?: Record<string, any>;
  size?: number;
  codec?: string;
  bitrate?: number;
}

// getInfo
export interface Info {
  title: string;
  image: string;
  poster?: string;
  logo?: string;
  synopsis: string;
  imdbId: string;
  tmdbId?: string;
  type: string;
  quickDownload?: boolean;
  tags?: string[];
  cast?: string[];
  rating?: string;
  linkList: Link[];
  webUrl?: string;
  // Structured video metadata (see Post). `related` holds the "up next" /
  // related videos shown under a player.
  videoId?: string;
  channelName?: string;
  channelAvatar?: string;
  views?: string;
  publishedTime?: string;
  duration?: string;
  likes?: string;
  aspectRatio?: number;
  isShort?: boolean;
  related?: Post[];
}
// getEpisodeLinks
export interface EpisodeLink {
  title: string;
  link: string;
  description?: string;
  image?: string;
  quickDownload?: boolean;
  skip?: SkipInterval[];
}

export interface Link {
  title: string;
  quality?: string;
  episodesLink?: string;
  quickDownload?: boolean;
  directLinks?: {
    title: string;
    link: string;
    type?: "movie" | "series";
    description?: string;
    image?: string;
    quickDownload?: boolean;
    skip?: SkipInterval[];
  }[];
}

// catalog
export interface Catalog {
  title: string;
  filter: string;
}

export type CatalogList =
  | Catalog[]
  | ((params?: { signal?: AbortSignal; providerContext?: ProviderContext }) => Promise<Catalog[]> | Catalog[]);

export interface ProviderType {
  searchFilter?: string;
  catalog: CatalogList;
  genres: CatalogList;
  blurImage?: boolean;
  nonStreamableServer?: string[];
  nonDownloadableServer?: string[];
  GetStream: ({
    link,
    type,
    signal,
    providerContext,
    isDownload,
  }: {
    link: string;
    type: string;
    signal?: AbortSignal;
    providerContext: ProviderContext;
    isDownload?: boolean;
  }) => Promise<Stream[]>;
  GetHomePosts: ({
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
  }) => Promise<Post[]>;
  GetEpisodeLinks?: ({
    url,
    providerContext,
  }: {
    url: string;
    providerContext: ProviderContext;
  }) => Promise<EpisodeLink[]>;
  GetMetaData: ({
    link,
    provider,
    providerContext,
  }: {
    link: string;
    provider: Content["provider"];
    providerContext: ProviderContext;
  }) => Promise<Info>;
  GetSearchPosts: ({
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
  }) => Promise<Post[]>;
}

// Options to customize the WAF-solving WebView dialog.
// Options to customize the WAF-solving WebView dialog.
export interface OpenWebViewOptions {
  /** Browser identity of the window, for its page and the page's own requests. */
  userAgent?: string;
  /** Text the page shows until the user has completed it. */
  blockedText?: string;
  /** Links the page opens in a new window go to the phone's browser. */
  openLinksInBrowser?: boolean;
  /** Reuse an answer the user gave within this time instead of asking again. */
  reuseMs?: number;
  /** A cookie value the site has stopped accepting: never reused. */
  rejectedCookie?: string;
  /** After the user closes the window, do not reopen it for this long. */
  askAgainMs?: number;
  // Title shown in the dialog header.
  title?: string;
  // Helper text shown under the title.
  description?: string;

  headers?: Record<string, string>;

  waitForCookie?: string;

  force?: boolean;
  // If set, the dialog auto-cancels (rejects) after this many milliseconds.
  timeoutMs?: number;

  // Custom JavaScript injected into the WebView. Can communicate back via:
  // window.ReactNativeWebView.postMessage(JSON.stringify({ __waf: true, data: ... }))
  injectedJavaScript?: string;
}

// Result returned to the provider after the user solves the challenge.
export interface OpenWebViewResult {
  // The page response after the challenge is solved: the rendered HTML of the
  // document (document.documentElement.outerHTML).
  data: string;
  // Cookie header value, e.g. "cf_clearance=abc; other=def".
  cookies: string;
  // Cookies as a name -> value map.
  cookieMap: Record<string, string>;
  // The User-Agent used by the WebView.
  userAgent: string;
  // The URL that was opened.
  url: string;
}

export interface ProviderKvStore {
  get: <T = unknown>(key: string) => Promise<T | undefined>;
  set: (key: string, value: unknown) => Promise<void>;
  delete: (key: string) => Promise<boolean>;
  keys: () => Promise<string[]>;
  clear: () => Promise<void>;
}

interface SettingsFieldBase {
  key: string;
  label: string;
  description?: string;
}

interface SettingsTextField extends SettingsFieldBase {
  type: "text";
  defaultValue?: string;
  placeholder?: string;
}

interface SettingsToggleField extends SettingsFieldBase {
  type: "toggle";
  defaultValue?: boolean;
}

interface SettingsSelectField extends SettingsFieldBase {
  type: "select";
  options: { label: string; value: string }[];
  defaultValue?: string;
}

interface SettingsMultiSelectField extends SettingsFieldBase {
  type: "multiselect";
  options: { label: string; value: string }[];
  defaultValue?: string[];
}

interface SettingsNumberField extends SettingsFieldBase {
  type: "number";
  defaultValue?: number;
  min?: number;
  max?: number;
}

export type SettingsField =
  | SettingsTextField
  | SettingsToggleField
  | SettingsSelectField
  | SettingsMultiSelectField
  | SettingsNumberField;

export type ProviderContext = {
  axios: AxiosStatic;
  commonHeaders: Record<string, string>;
  cheerio: typeof cheerio;
  openWebView: (
    url: string,
    options?: OpenWebViewOptions,
  ) => Promise<OpenWebViewResult>;
  kvStore: ProviderKvStore;
  /** Existing cookies for this source author and URL; does not open a browser. */
  getCookies?: (url: string) => Promise<Record<string, string>>;
};
