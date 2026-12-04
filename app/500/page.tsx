import type { Metadata } from 'next'
import { ErrorPage, serverErrorTitle } from '../error-page'

export const metadata: Metadata = {
  title: serverErrorTitle,
  description: 'Try refreshing the page or get in touch with Frank Mesa.',
  robots: { index: false },
}

export default function ServerErrorPage() {
  return <ErrorPage status={500} />
}
