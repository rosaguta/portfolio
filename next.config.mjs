/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['next-mdx-remote'],
  output: 'standalone',
  reactStrictMode: true,
  images: {
    remotePatterns: [
      new URL('https://rosevanleeuwen.com')
    ]
  },
}

export default nextConfig
