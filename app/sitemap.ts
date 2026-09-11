import type { MetadataRoute } from 'next'

const baseUrl = 'https://www.frankmesa.com'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return [
    { url: `${baseUrl}/`, lastModified },
    { url: `${baseUrl}/writing/what-25-years-in-business-taught-me-before-becoming-a-founder`, lastModified },
  ]
}
