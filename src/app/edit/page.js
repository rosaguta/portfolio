import { notFound } from "next/navigation"
import { getPostSource, listPosts } from "@/server/posts"
import { getQuoteCountOnServer } from "@/server/quoteService"
import Editor from "@/components/Editor"

export default async function Edit({ searchParams }) {
  const { id } = await searchParams
  const posts = await listPosts()
  const currentpost = await getPostSource(id ?? posts[0]?.id)
  if (!currentpost) notFound()

  const counts = (await getQuoteCountOnServer().catch(() => null)) ?? []

  return <Editor key={currentpost.meta.id} posts={posts} currentpost={currentpost} counts={counts} />
}
