import { makePosts, makeSearch } from "../liveM3u";
const source = {
  name: "Cricfy",
  url: "https://playlist-storage.pages.dev/PLAYLIST/freelivesports.m3u",
  fallback: [
    "https://iptv-org.github.io/iptv/categories/sports.m3u",
    "https://raw.githubusercontent.com/iptv-org/iptv/master/streams/us.m3u",
    "https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8",
  ],
};
export const getPosts = makePosts(source);
export const getSearchPosts = makeSearch(source);
