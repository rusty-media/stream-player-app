import test from "node:test";
import assert from "node:assert/strict";
import { appLink, findVideos, openLink, readLink, readPage } from "../finder.js";
import worker, { isPublic, reader } from "../finder/worker.js";

const site = (pages) => async (url) => {
  if (!(url in pages)) throw new Error("refused");
  const [type, text] = pages[url];
  return { url, type, text };
};

test("reads a link out of what was shared", () => {
  assert.equal(readLink("Look at this https://a.example/film?x=1 "), "https://a.example/film?x=1");
  assert.equal(readLink("a.example/film"), "https://a.example/film");
  assert.equal(readLink("magnet:?xt=urn:btih:abc&dn=x"), "magnet:?xt=urn:btih:abc&dn=x");
  for (const bad of ["", "hello there", "javascript:alert(1)", "file:///etc/passwd"]) assert.equal(readLink(bad), null, bad);
});

test("finds what the tags name", () => {
  const page = readPage(`<title>Old</title><meta property="og:title" content="A &amp; B">
    <video src="/clip"></video><source src="b_720p.mp4?a=1&amp;b=2" type="video/mp4"><source srcset="x.webp" src="pic.jpg" type="image/jpeg">
    <track src="s.vi.vtt" srclang="vi" label="Tiếng Việt"><iframe src="//p.example/e/1"></iframe>
    <a href="magnet:?xt=urn:btih:abc&amp;dn=x">m</a>`, "https://a.example/w/");
  assert.equal(page.title, "A & B");
  assert.deepEqual(page.videos.map((v) => [v.url, v.height]), [["https://a.example/clip", 0], ["https://a.example/w/b_720p.mp4?a=1&b=2", 720]]);
  assert.deepEqual(page.subtitles, [{ url: "https://a.example/w/s.vi.vtt", lang: "vi", label: "Tiếng Việt" }]);
  assert.deepEqual(page.frames, ["https://p.example/e/1"]);
  assert.deepEqual(page.magnets, ["magnet:?xt=urn:btih:abc&dn=x"]);
});

test("finds addresses in scripts, and leaves out advertisements and previews", () => {
  const page = readPage(String.raw`<script>x={"u":"https:\/\/c.example\/v\/list.m3u8?t=1\u0026z=2","p":"https://c.example/preview.mp4","ad":"https://x.doubleclick.net/a.mp4"}</script>`, "https://a.example/");
  assert.deepEqual(page.videos.map((v) => v.url), ["https://c.example/v/list.m3u8?t=1&z=2"]);
});

test("goes into frames, puts the best first and leaves protected ones out", async () => {
  const get = site({
    "https://a.example/": ["text/html", `<title>Film</title><iframe src="https://p.example/e"></iframe><iframe src="https://gone.example/"></iframe><video src="small_360p.mp4">`],
    "https://p.example/e": ["text/html", `<script>a="https://p.example/all.m3u8",b="https://p.example/locked.m3u8"</script>`],
    "https://p.example/all.m3u8": ["application/x-mpegurl", "#EXTM3U\n#EXT-X-STREAM-INF:RESOLUTION=1920x1080\n1.m3u8"],
    "https://p.example/locked.m3u8": ["application/x-mpegurl", "#EXTM3U\n#EXT-X-KEY:METHOD=SAMPLE-AES"],
  });
  const found = await findVideos("https://a.example/", get);
  assert.deepEqual(found.videos.map((v) => [v.url, v.height]), [["https://p.example/all.m3u8", 1080], ["https://a.example/small_360p.mp4", 360]]);
  assert.equal(found.locked, 1);
  assert.equal(found.title, "Film");
  await assert.rejects(findVideos("https://gone.example/", get));
});

test("a link to a video needs no server", async () => {
  const never = () => assert.fail("was read");
  for (const link of ["https://a.example/x.m3u8?k=1", "https://a.example/x.mp4", "magnet:?xt=urn:btih:abc", "https://a.example/x.torrent"]) {
    assert.equal((await findVideos(link, never)).videos[0].url, link);
  }
});

test("the links that open the app", () => {
  const link = appLink("https://a.example/x.m3u8?a=1;b#t", "Phim; hay", [{ url: "https://a.example/s.vtt", lang: "vi", label: "" }]);
  assert.equal(link, "https://a.example/x.m3u8?a=1;b#stream-player&title=Phim%3B%20hay&sub=https%3A%2F%2Fa.example%2Fs.vtt&lang=vi");
  const intent = openLink(link, "android", "https://b.example/#get");
  // Android splits at the last "#".
  assert.equal(intent.slice(0, intent.lastIndexOf("#")), "intent:" + link.slice("https:".length));
  assert.match(intent, /#Intent;.*scheme=https;type=video\/mp4;package=.*;S\.browser_fallback_url=https%3A%2F%2Fb\.example%2F%23get;end$/);
  assert.match(openLink("magnet:?xt=urn:btih:abc", "android", "x"), /^intent:\?xt=urn:btih:abc#Intent;.*scheme=magnet;package/);
  assert.equal(openLink("https://a.example/x", "mac", "x"), "stream-player://open?url=https%3A%2F%2Fa.example%2Fx");
});

test("the server only reads public sites, also after a redirect", async () => {
  for (const bad of ["http://127.0.0.1/", "http://2130706433/", "http://[::1]/", "http://localhost/", "http://router.local/", "https://a.example:8080/", "https://u:p@a.example/", "ftp://a.example/"]) assert.equal(isPublic(bad), false, bad);
  assert.equal(isPublic("https://a.example/x"), true);
  const moved = reader(async () => new Response(null, { status: 302, headers: { location: "http://192.168.1.1/" } }));
  await assert.rejects(moved("https://a.example/"), /not-public/);
});

test("the server only answers the website", async () => {
  const ask = (origin, method = "POST", body = '{"url":"https://a.example/x.mp4"}') => worker.fetch(new Request("https://w.example/", { method, body: method === "POST" ? body : undefined, headers: { origin } }), {});
  assert.equal((await ask("https://evil.example")).status, 403);
  const ok = await ask("https://rusty-media.github.io");
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).videos[0].url, "https://a.example/x.mp4");
  assert.equal((await ask("https://rusty-media.github.io", "OPTIONS")).status, 204);
  assert.equal((await ask("https://rusty-media.github.io", "POST", '{"url":"http://10.0.0.1/"}')).status, 400);
  assert.equal((await ask("https://rusty-media.github.io", "POST", "x")).status, 400);
});
