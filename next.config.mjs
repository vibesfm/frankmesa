/** @type {import('next').NextConfig} */
const nextConfig = {
  // Let explicit legacy redirects handle slash variants in a single hop.
  skipTrailingSlashRedirect: true,
  async redirects() {
    const origin = 'https://www.frankmesa.com'
    const articles = [
      'building-small-products-without-unnecessary-subscriptions-or-complexity',
      'what-25-years-in-business-taught-me-before-becoming-a-founder',
    ]
    return [
      ...['/frank', '/frank/', '/frank/index.html', '/frank/index.html/'].map(source => ({ source, destination: `${origin}/`, permanent: true })),
      ...articles.flatMap(slug => [
        ...[`/frank/writing/${slug}.html`, `/frank/writing/${slug}.html/`, `/frank/writing/${slug}`, `/frank/writing/${slug}/`].map(source => ({ source, destination: `${origin}/writing/${slug}`, permanent: true })),
        { source: `/writing/${slug}/`, destination: `${origin}/writing/${slug}`, permanent: true },
      ]),
      { source: '/guides/', destination: '/guides', permanent: true },
      ...['/frank/privacy.html', '/frank/privacy.html/', '/frank/privacy', '/frank/privacy/', '/privacy/'].map(source => ({ source, destination: `${origin}/privacy`, permanent: true })),
      { source: '/:path*', has: [{ type: 'host', value: 'frankmesa.com' }], destination: `${origin}/:path*`, permanent: true },
    ]
  },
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
      { source: '/guides/download', destination: '/frank/guide-download.html' },
      { source: '/guides', destination: '/frank/guides.html' },
      { source: '/writing/building-small-products-without-unnecessary-subscriptions-or-complexity', destination: '/frank/writing/building-small-products-without-unnecessary-subscriptions-or-complexity.html' },
      { source: '/writing/what-25-years-in-business-taught-me-before-becoming-a-founder', destination: '/frank/writing/what-25-years-in-business-taught-me-before-becoming-a-founder.html' },
    ]
  },
  async headers() {
    return [
      ...['/', '/privacy', '/guides', '/frank/guides.html', '/guides/download', '/frank/guide-download.html', '/500', '/500/', '/writing/:path*', '/old/:path*'].map(source => ({
        source,
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; upgrade-insecure-requests" },
        ],
      })),
      ...['/old/:path*', '/guides', '/frank/guides.html', '/guides/download', '/frank/guide-download.html', '/500', '/500/'].map(source => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      })),
    ]
  },
}

export default nextConfig
