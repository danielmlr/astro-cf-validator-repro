# Reproduction: a code-only deploy is answered `304`

A returning visitor keeps HTML from the previous build, and that HTML points at
`/_astro/*` files the deploy deleted. The page renders correctly for anyone
arriving fresh, so nothing shows up server-side.

Filed against `withastro/astro`. One page and one stylesheet. No CMS, no
framework integration, no bindings.

Measured on Astro 7.2.6 with `@astrojs/cloudflare` 14.2.4.

## Why this is not on StackBlitz

The Astro bug report template notes that StackBlitz does not support
`@astrojs/cloudflare`. The `304` also needs two real deployments: it is the
answer to a conditional request from a client that still holds the previous
build's HTML, and `wrangler dev` does not produce it.

## What the project contains

- `src/pages/index.astro` seeds a validator with
  `Astro.cache.set({ lastModified: … })` and loads a stylesheet. A live content
  collection's `cacheHint` produces the same thing on its own.
- `src/styles/site.css` is the file that changes in step 2. `inlineStylesheets`
  is off, so the build emits it as a content-hashed `/_astro/*.css`.
- `astro.config.mjs` puts a `maxAge` rule on the route. Without `maxAge` or
  `tags` the cache layer returns early and writes no headers.

## Steps

```bash
pnpm install
pnpm build
npx wrangler deploy
```

Then, with `HOST` set to the deployed worker:

```bash
HOST=https://astro-cf-validator-repro.<subdomain>.workers.dev

# 1. The validator and the asset URL of the first build.
LM=$(curl -sSI "$HOST/" | awk -F': ' 'tolower($1)=="last-modified"{print $2}' | tr -d '\r')
CSS=$(curl -s "$HOST/" | grep -oE '/_astro/[A-Za-z0-9._-]+\.css' | head -1)
echo "$LM"
echo "$CSS"

# 2. Change one value in src/styles/site.css, nothing else. Then deploy again.
pnpm build && npx wrangler deploy

# 3. The returning visitor: same validator, unchanged content, new build.
curl -so /dev/null -w 'html: %{http_code}\n' -H "If-Modified-Since: $LM" "$HOST/"
curl -so /dev/null -w 'old css: %{http_code}\n' "$HOST$CSS"
```

Observed: `html: 304` and `old css: 404`. The browser keeps HTML whose
stylesheet is gone, and the page renders without CSS.

`Last-Modified` is the only validator the response carries, and it describes the
content. A deploy that changes only code leaves it standing.

## The `ETag` probes

Whether a provider-set `ETag` reaches the client is a separate question. The
branch [`etag-probes`](https://github.com/danielmlr/astro-cf-validator-repro/tree/etag-probes)
adds four routes that answer it and keeps everything else the same.

## Note on the deploy

`wrangler deploy` provisions a KV namespace for Astro sessions on first run,
because the adapter enables sessions by default. Delete it along with the Worker
when you are done.
