import { makePosts, makeSearch } from "../liveM3u";
const source = {
  name: "SportzX",
  url: "https://rc.sxcce.dpdns.org/url/sportzx",
  fallback: [
    "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/in.m3u",
    "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/us.m3u",
    "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8",
  ],
};
export const getPosts = makePosts(source);
export const getSearchPosts = makeSearch(source);
