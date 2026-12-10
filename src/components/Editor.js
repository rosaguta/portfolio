"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { MDXRemote } from "next-mdx-remote"
import { ExternalLink } from "lucide-react"
import DisplayQuoteCount from "@/components/Mdx/DisplayQuoteCount"
import { serializePreview } from "@/server/mdxLoader"

export default function Editor({ posts, currentpost, counts }) {
  const [content, setContent] = useState(currentpost.source)
  const [mdx, setMdx] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      const result = await serializePreview(content, currentpost.meta.id, currentpost.files)
      if (cancelled) return
      if (result.error) setError(result.error)
      else { setMdx(result.mdx); setError(null) }
    }, 300)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [content, currentpost])

  const components = {
    DisplayQuoteCount: () => (
      <DisplayQuoteCount quoteCount={counts[0]} rizzCount={counts[1]} insultCount={counts[2]} />
    ),
    LinkIcon: () => <ExternalLink size={20} className="self-center w-5 h-5 rounded-full mx-1" />,
  }

  return (
    <div className="flex justify-center max-w-5/6 mx-auto space-x-5 h-screen overflow-hidden">
      <div className="w-auto">
        <h1>POSTS</h1>
        <hr />
        {posts.map((item) => (
          <Link key={item.id} href={`/edit?id=${item.id}`} className="block">
            {item.title}
          </Link>
        ))}
      </div>
      <div className="flex-1 h-svh">
        <h1>EDIT</h1>
        <hr />
        <textarea
          name="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full h-lvh"
        />
      </div>
      <div className="flex-2">
        <h1>PREVIEW</h1>
        <hr />
        <div className="max-w-none! prose prose-invert w-full md:text-lg relative max-h-svh overflow-y-auto">
          {error && <p className="text-red-300">{error}</p>}
          {mdx ? <MDXRemote {...mdx} components={components} /> : <p className="animate-pulse">Loading...</p>}
        </div>
      </div>
    </div>
  )
}