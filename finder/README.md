# The finder

`open.html` finds the videos of a web page that is pasted into it. A browser does not let a page read other sites, so this
[Cloudflare Worker](https://developers.cloudflare.com/workers/) reads them. It answers with the videos, and stores nothing.
Links to a video, a playlist, a torrent and magnet links work without it.

To put it online, with an account of Cloudflare (the free plan is enough):

```sh
cd finder
npx wrangler login
npx wrangler deploy
```

Then write the address that `deploy` prints into `FINDER` in `open.html`.

It only answers the website, only reads public addresses, and does not get around protection: what a site refuses, or
what is encrypted (DRM), is not found. Test: `node --test test/finder.test.mjs`.
