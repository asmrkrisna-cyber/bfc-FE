import type { NextConfig } from "next";

const defaultAllowedOrigins = [
  'localhost:3000',
  '127.0.0.1:3000',
  '*.vercel.app',
  '*.up.railway.app',
  '*.onrender.com',
];

const extraAllowedOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ...(process.env.ALLOWED_ORIGINS || '').split(','),
]
  .map((origin) => origin?.trim().replace(/^https?:\/\//, '').replace(/\/+$/, ''))
  .filter((origin): origin is string => Boolean(origin));

const allowedOrigins = Array.from(new Set([...defaultAllowedOrigins, ...extraAllowedOrigins]));

const nextConfig: NextConfig = {
  // 1. Keamanan Server Actions: Izinkan origin lokal, platform deploy, dan domain custom via ALLOWED_ORIGINS
  experimental: {
    serverActions: {
      allowedOrigins,
    },
  },

  // 2. Optimasi Gambar (`next/image`) untuk aset lokal, proxy upload API (`/api/v1/upload/*`), & URL eksternal HTTPS
  images: {
    localPatterns: [
      { pathname: '/api/v1/upload/**' },
      { pathname: '/logo.png' },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },

  // 3. Custom Security Headers: Mencegah Clickjacking (DENY), MIME sniffing, dan XSS
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
