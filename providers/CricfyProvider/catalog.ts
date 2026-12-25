import { makeCatalog } from "../liveM3u";

export const catalog = makeCatalog({
  name: "Cricfy",
  url: "https://playlist-storage.pages.dev/PLAYLIST/freelivesports.m3u",
  fallback: [
    "https://iptv-org.github.io/iptv/categories/sports.m3u",
    "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/us.m3u",
    "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8",
  ],
});

export const genres = [];
