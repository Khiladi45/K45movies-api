import { makeCatalog } from "../liveM3u";

export const catalog = makeCatalog({
  name: "Jio TV+",
  url: "https://sxcce.dpdns.org/jtv.m3u",
  fallback: [
    "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/in.m3u",
    "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8",
  ],
});

export const genres = [];
