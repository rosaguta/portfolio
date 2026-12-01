import 'server-only';
import PocketBase from 'pocketbase';

export const POCKETBASE_URL =
  process.env.POCKETBASE_URL || 'https://pocketbase.rosevanleeuwen.com';

// How long (in seconds) PocketBase responses may be reused before refetching.
export const POSTS_REVALIDATE_SECONDS = 60;

// PocketBase record ids are 15 lowercase alphanumerics.
export const RECORD_ID_PATTERN = /^[a-z0-9]{15}$/;

/**
 * Creates a fresh PocketBase client per call so no auth state or request
 * cancellation leaks between concurrent server requests.
 * The posts collection is publicly readable, so no credentials are needed here.
 */
export function createPocketBase() {
  const pb = new PocketBase(POCKETBASE_URL);
  pb.autoCancellation(false);
  return pb;
}

/** fetch implementation for the SDK that lets Next.js cache the response. */
export function cachedFetch(url, config) {
  return fetch(url, {
    ...config,
    next: { revalidate: POSTS_REVALIDATE_SECONDS },
  });
}
