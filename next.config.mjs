/** @type {import('next').NextConfig} */
const API = process.env.API_URL || 'http://localhost:4100';
export default {
  reactStrictMode: true,
  poweredByHeader: false,
  // Зураг: утсанд 480px, компьютерт 720px (лого 144px) — манай CDN-ээс шаардлагатай хэмжээгээр нь бэлдэж, нэг жил кэшлэнэ
  images: { remotePatterns: [{ protocol: 'https', hostname: 'pub-759be024af9c4f4ea184f2104de889eb.r2.dev' }], deviceSizes: [480, 720], imageSizes: [144], formats: ['image/webp'], minimumCacheTTL: 31536000 },
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
    ] }];
  },
  async rewrites() {
    return [{ source: '/api/v1/:path*', destination: `${API}/api/v1/:path*` }];
  },
};
