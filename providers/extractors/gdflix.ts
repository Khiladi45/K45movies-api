import { throwProviderError } from "../providerErrors";
import { pixelDrainDirect } from "./directFiles";

const mergeCookies = (current: string | undefined, next: string | undefined) => {
  const seen = new Map<string, string>();
  `${current || ""}; ${next || ""}`.split(";").map((part) => part.trim()).filter(Boolean).forEach((value) => {
    const name = value.split("=", 1)[0]?.trim();
    if (name) seen.set(name, value);
  });
  return [...seen.values()].join("; ");
};

const absoluteHref = (href: string, base: string) => {
  try { return new URL(href, base).href; } catch { return href; }
};

/** The player cannot open a web page, so offer it to the browser. */
const browserPage = (link: string) => ({
  server: "GDFlix (download only)",
  link,
  type: "embed",
  downloadOnly: true,
});

export async function gdflixExtractor(
  link: string,
  signal: AbortSignal,
  axios: any,
  cheerio: any,
  headers: Record<string, string>,
  providerContext?: any,
) {
  try {
    let wafCookies: string | undefined;
    try {
      await axios.get(link, { headers, signal });
    } catch (error: any) {
      if (error.response?.status === 403 && providerContext?.openWebView) {
        console.log("gdflix: WAF detected (403), using solver...");
        const baseUrl = link.split("/").slice(0, 3).join("/");
        const wafResult = await providerContext.openWebView(link, {
          title: "Solve the captcha below and click done",
          description: "Required to bypass GDFlix anti-bot protection.",
          headers: { ...headers, Referer: baseUrl },
          force: true,
          waitForCookie: "cf_clearance",
        });
      wafCookies = wafResult.cookies;
      if (wafResult.userAgent) headers["User-Agent"] = wafResult.userAgent;
      } else {
        throw error;
      }
    }

    if (wafCookies) {
      headers["Cookie"] = mergeCookies(headers["Cookie"], wafCookies);
    }

    const streamLinks: any[] = [];
    const res = await axios(`${link}`, { headers, signal });
    console.log("gdflixExtractor", link);
    const data = res.data;
    let $drive = cheerio.load(data);
    // handle if redirected to another link

    if ($drive("body").attr("onload")?.includes("location.replace")) {
      const newLink = $drive("body")
        .attr("onload")
        ?.split("location.replace('")?.[1]
        .split("'")?.[0];

      console.log("newLink", newLink);
      if (newLink) {
        const newRes = await axios.get(newLink, { headers, signal });
        $drive = cheerio.load(newRes.data);
      }
    }

    // try {
    //   const resumeBot = $drive('.fab.fa-artstation').prev().attr('href') || '';
    //   console.log('resumeBot', resumeBot);
    //   const resumeBotRes = await axios.get(resumeBot, {headers});
    //   const resumeBotToken = resumeBotRes.data.match(
    //     /formData\.append\('token', '([a-f0-9]+)'\)/,
    //   )[1];
    //   const resumeBotBody = new FormData();
    //   resumeBotBody.append('token', resumeBotToken);
    //   const resumeBotPath = resumeBotRes.data.match(
    //     /fetch\('\/download\?id=([a-zA-Z0-9\/+]+)'/,
    //   )[1];
    //   const resumeBotBaseUrl = resumeBot.split('/download')[0];
    //   // console.log(
    //   //   'resumeBotPath',
    //   //   resumeBotBaseUrl + '/download?id=' + resumeBotPath,
    //   // );
    //   // console.log('resumeBotBody', resumeBotToken);

    //   const resumeBotDownload = await fetch(
    //     resumeBotBaseUrl + '/download?id=' + resumeBotPath,
    //     {
    //       method: 'POST',
    //       body: resumeBotBody,
    //       headers: {
    //         Referer: resumeBot,
    //         Cookie: 'PHPSESSID=7e9658ce7c805dab5bbcea9046f7f308',
    //       },
    //     },
    //   );
    //   const resumeBotDownloadData = await resumeBotDownload.json();
    //   console.log('resumeBotDownloadData', resumeBotDownloadData.url);
    //   streamLinks.push({
    //     server: 'ResumeBot',
    //     link: resumeBotDownloadData.url,
    //     type: 'mkv',
    //   });
    // } catch (err) {
    //   console.log('ResumeBot link not found', err);
    // }

    const pixelDrain = pixelDrainDirect($drive("a[href*='pixeldrain']").first().attr("href") || "");
    if (pixelDrain) streamLinks.push({ server: "PixelDrain", link: pixelDrain, type: "mkv" });

    /// resume cloud
    try {
      const baseUrl = link.split("/").slice(0, 3).join("/");
      const resumeDrive = $drive(".btn-secondary").attr("href") || "";
      console.log("resumeDrive", resumeDrive);
      if (resumeDrive.includes("indexbot")) {
        const resumeBotRes = await axios.get(resumeDrive, { headers });
        const resumeBotToken = resumeBotRes.data.match(
          /formData\.append\('token', '([a-f0-9]+)'\)/,
        )[1];
        const resumeBotBody = new FormData();
        resumeBotBody.append("token", resumeBotToken);
        const resumeBotPath = resumeBotRes.data.match(
          /fetch\('\/download\?id=([a-zA-Z0-9\/+]+)'/,
        )[1];
        const resumeBotBaseUrl = resumeDrive.split("/download")[0];
        // console.log(
        //   'resumeBotPath',
        //   resumeBotBaseUrl + '/download?id=' + resumeBotPath,
        // );
        // console.log('resumeBotBody', resumeBotToken);

        const resumeBotDownload = await fetch(
          resumeBotBaseUrl + "/download?id=" + resumeBotPath,
          {
            method: "POST",
            body: resumeBotBody,
            headers: {
              Referer: resumeDrive,
              Cookie: "PHPSESSID=7e9658ce7c805dab5bbcea9046f7f308",
            },
          },
        );
        const resumeBotDownloadData = await resumeBotDownload.json();
        console.log("resumeBotDownloadData", resumeBotDownloadData.url);
        streamLinks.push({
          server: "ResumeBot",
          link: resumeBotDownloadData.url,
          type: "mkv",
        });
      } else {
        const url = absoluteHref(resumeDrive, baseUrl);
        const resumeDriveRes = await axios.get(url, { headers });
        const resumeDriveHtml = resumeDriveRes.data;
        const $resumeDrive = cheerio.load(resumeDriveHtml);
        const resumeLink = $resumeDrive(".btn-success,.btn-danger,.btn-primary,a[href*='pixeldrain'],a[href*='r2.dev']").first().attr("href");
        //   console.log('resumeLink', resumeLink);
        // A zipped copy cannot be played.
        if (resumeLink && !/\.zip(?=[?#]|$)/i.test(resumeLink)) {
          streamLinks.push({
            server: "ResumeCloud",
            link: resumeLink,
            type: "mkv",
          });
        }
      }
    } catch (err) {
      console.log("Resume link not found");
    }

    //instant link
    try {
      const seed = $drive(".btn-danger").attr("href") || "";
      if (seed && seed.startsWith("http")) {
        if (seed.includes("url=")) {
          const directPart = decodeURIComponent(seed.split("url=")[1]);
          if (directPart && directPart.startsWith("http")) {
            streamLinks.push({ server: "Instant Download", link: directPart, type: "mkv" });
          }
        }

        try {
          const vRes = await axios.get(seed, {
            headers: { ...headers, Referer: link },
            maxRedirects: 0,
            validateStatus: (s: number) => s >= 200 && s < 400,
            signal,
          });

          const loc = vRes.headers?.location;
          if (loc) {
            let directGoogleUrl: string | null = null;
            if (loc.includes("url=")) {
              directGoogleUrl = decodeURIComponent(loc.split("url=")[1]);
            } else if (loc.includes("googleusercontent.com") || loc.startsWith("http")) {
              directGoogleUrl = loc;
            }
            if (directGoogleUrl && directGoogleUrl.startsWith("http")) {
              streamLinks.push({ server: "Instant Download", link: directGoogleUrl, type: "mkv" });
            }
          } else if (typeof vRes.data === "string") {
            const upMatch = vRes.data.match(/window\.location\.href\s*=\s*["']([^"']+)["']/);
            if (upMatch) {
              const upPath = upMatch[1];
              const vOrigin = new URL(seed).origin;
              const upUrl = upPath.startsWith("http") ? upPath : vOrigin + upPath;
              const upRes = await axios.get(upUrl, {
                headers: { ...headers, Referer: seed },
                signal,
              });
              const loc2 = upRes.headers?.location;
              if (loc2 && loc2.startsWith("http")) {
                streamLinks.push({ server: "Instant Download", link: loc2, type: "mkv" });
              } else if (typeof upRes.data === "string") {
                const $up = cheerio.load(upRes.data);
                const dlBtn = $up("#downloadBtn, a.btn-danger, a.btn-success").attr("href");
                if (dlBtn && dlBtn.startsWith("http")) {
                  streamLinks.push({ server: "Instant Download", link: dlBtn, type: "mkv" });
                }
              }
            }
          }
        } catch {}
      }
    } catch {}

    if (!streamLinks.length) {
      const candidates: string[] = [];
      $drive("a[href], [data-href], [data-url]").each((_i: number, el: any) => {
        const href = $drive(el).attr("href") || $drive(el).attr("data-href") || $drive(el).attr("data-url") || "";
        const value = absoluteHref(href, link);
        if (/gdflix|hubcloud|r2\.dev|pixeldrain|fastdl|gofile/i.test(value)) candidates.push(value);
      });
      const regex = data.match(/https?:\/\/[^"'\s<>]*(?:gdflix|hubcloud|r2\.dev|pixeldrain|fastdl|gofile)[^"'\s<>]*/gi) || [];
      const fallback = candidates[0] || regex[0] || link;
      console.warn("gdflixExtractor: no direct stream found; returning browser page", fallback);
      return [browserPage(fallback)];
    }
    return streamLinks;
  } catch (error) {
    console.warn("gdflixExtractor failed; returning browser page:", (error as any)?.message || error);
    return [browserPage(link)];
  }
}
