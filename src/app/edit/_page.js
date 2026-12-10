import Link from "next/link"
import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"
import remarkGfm from "remark-gfm"
import { ExternalLink } from "lucide-react"
import { getPost, listPosts } from "@/server/posts"
import { getQuoteCountOnServer } from "@/server/quoteService"
import DisplayQuoteCount from "@/components/Mdx/DisplayQuoteCount"

export default async function Edit({ searchParams }) {
  const { id } = await searchParams
  const posts = await listPosts()
  const currentpost = await getPost(id ?? posts[0].id)
  const counts = /<DisplayQuoteCount\b/.test(currentpost.content)
    ? (await getQuoteCountOnServer().catch(() => null)) ?? []
    : []
  if (!currentpost) notFound()
  const components = {
    DisplayQuoteCount: () => (
      <DisplayQuoteCount quoteCount={counts[0]} rizzCount={counts[1]} insultCount={counts[2]} />
    ),
    LinkIcon: () => <ExternalLink size={20} className="self-center w-5 h-5 rounded-full mx-1" />,
  }
  return (
    <div className="flex justify-center max-w-3/4 mx-auto space-x-5 h-dvh">
      <div className="w-auto">
        <h1>POSTS</h1>
        <hr />
        {posts.map((item) => (
          <Link key={item.id} href={`/edit?id=${item.id}`} className="block">
            {item.title}
          </Link>
        ))}
      </div>
      <div className="flex-1">
        <h1>EDIT</h1>
        <hr />
        <textarea key={currentpost.meta.id} id="editArea" name="content" defaultValue={currentpost.content} className="w-full h-full" />
      </div>
      <div className="flex-1">
        <h1>PREVIEW</h1>
        <hr />
        <div className="max-w-none! prose prose-invert w-full md:text-lg relative">
          <MDXRemote
            source={currentpost.content}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
            components={components}
          />
        </div>
      </div>
    </div>
  )
}