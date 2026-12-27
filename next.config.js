/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  experimental: {
    mdxRs: true,
  },
  // Systems became Services. The old Systems page now lives under Services → Business,
  // and the short-lived /mix-master page folded into Services.
  async redirects() {
    const system = '/services/business/artist-business-system'
    return [
      { source: '/artists', destination: system, permanent: true },
      { source: '/systems', destination: system, permanent: true },
      { source: '/systems/:path+', destination: system, permanent: true },
      { source: '/mix-master', destination: '/services', permanent: true },
      { source: '/services/music', destination: '/services', permanent: true },
      { source: '/link', destination: '/links', permanent: false },
      // Folded into Work with me.
      { source: '/services/business', destination: '/services#offers', permanent: false },
      // Retired pages. Temporary redirects, so any of them can come back.
      { source: '/community', destination: '/#stay-close', permanent: false },
      { source: '/explore', destination: '/', permanent: false },
      { source: '/archive', destination: '/objects', permanent: false },
      // Parked until the plugins are on sale. Remove these two lines to bring them back.
      { source: '/tools/plugins/bundles/:path*', destination: '/tools/plugins', permanent: false },
      { source: '/tools/plugins/subscription/:path*', destination: '/tools/plugins', permanent: false },
    ]
  },
  // Unreleased campaign: unlisted and never indexed. Not mentioned in robots.txt on purpose.
  async headers() {
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive, nosnippet' }]
    return [
      { source: '/fne-preview', headers: noindex },
      { source: '/fne-preview/:path*', headers: noindex },
      { source: '/api/fne/:path*', headers: noindex },
    ]
  },
}

module.exports = nextConfig
