import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com'
  const now = new Date()

  // Static pages
  const staticPages = ['/', '/dream', '/history', '/missing'].map(path => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: 'daily' as const,
    priority: path === '/' ? 1.0 : 0.8,
  }))

  // 2-digit stat pages (00-99) — high priority เพราะ SEO หลัก
  const twoDigitPages = Array.from({ length: 100 }, (_, i) =>
    String(i).padStart(2, '0')
  ).map(num => ({
    url: `${baseUrl}/stat/${num}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }))

  // 3-digit stat pages (000-999)
  const threeDigitPages = Array.from({ length: 1000 }, (_, i) =>
    String(i).padStart(3, '0')
  ).map(num => ({
    url: `${baseUrl}/stat/${num}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  return [...staticPages, ...twoDigitPages, ...threeDigitPages]
}
