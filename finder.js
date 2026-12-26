// Finds the videos of a web page in its text, and makes the links that open the app.
// Used by open.html, by finder/worker.js and by the tests, so there is nothing of a browser in here.
// Nothing of a page is run: an address that its player only makes up while it runs is not found.

const FILES = ["mp4", "webm", "mkv", "m4v", "mov"];
const SUBTITLES = ["vtt", "srt", "ass", "ssa"];
const ADS = ["doubleclick.net", "googlesyndication.com", "imasdk.googleapis.com", "2mdn.net", "adnxs.com"];
const PACKAGE = "io.github.thanhngochoang.streamplayer";
const MOST = { frames: 4, steps: 2, videos: 20, lists: 6, subtitles: 30 };

export const isMagnet = (link) => /^magnet:\?/i.test(link);

/** What was pasted as an address, or null. Other apps often share a text with the link in it. */
export function readLink(text) {
  const found = /magnet:\?\S+|https?:\/\/\S+/i.exec(text)?.[0] ?? (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(text.trim()) ? `https://${text.trim()}` : null);
  if (!found || isMagnet(found)) return found;
  try { return new URL(found).href; } catch { return null; }
}

/** "hls", "file", "dash", "torrent", "subtitle", or null for everything else. */
export function kindOf(url, type = "") {
  const file = new URL(url).pathname.split("/").pop();
  const end = file.includes(".") ? file.split(".").pop().toLowerCase() : "";
  const mime = type.split(";")[0].trim().toLowerCase();
  if (mime.includes("mpegurl") || end === "m3u8") return "hls";
  if (mime === "application/dash+xml" || end === "mpd") return "dash";
  if (mime === "application/x-bittorrent" || end === "torrent") return "torrent";
  if (SUBTITLES.includes(end) || mime === "text/vtt") return "subtitle";
  if ((mime.startsWith("video/") && mime !== "video/ogg") || (FILES.includes(end) && !/^(text|image)\//.test(mime))) return "file";
  return null;
}

const decode = (text) => text
  .replace(/&#(x[0-9a-f]+|\d+);/gi, (all, n) => { try { return String.fromCodePoint(/^x/i.test(n) ? parseInt(n.slice(1), 16) : Number(n)); } catch { return all; } })
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)].map((m) => [m[1].toLowerCase(), decode(m[2] ?? m[3] ?? m[4])]));
const full = (link, base) => { try { const url = new URL(link.trim(), base); return /^https?:$/.test(url.protocol) ? url.href : null; } catch { return null; } };
const heightOf = (text) => Number(/(?:^|[^\d])(2160|1440|1080|720|576|540|480|360|240|144)p?(?![\d])/.exec(text)?.[1] ?? 0);

