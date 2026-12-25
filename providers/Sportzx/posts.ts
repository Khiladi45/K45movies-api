import { makePosts, makeSearch } from "../liveM3u";
const source = {
  name: "SportzX",
  url: "https://rc.sxcce.dpdns.org/url/sportzx",
  fallback: [
    "https://playlist-storage.pages.dev/PLAYLIST/freelivesports.m3u",
    "https://iptv-org.github.io/iptv/categories/sports.m3u",
    "https://raw.githubusercontent.com/doctor-8trange/zyphora/refs/heads/main/data/sony.m3u",
    "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8",
  ],
};
export const getPosts = makePosts(source);
export const getSearchPosts = makeSearch(source);
