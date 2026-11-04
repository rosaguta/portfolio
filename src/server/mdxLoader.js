"use server";
import fs from 'node:fs/promises';
import path from 'node:path';
import remarkGfm from 'remark-gfm';
import { serialize } from 'next-mdx-remote/serialize'

const mdxFiles = {
  about_me: 'about_me.mdx',
  portfolio: 'portfolio.mdx',
  quotes: 'quotes.mdx',
};

export async function getMdxContent(pathKey) {
  if (!Object.hasOwn(mdxFiles, pathKey)) {
    throw new Error(`Unknown page: ${pathKey}`);
  }

  const fullPath = path.join(process.cwd(), 'markdown', mdxFiles[pathKey]);
  const fileContent = await fs.readFile(fullPath, 'utf8');

  return serialize(fileContent, {
    parseFrontmatter: true,
    mdxOptions: {
      remarkPlugins: [remarkGfm],
    },
  });
}
