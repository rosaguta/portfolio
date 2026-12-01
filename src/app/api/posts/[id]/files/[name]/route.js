import { getPostFileUrl } from '@/server/posts';

// Proxies files attached to PocketBase posts so the browser only talks to this site.
export async function GET(_request, { params }) {
  const { id, name } = await params;
  const upstreamUrl = await getPostFileUrl(id, decodeURIComponent(name));
  if (!upstreamUrl) {
    return new Response('Not found', { status: 404 });
  }

  const upstream = await fetch(upstreamUrl, { next: { revalidate: 3600 } });
  if (!upstream.ok || !upstream.body) {
    return new Response('File unavailable', { status: upstream.status === 404 ? 404 : 502 });
  }

  const contentType = upstream.headers.get('content-type') ?? 'application/octet-stream';
  const headers = {
    'Content-Type': contentType,
    'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    'X-Content-Type-Options': 'nosniff',
  };
  if (/svg|html|xml/i.test(contentType)) {
    // Uploaded SVG/HTML must never be able to run scripts on this origin.
    headers['Content-Security-Policy'] =
      "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox";
  }

  return new Response(upstream.body, { headers });
}
