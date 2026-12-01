import React, { useEffect, useState } from 'react';
import { MDXRemote } from 'next-mdx-remote';
import { ExternalLink } from 'lucide-react';
import { getWindowContent } from '@/server/mdxLoader';
import DisplayQuoteCount from './Mdx/DisplayQuoteCount';

// Rendered pages are kept for the session so switching tabs is instant.
const contentCache = new Map();

export function clearContentCache() {
  contentCache.clear();
}

const MdxComponent = ({ source }) => {
  const key = source.id;
  const [state, setState] = useState({ key: null, result: null });

  useEffect(() => {
    if (contentCache.has(key)) return;
    let cancelled = false;
    getWindowContent(key)
      .catch(() => ({ error: 'Something went wrong while loading this page.' }))
      .then((result) => {
        if (!result.error) contentCache.set(key, result);
        if (!cancelled) setState({ key, result });
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const result = contentCache.get(key) ?? (state.key === key ? state.result : null);
  const counts = result?.quoteCount ?? [];

  return (
    <div className="max-w-none! prose prose-invert w-full md:text-lg relative">
      {!result && <p className="animate-pulse">Loading...</p>}
      {result?.error && <p className="text-red-300">{result.error}</p>}
      {result?.mdx && (
        <MDXRemote
          {...result.mdx}
          components={{
            DisplayQuoteCount: () => (
              <DisplayQuoteCount quoteCount={counts[0]} rizzCount={counts[1]} insultCount={counts[2]} />
            ),
            LinkIcon: () => <ExternalLink size={20} className="self-center w-5 h-5 rounded-full mx-1" />,
          }}
        />
      )}
    </div>
  );
};

export default MdxComponent;
