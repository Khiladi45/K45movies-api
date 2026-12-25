import { makeCatalog } from "../liveM3u";

export const catalog = makeCatalog({
  name: "Jio TV+",
  url: "https://sxcce.dpdns.org/jtv.m3u",
  fallback: [
    "https://playlist-storage.pages.dev/PLAYLIST/playboxtv.m3u",
    "https://playlist-storage.pages.dev/PLAYLIST/DangalPlay.m3u",
    "https://iptv-org.github.io/iptv/countries/in.m3u",
    "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8",
  ],
});

export const genres = [];
