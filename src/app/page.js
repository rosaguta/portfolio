import Desktop from '@/components/Desktop';
import { listPosts } from '@/server/posts';

// Re-check PocketBase for new or edited posts at most once a minute.
export const revalidate = 60;

export default async function Home() {
  const posts = await listPosts();
  return <Desktop posts={posts} />;
}
