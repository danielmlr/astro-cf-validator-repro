import type { APIContext } from 'astro';

// Fourth probe, the opposite corner of the third: the body shape of the page
// and the content type of the endpoint. A `ReadableStream` with
// `content-type: application/json`, so the response leaves the Worker chunked
// and without a `Content-Length`, exactly as a rendered page does.
const PROBE = 'streamed-json-probe-v1';

export function GET(context: APIContext): Response {
	context.cache.set({
		lastModified: new Date('2026-08-01T00:00:00Z'),
		etag: `W/"${PROBE}"`,
	});

	const body = new ReadableStream({
		start(controller) {
			controller.enqueue(new TextEncoder().encode(JSON.stringify({ probe: PROBE })));
			controller.close();
		},
	});

	return new Response(body, {
		headers: {
			'content-type': 'application/json',
			'x-etag-mirror': `W/"${PROBE}"`,
		},
	});
}
