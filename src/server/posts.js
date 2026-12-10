import 'server-only';
import matter from 'gray-matter';
import { cachedFetch, createPocketBase, RECORD_ID_PATTERN } from './pocketbase';

const COLLECTION = 'posts';
const DEFAULT_ICON = '/Rose.png';

/**
 * Fields of the PocketBase `posts` collection:
 *
 *   title   text, required     window/tab title
 *   slug    text, required     unique; used for deep links (/#kessel-sabacc)
 *   label   text               desktop icon label (defaults to the title)
 *   icon    file (1 image)     desktop/tab icon (defaults to /Rose.png)
 *   order   number             lower comes first on the desktop
 *   github  url                adds "View on GitHub" to the context menus
 *   hidden  bool               hides the post from the desktop
 *   editor  text               the post body as MDX
 *   file    files              attachments, used in the body as `pbfile:<name>`
 *
 * Files are served through /api/posts/<id>/files/<name>, so the browser never
 * talks to PocketBase directly.
 */

// Everything the desktop needs, without the (large) post bodies.
const META_FIELDS = 'id,title,slug,label,icon,order,github,hidden,created,updated';

/**
 * PocketBase appends a random `_xxxxxxxxxx` suffix to uploaded file names.
 * Authors may reference a file by its exact stored name or by its original name.
 */
export function findAttachedFile(files, requested) {
  if (!Array.isArray(files) || !requested) return null;
  if (files.includes(requested)) return requested;
  const dot = requested.lastIndexOf('.');
  const stem = dot > 0 ? requested.slice(0, dot) : requested;
  const ext = dot > 0 ? requested.slice(dot) : '';
  return (
    files.find(
      (name) =>
        name.startsWith(`${stem}_`) &&
        name.endsWith(ext) &&
        name.length === stem.length + 11 + ext.length
    ) ?? null
  );
}

export function fileUrl(recordId, fileName) {
  return `/api/posts/${recordId}/files/${encodeURIComponent(fileName)}`;
}

function toMeta(record) {
  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    label: record.label || record.title,
    icon: record.icon ? fileUrl(record.id, record.icon) : DEFAULT_ICON,
    order: record.order ?? 0,
    github: record.github || null,
    hidden: record.hidden === true,
    created: record.created,
    updated: record.updated,
  };
}

/** Metadata for every visible post, ordered for the desktop. */
export async function listPosts() {
  try {
    const pb = createPocketBase();
    const records = await pb.collection(COLLECTION).getFullList({
      filter: 'hidden = false',
      sort: 'order,created',
      fields: META_FIELDS,
      fetch: cachedFetch,
    });
    return records.map(toMeta);
  } catch (error) {
    console.error('[posts] Failed to list posts from PocketBase:', error?.message ?? error);
    return [];
  }
}
export function renderableBody(editor, recordId, files) {
  const { content } = matter(editor ?? '');
  return content.replace(/pbfile:([\w.\-]+)/g, (match, name) => {
    const file = findAttachedFile(files, name);
    return file ? fileUrl(recordId, file) : match;
  });
}


export async function getPostSource(id) {
  if (!RECORD_ID_PATTERN.test(id ?? '')) return null;
  try {
    const pb = createPocketBase();
    const record = await pb.collection(COLLECTION).getOne(id, {
      fields: `${META_FIELDS},editor,file`,
    });
    return { meta: toMeta(record), source: record.editor ?? '', files: record.file ?? [] };
  } catch (error) {
    if (error?.status !== 404) {
      console.error(`[posts] Failed to load post source ${id}:`, error?.message ?? error);
    }
    return null;
  }
}

/** A single post with its MDX body (attachments rewritten to proxy URLs). */
export async function getPost(id) {
  if (!RECORD_ID_PATTERN.test(id ?? '')) return null;
  try {
    const pb = createPocketBase();
    const record = await pb.collection(COLLECTION).getOne(id, {
      fields: `${META_FIELDS},editor,file`,
      fetch: cachedFetch,
    });
    return { meta: toMeta(record), content: renderableBody(record.editor, record.id, record.file) };
  } catch (error) {
    if (error?.status !== 404) {
      console.error(`[posts] Failed to load post ${id}:`, error?.message ?? error);
    }
    return null;
  }
}

/** Upstream URL of a file attached to a post (attachment or icon), or null. */
export async function getPostFileUrl(id, requestedName) {
  if (!RECORD_ID_PATTERN.test(id ?? '') || !/^[\w.\-]+$/.test(requestedName ?? '')) {
    return null;
  }
  try {
    const pb = createPocketBase();
    const record = await pb.collection(COLLECTION).getOne(id, {
      fields: 'id,collectionId,collectionName,file,icon',
      fetch: cachedFetch,
    });
    const files = [...(record.file ?? []), ...(record.icon ? [record.icon] : [])];
    const name = findAttachedFile(files, requestedName);
    return name ? pb.files.getURL(record, name) : null;
  } catch {
    return null;
  }
}
