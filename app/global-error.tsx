'use client'

import { ErrorPage, serverErrorTitle } from './error-page'

export default function GlobalError() {
  return (
    <html lang="en">
      <head>
        <title>{serverErrorTitle}</title>
        <meta name="robots" content="noindex" />
        <link rel="icon" href="/favicon.png" />
      </head>
      <body style={{ margin: 0 }}>
        <ErrorPage status={500} retry={() => window.location.reload()} />
      </body>
    </html>
  )
}
