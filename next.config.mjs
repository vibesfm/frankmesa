/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 604800,
  },
  async rewrites() {
    return [
      { source: '/', destination: '/frank/index.html' },
      { source: '/privacy', destination: '/frank/privacy.html' },
      { source: '/writing/building-small-products-without-unnecessary-subscriptions-or-complexity', destination: '/frank/writing/building-small-products-without-unnecessary-subscriptions-or-complexity.html' },
      { source: '/writing/what-25-years-in-business-taught-me-before-becoming-a-founder', destination: '/frank/writing/what-25-years-in-business-taught-me-before-becoming-a-founder.html' },
    ]
  },
  async headers() {
    return [
      {
        source: '/old/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      },
    ]
  },
}

export default nextConfig
