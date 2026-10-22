import type { MetadataRoute } from 'next'

const baseUrl = 'https://www.frankmesa.com'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${baseUrl}/` },
    { url: `${baseUrl}/writing/building-small-products-without-unnecessary-subscriptions-or-complexity` },
    { url: `${baseUrl}/writing/what-25-years-in-business-taught-me-before-becoming-a-founder` },
  ]
}
