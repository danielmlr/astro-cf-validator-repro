import type { APIContext } from 'astro';

// Probe for a separate question: does an `ETag` written by the cache layer
// survive to the client on Workers?
//
// `cache.set({ etag })` goes through `setConditionalHeaders()`, which writes the
// `ETag` header. The same value is mirrored into a header of our own, which
// nothing on the platform has a reason to touch. If the mirror arrives and the
// `ETag` does not, the platform stripped it.
const PROBE = 'probe-v1';

export function GET(context: APIContext): Response {
	context.cache.set({
		lastModified: new Date('2026-08-01T00:00:00Z'),
		etag: `W/"${PROBE}"`,
	});

	return new Response(JSON.stringify({ probe: PROBE }), {
		headers: {
			'content-type': 'application/json',
			'x-etag-mirror': `W/"${PROBE}"`,
		},
	});
}
