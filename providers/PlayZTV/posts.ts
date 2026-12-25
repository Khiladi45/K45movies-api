import { makePosts, makeSearch } from "../liveM3u";
const source = {
  name: "PlayZTV",
  url: "https://rc.sxcce.dpdns.org/url/playz",
  fallback: [
    "https://playlist-storage.pages.dev/PLAYLIST/playboxtv.m3u",
    "https://playlist-storage.pages.dev/PLAYLIST/DangalPlay.m3u",
    "https://iptv-org.github.io/iptv/countries/in.m3u",
    "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8",
  ],
};
export const getPosts = makePosts(source);
export const getSearchPosts = makeSearch(source);
