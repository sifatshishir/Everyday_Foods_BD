/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Old pages were merged into /plan and /recipes; keep their links working.
  async redirects() {
    return [
      { source: '/budget', has: [{ type: 'query', key: 'members', value: '(?<m>[0-9]+)' }], destination: '/plan?a=:m&c=0&e=0', permanent: false },
      { source: '/budget', destination: '/plan', permanent: false },
      { source: '/planner', destination: '/plan', permanent: false },
      { source: '/grocery', destination: '/plan', permanent: false },
      { source: '/family-setup', destination: '/plan', permanent: false },
      { source: '/plan/:id', destination: '/plan', permanent: false },
      { source: '/what-to-cook', destination: '/recipes', permanent: false },
      { source: '/assistant', destination: '/recipes', permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.pixabay.com',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
      },
      {
        protocol: 'https',
        hostname: 'commons.wikimedia.org',
      }
    ],
  },
};

export default nextConfig;
