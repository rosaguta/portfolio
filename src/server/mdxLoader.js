"use server";
import remarkGfm from 'remark-gfm';
import { serialize } from 'next-mdx-remote/serialize';
import { getPost, renderableBody } from './posts';
import { getQuoteCountOnServer } from './quoteService';

/** Serialized MDX for the PocketBase post shown in a desktop window. */
export async function getWindowContent(postId) {
  const post = await getPost(postId);
  if (!post) return { error: 'This page could not be found.' };

  const needsQuoteCount = /<DisplayQuoteCount\b/.test(post.content);
  const [mdx, quoteCount] = await Promise.all([
    serialize(post.content, { mdxOptions: { remarkPlugins: [remarkGfm] } }),
    needsQuoteCount ? getQuoteCountOnServer().catch(() => null) : null,
  ]);
  return { mdx, quoteCount };
}

export async function serializePreview(source, postId, files) {
  try {
    const body = renderableBody(source, postId, files)
    return { mdx: await serialize(body, { mdxOptions: { remarkPlugins: [remarkGfm] } }) }
  } catch (error) {
    return { error: error.message }
  }
}