/** What the text of a page names. */
export function readPage(html, base) {
  const page = { title: "", videos: [], subtitles: [], magnets: [], frames: [] };
  const seen = new Set();
  const add = (link, type, about = {}) => {
    const url = link && full(link, base);
    if (!url || seen.has(url) || ADS.some((h) => new URL(url).hostname === h || new URL(url).hostname.endsWith("." + h))) return;
    const kind = kindOf(url, type);
    if (!kind) return;
    seen.add(url);
    if (kind === "subtitle") page.subtitles.push({ url, lang: about.srclang ?? "", label: about.label ?? "" });
    else page.videos.push({ url, kind, height: heightOf(about.label ?? about.size ?? about.res ?? "") || heightOf(new URL(url).pathname) });
  };
  const meta = {};
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attributes(tag), name = (a.property ?? a.name ?? "").toLowerCase();
    if (name && a.content) meta[name] ??= a.content;
  }
  page.title = (meta["og:title"] ?? meta["twitter:title"] ?? decode(/<title[^>]*>([^<]*)/i.exec(html)?.[1] ?? "")).replace(/\s+/g, " ").trim().slice(0, 200);
  for (const [tag, name] of html.matchAll(/<(video|source|track|iframe|embed|a)\b[^>]*>/gi)) {
    const a = attributes(tag), kind = name.toLowerCase(), link = a.src ?? a["data-src"];
    if (kind === "a") { if (isMagnet(a.href ?? "")) page.magnets.push(a.href); else if (/\.torrent(\?|$)/i.test(a.href ?? "")) add(a.href); }
    else if (kind === "iframe" || kind === "embed") { const url = link && full(link, base); if (url && !page.frames.includes(url)) page.frames.push(url); }
    else if (kind === "track") add(link, "text/vtt", a);
    // A source of a picture or a sound has its own type.
    else if (!/^(image|audio)\//.test(a.type ?? "")) add(link, kind === "video" ? "video/mp4" : a.type, a);
  }
  for (const name of ["og:video:secure_url", "og:video:url", "og:video", "twitter:player:stream"]) {
    const type = meta["og:video:type"] ?? "";
    if (meta[name] && kindOf(full(meta[name], base) ?? "http://none/", /^video\//.test(type) ? type : "")) add(meta[name], type);
    else if (meta[name] && full(meta[name], base) && !page.frames.includes(full(meta[name], base))) page.frames.push(full(meta[name], base));
  }
  // The data and scripts of the page: addresses in quotes, with the slashes as JSON and JavaScript write them.
  const plain = html.replace(/\\u002f/gi, "/").replace(/\\u0026/gi, "&").replace(/\\\//g, "/");
  for (const [, link] of plain.matchAll(/["'`]((?:https?:)?\/{1,2}[^"'`\s<>\\]+?\.(?:m3u8|mpd|mp4|webm|mkv|m4v|mov|vtt|srt)(?:\?[^"'`\s<>\\]*)?)["'`]/gi)) {
    const link2 = decode(link);
    if (!/(preview|thumb|sprite|storyboard)/i.test(link2.split("/").pop())) add(link2);
  }
  page.magnets = [...new Set(page.magnets)];
  return page;
}

/** What matters of an HLS playlist, or null if the text is none. */
export function readPlaylist(text) {
  if (!text.trimStart().startsWith("#EXTM3U")) return null;
  const heights = [...text.matchAll(/RESOLUTION=\d+x(\d+)/gi)].map((m) => Number(m[1]));
  return {
    all: /#EXT-X-STREAM-INF/.test(text),
    drm: /METHOD=SAMPLE-AES|com\.widevine|edef8ba9|com\.microsoft\.playready|com\.apple\.streamingkeydelivery/i.test(text),
    height: Math.max(0, ...heights),
  };
}

/** Finds the videos that a link leads to. `get(url)` answers `{ url, type, text }`, with `text` null for what is no text.
 * The best one is first. Throws what `get` throws for the link itself. */
export async function findVideos(link, get) {
  if (isMagnet(link)) return { title: "", videos: [{ url: link, kind: "torrent", height: 0 }], subtitles: [], locked: 0 };
  const known = kindOf(link);
  if (known && known !== "subtitle" && known !== "dash") return { title: "", videos: [{ url: link, kind: known, height: heightOf(link) }], subtitles: [], locked: 0 };
  const result = { title: "", videos: [], subtitles: [], locked: 0 }, visited = new Set();
  const visit = async (url, step) => {
    if (visited.has(url)) return;
    visited.add(url);
    const answer = await get(url);
    const kind = kindOf(answer.url, answer.type);
    if (kind && kind !== "subtitle") return void result.videos.push({ url: answer.url, kind, height: 0 });
    if (!answer.text) return;
    const page = readPage(answer.text, answer.url);
    result.title ||= page.title;
    result.videos.push(...page.videos, ...page.magnets.map((m) => ({ url: m, kind: "torrent", height: 0 })));
    result.subtitles.push(...page.subtitles);
    // A frame that does not answer must not hide what the page itself has.
    if (step < MOST.steps) await Promise.allSettled(page.frames.slice(0, MOST.frames).map((f) => visit(f, step + 1)));
  };
  await visit(link, 0);
  const once = (list) => [...new Map(list.map((v) => [v.url, v])).values()];
  let videos = once(result.videos);
  // The app does not play these.
  const dash = videos.filter((v) => v.kind === "dash").length;
  videos = videos.filter((v) => v.kind !== "dash");
  await Promise.allSettled(videos.filter((v) => v.kind === "hls").slice(0, MOST.lists).map(async (v) => {
    const list = readPlaylist((await get(v.url)).text ?? "");
    if (list) Object.assign(v, { all: list.all, drm: list.drm, height: list.height || v.height });
  }));
  result.locked = videos.filter((v) => v.drm).length;
  const rank = (v) => (v.kind === "hls" ? (v.all ? 3 : 2) : v.kind === "file" ? 1 : 0);
  result.videos = videos.filter((v) => !v.drm).sort((a, b) => rank(b) - rank(a) || b.height - a.height).slice(0, MOST.videos);
  result.dash = result.videos.length ? 0 : dash;
  result.subtitles = once(result.subtitles).slice(0, MOST.subtitles);
  return result;
}

/** The link with its title and subtitles. The same as `appLink` of the extension; `WebLink` of the app reads it. */
export function appLink(url, title, subtitles = []) {
  if (isMagnet(url)) return url;
  const part = (name, value) => (value ? `&${name}=${encodeURIComponent(value)}` : "");
  const notes = part("title", title?.trim()) + subtitles.map((s) => part("sub", s.url) + part("lang", s.lang) + part("label", s.label)).join("");
  return notes ? `${url.split("#")[0]}#stream-player${notes}` : url;
}

/** What a button has to open so that the app plays a link. Android has no `stream-player://` yet: version 0.4.0
 * takes web links as a video, whatever they are, and magnet links. `fallback` opens if the app is not installed. */
export function openLink(link, system, fallback) {
  if (system !== "android") return `stream-player://open?url=${encodeURIComponent(link)}`;
  const [, scheme, rest] = /^([a-z]+):(.*)$/is.exec(link);
  const type = isMagnet(link) ? "" : "type=video/mp4;";
  return `intent:${rest}#Intent;action=android.intent.action.VIEW;scheme=${scheme.toLowerCase()};${type}package=${PACKAGE};S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
}
