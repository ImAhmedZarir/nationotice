/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'blogger.googleusercontent.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '1.bp.blogspot.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '2.bp.blogspot.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '3.bp.blogspot.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '4.bp.blogspot.com',
        pathname: '/**',
      },
    ],
  },
}

module.exports = nextConfig
