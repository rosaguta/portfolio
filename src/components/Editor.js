"use client"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { MDXRemote } from "next-mdx-remote"
import { ArrowLeft, ExternalLink, SquareTerminal } from "lucide-react"
import DisplayQuoteCount from "@/components/Mdx/DisplayQuoteCount"
import { serializePreview } from "@/server/mdxLoader"

const PANEL = "flex flex-col min-h-0 rounded-xl overflow-hidden border border-white/10 bg-neutral-900/85 backdrop-blur-md shadow-2xl shadow-black/50"
const SCROLL = "[scrollbar-width:thin] [scrollbar-color:rgb(107_33_168)_transparent]"
const TITLEBAR = "h-10 shrink-0 flex items-center gap-2 px-3 bg-neutral-950 border-b border-white/5 select-none"

function cursorPosition(textarea) {
  const lines = textarea.value.slice(0, textarea.selectionStart).split("\n")
  return { line: lines.length, col: lines.at(-1).length + 1 }
}

export default function Editor({ posts, currentpost, counts }) {
  const { meta } = currentpost
  const [content, setContent] = useState(currentpost.source)
  const [compiled, setCompiled] = useState({ source: null, mdx: null, error: null })
  const [cursor, setCursor] = useState({ line: 1, col: 1 })

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      const result = await serializePreview(content, meta.id, currentpost.files)
      if (cancelled) return
      setCompiled((prev) => ({ source: content, mdx: result.mdx ?? prev.mdx, error: result.error ?? null }))
    }, 300)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [content, meta.id, currentpost.files])

  const status = compiled.source !== content ? "compiling" : compiled.error ? "error" : "ok"
  const modified = content !== currentpost.source
  const lines = useMemo(() => content.split("\n"), [content])

  const components = {
    DisplayQuoteCount: () => (
      <DisplayQuoteCount quoteCount={counts[0]} rizzCount={counts[1]} insultCount={counts[2]} />
    ),
    LinkIcon: () => <ExternalLink size={20} className="self-center w-5 h-5 rounded-full mx-1" />,
  }

  const handleKeyDown = (e) => {
    if (e.key !== "Tab" || e.shiftKey) return
    e.preventDefault()
    if (!document.execCommand("insertText", false, "  ")) {
      const el = e.currentTarget
      el.setRangeText("  ", el.selectionStart, el.selectionEnd, "end")
      setContent(el.value)
    }
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[url('/Rosey-stars.png')] bg-cover bg-center text-neutral-100">
      {/* Top bar, as on the desktop */}
      <header className="h-10 shrink-0 bg-black/50 flex items-center justify-between px-2">
        <Link href="/" className="flex items-center gap-2 rounded-full px-3 py-1 transition hover:bg-neutral-700/50">
          <ArrowLeft size={16} />
          <span className="text-sm">Desktop</span>
        </Link>
        <p className="font-mono text-sm">
          <span className="text-pink-400">rose</span>
          <span className="text-neutral-500">@</span>
          <span className="text-purple-300">RoseOS</span>
          <span className="text-neutral-500"> — post editor</span>
        </p>
        <span className="w-24" />
      </header>

      <main className="flex-1 min-h-0 flex flex-col lg:flex-row gap-4 p-4 font-mono">
        {/* Posts: a terminal listing */}
        <aside className={`${PANEL} lg:w-60 shrink-0 max-h-48 lg:max-h-none`}>
          <div className={TITLEBAR}>
            <SquareTerminal size={16} className="stroke-purple-300" />
            <span className="text-sm text-neutral-300">~/posts</span>
          </div>
          <div className={`flex-1 overflow-y-auto ${SCROLL} p-3 text-sm`}>
            <p className="mb-2 text-neutral-400">
              <span className="text-pink-400">$</span> ls ~/posts
            </p>
            {posts.map((item) => {
              const active = item.id === meta.id
              return (
                <Link
                  key={item.id}
                  href={`/edit?id=${item.id}`}
                  title={item.title}
                  className={`flex items-center gap-2 rounded-md px-2 py-1 truncate transition-colors ${
                    active ? "bg-purple-800/50 text-pink-300" : "text-neutral-300 hover:bg-white/10"
                  }`}
                >
                  <span className={active ? "text-pink-400" : "text-transparent"}>❯</span>
                  <span className="truncate">{item.slug}.mdx</span>
                </Link>
              )
            })}
            <p className="mt-3 text-neutral-400">
              <span className="text-pink-400">$</span> <span className="animate-pulse">▋</span>
            </p>
          </div>
        </aside>

        {/* Editor: terminal-style text editor */}
        <section className={`${PANEL} flex-1 min-h-64`}>
          <div className={TITLEBAR}>
            <SquareTerminal size={16} className="stroke-purple-300" />
            <span className="text-sm text-neutral-300 truncate">
              nano ~/posts/{meta.slug}.mdx
            </span>
            {modified && <span className="text-xs text-pink-400">[modified]</span>}
          </div>

          {/*
            The text wraps, so one line can take up several rows. To keep the line
            numbers next to the right row, an invisible copy of the text (wrapped the
            same way) sits behind the textarea and sets the height of every row.
            The textarea grows to fit and this outer box does the scrolling.
          */}
          <div className={`flex-1 min-h-0 overflow-y-auto ${SCROLL} bg-black/40 text-sm leading-6`}>
            <div className="relative min-h-full">
              <div aria-hidden className="py-3 select-none">
                {lines.map((line, i) => {
                  const current = i + 1 === cursor.line
                  return (
                    <div key={i} className={`flex ${current ? "bg-white/5" : ""}`}>
                      <span className={`w-12 shrink-0 pr-3 text-right ${current ? "text-pink-400" : "text-neutral-600"}`}>
                        {i + 1}
                      </span>
                      <span className="flex-1 min-w-0 px-3 whitespace-pre-wrap wrap-break-word invisible">
                        {line || " "}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div aria-hidden className="absolute inset-y-0 left-12 border-l border-white/5" />
              <textarea
                name="content"
                aria-label={`Content of ${meta.title}`}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={handleKeyDown}
                onSelect={(e) => setCursor(cursorPosition(e.currentTarget))}
                spellCheck={true}
                className="absolute inset-y-0 right-0 left-12 py-3 px-3 resize-none overflow-hidden bg-transparent outline-none whitespace-pre-wrap wrap-break-word caret-pink-400 selection:bg-purple-700/60"
              />
            </div>
          </div>

          {/* Status line */}
          <div className="h-7 shrink-0 flex items-center justify-between gap-3 bg-neutral-950 border-t border-white/5 text-xs text-neutral-400 select-none">
            <div className="flex items-center h-full">
              <span className="h-full flex items-center bg-purple-800 text-neutral-100 px-3">MDX</span>
              <span className="px-3 truncate">{meta.slug}.mdx{modified && " [+]"}</span>
            </div>
            <div className="flex items-center gap-4 px-3 shrink-0">
              <span>Ln {cursor.line}, Col {cursor.col}</span>
              <span>{lines.length} lines</span>
              <StatusBadge status={status} />
            </div>
          </div>
        </section>

        {/* Preview: looks like a window on the desktop */}
        <section className={`${PANEL} flex-2 min-h-64`}>
          <div className={TITLEBAR}>
            <div className="flex items-center gap-1.5 rounded-md bg-neutral-800 h-7 pl-1 pr-3 min-w-0">
              <img src={meta.icon} alt="" className="h-5 w-5 object-contain shrink-0" />
              <span className="text-sm truncate font-sans">{meta.title}</span>
            </div>
            <span className="flex-1" />
            <a
              href={`/#${meta.slug}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Open the saved post on the desktop"
              title="Open the saved post on the desktop"
              className="w-7 h-7 bg-purple-800 hover:bg-purple-700 rounded-full flex items-center justify-center"
            >
              <ExternalLink size={14} />
            </a>
          </div>

          <div className={`flex-1 min-h-0 overflow-y-auto ${SCROLL} py-3 px-6 md:px-10 font-sans`}>
            {compiled.error && (
              <pre className="mb-4 whitespace-pre-wrap rounded-lg border border-red-500/30 bg-red-950/40 p-3 font-mono text-sm text-red-300">
                <span className="text-red-400">✗ compile error:</span> {compiled.error}
                {compiled.mdx && <span className="block mt-1 text-neutral-500">showing the last version that compiled</span>}
              </pre>
            )}
            {compiled.mdx ? (
              <div className="max-w-none! prose prose-invert w-full md:text-lg relative">
                <MDXRemote {...compiled.mdx} components={components} />
              </div>
            ) : (
              !compiled.error && (
                <p className="font-mono text-sm text-neutral-400">
                  compiling {meta.slug}.mdx <span className="animate-pulse">▋</span>
                </p>
              )
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

function StatusBadge({ status }) {
  if (status === "compiling") return <span className="text-yellow-300 animate-pulse">● compiling</span>
  if (status === "error") return <span className="text-red-400">● error</span>
  return <span className="text-green-500">● ok</span>
}
