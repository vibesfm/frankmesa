import type { MetadataRoute } from 'next'

const baseUrl = 'https://www.frankmesa.com'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${baseUrl}/`, lastModified: '2026-12-20' },
    { url: `${baseUrl}/writing/building-small-products-without-unnecessary-subscriptions-or-complexity`, lastModified: '2027-01-01' },
    { url: `${baseUrl}/writing/what-25-years-in-business-taught-me-before-becoming-a-founder`, lastModified: '2027-01-01' },
  ]
}
