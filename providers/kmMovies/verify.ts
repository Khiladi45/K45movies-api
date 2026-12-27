/**
 * KMMovies sits behind Cloudflare's browser check. The app shows the refused
 * page, the user completes the check, and the request is repeated with that
 * browser's session: its cookies only count together with its User-Agent.
 */

// Rows load in parallel and the app has only one verification window.
let pending: Promise<any> | undefined;

export async function getWithCheck(
  url: string,
  axios: any,
  openWebView: any,
  headers: Record<string, string>,
  options: Record<string, any> = {},
): Promise<any> {
  const Referer = url.split("/").slice(0, 3).join("/");
  const request = (extra: Record<string, string> = {}) =>
    axios.get(url, { ...options, headers: { ...headers, Referer, ...extra } });
  try {
    return await request();
  } catch (error: any) {
    if (error.response?.status !== 403 || !openWebView) throw error;
    // The window keeps the phone's own browser identity.
    const { "User-Agent": _ignored, ...shared } = headers;
    pending =
      pending ||
      openWebView(url, {
        title: "Complete the check, then tap Done",
        description: "KMMovies asks every visitor to pass this check.",
        headers: { ...shared, Referer },
        waitForCookie: "cf_clearance",
      }).finally(() => {
        pending = undefined;
      });
    const session = await pending;
    return request({
      Cookie: session.cookies || session.cookie,
      ...(session.userAgent ? { "User-Agent": session.userAgent } : {}),
    });
  }
}
