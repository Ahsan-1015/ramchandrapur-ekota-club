import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/about', '/committee', '/members', '/events', '/notices', '/contact', '/privacy', '/terms'],
        disallow: ['/dashboard/', '/api/'],
      },
    ],
  };
}
