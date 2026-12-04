'use client'

import { useEffect } from 'react'
import { ErrorPage, serverErrorTitle } from './error-page'

export default function Error() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = serverErrorTitle

    return () => {
      if (document.title === serverErrorTitle) document.title = previousTitle
    }
  }, [])

  return <ErrorPage status={500} retry={() => window.location.reload()} />
}
