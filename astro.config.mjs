import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import { defineConfig } from 'astro/config';

export default defineConfig({
	output: 'server',
	adapter: cloudflare(),
	cache: { provider: cacheCloudflare() },
	// Astro inlines small stylesheets by default. The reproduction needs the
	// stylesheet as a content-hashed file under /_astro/, because that file is
	// what the next deploy renames and deletes.
	build: { inlineStylesheets: 'never' },
	// Every route needs a rule. Without `maxAge` or `tags` the cache layer returns
	// early and writes no headers at all.
	routeRules: {
		'/': { maxAge: 300 },
		'/etag-probe': { maxAge: 300 },
		'/html-etag-probe': { maxAge: 300 },
		'/buffered-html-probe': { maxAge: 300 },
		'/streamed-json-probe': { maxAge: 300 },
	},
});
