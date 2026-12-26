// The small server behind open.html: a page in a browser may not read other sites, so this reads them for it.
// It answers with the videos it found, never with the page, and keeps nothing. See README.md in this folder.
import { findVideos } from "../finder.js";

const SITE = "https://rusty-media.github.io";
const MOST_TEXT = 4 << 20, MOST_REQUESTS = 30, TIME = 8000;

/** Only public sites: no addresses of a network at home, no ports of other services. */
export function isPublic(link) {
  const { protocol, hostname, port, username } = new URL(link);
  return /^https?:$/.test(protocol) && !port && !username && hostname.includes(".") && !/^[\d.]+$|:/.test(hostname) && !/\.(local|internal|localhost|lan|home|arpa)\.?$/i.test(hostname);
}

export function reader(fetch) {
  let left = MOST_REQUESTS;
  return async (link) => {
    let url = link, answer;
    for (let hop = 0; ; hop++) {
      if (!isPublic(url)) throw new Error("not-public");
      if (left-- <= 0 || hop > 5) throw new Error("too-much");
      answer = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(TIME), headers: { "user-agent": "Mozilla/5.0 (compatible; StreamPlayer)", accept: "text/html,*/*;q=0.8" } });
      const next = answer.status >= 300 && answer.status < 400 && answer.headers.get("location");
      if (!next) break;
      await answer.body?.cancel();
      url = new URL(next, url).href;
    }
    const type = answer.headers.get("content-type") ?? "";
    if (!answer.ok) { await answer.body?.cancel(); throw new Error("refused"); }
    if (!/text|html|json|xml|mpegurl/i.test(type)) { await answer.body?.cancel(); return { url, type, text: null }; }
    const pieces = new TextDecoder(), body = answer.body.getReader();
    let text = "", size = 0;
    for (;;) {
      const { done, value } = await body.read();
      if (done) break;
      size += value.length; text += pieces.decode(value, { stream: true });
      if (size > MOST_TEXT) { await body.cancel(); break; }
    }
    return { url, type, text };
  };
}

export default {
  async fetch(request, env) {
    const headers = { "access-control-allow-origin": SITE, "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST", "cache-control": "no-store", vary: "origin" };
    const say = (status, body) => new Response(body && JSON.stringify(body), { status, headers: { ...headers, "content-type": "application/json" } });
    if (request.headers.get("origin") !== SITE) return say(403, { error: "origin" });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return say(405, { error: "method" });
    const from = request.headers.get("cf-connecting-ip") ?? "";
    if (env?.LIMIT && !(await env.LIMIT.limit({ key: from })).success) return say(429, { error: "too-often" });
    try {
      // In the body, not in the address: addresses end up in logs.
      const { url } = JSON.parse((await request.text()).slice(0, 8192));
      return say(200, await findVideos(new URL(url).href, reader((...a) => fetch(...a))));
    } catch (e) {
      return say(e.message === "not-public" || e instanceof TypeError || e instanceof SyntaxError ? 400 : 502, { error: "unreachable" });
    }
  },
};
