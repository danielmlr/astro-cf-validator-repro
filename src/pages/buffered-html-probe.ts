import type { APIContext } from 'astro';

// Third probe. `/etag-probe` and `/html-etag-probe` differ in two properties at
// once: the endpoint returns a string and the page is streamed, and the endpoint
// answers JSON while the page answers HTML. Either property could be what the
// edge reacts to.
//
// This route takes the body shape of the endpoint and the content type of the
// page: a buffered string with `content-type: text/html`.
const PROBE = 'buffered-html-probe-v1';

const HTML =
	'<html lang="en"><head><meta charset="utf-8"><title>Buffered HTML probe</title></head><body><p>buffered-html-probe</p></body></html>';

export function GET(context: APIContext): Response {
	context.cache.set({
		lastModified: new Date('2026-08-01T00:00:00Z'),
		etag: `W/"${PROBE}"`,
	});

	return new Response(HTML, {
		headers: {
			'content-type': 'text/html',
			'x-etag-mirror': `W/"${PROBE}"`,
		},
	});
}
