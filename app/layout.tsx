import Script from "next/script";
import React from "react"
import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'

import './globals.css'

const _inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const _playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata: Metadata = {
  // Public pages use static HTML rewrites; this is the fallback 404 metadata.
  title: 'Page not found | Frank Mesa',
  description: 'This page could not be found. Explore Frank Mesa’s products, partnerships, and writing.',
  icons: {
    icon: '/favicon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${_inter.variable} ${_playfair.variable}`}>
      <body className="font-sans antialiased">{children}<Script src="/site-analytics.js" strategy="afterInteractive" />
      </body>
    </html>
  )
}
