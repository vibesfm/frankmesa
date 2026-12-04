import styles from './error-page.module.css'

export const serverErrorTitle = 'Something went wrong | Frank Mesa'

type ErrorPageProps = {
  status: 404 | 500
  retry?: () => void
}

export function ErrorPage({ status, retry }: ErrorPageProps) {
  const missing = status === 404

  return (
    <div className={styles.frame}>
      <header className={styles.header}>
        <div className={styles.shell}>
          <a className={styles.wordmark} href="/" aria-label="Frank Mesa home">
            FRANK MESA<span aria-hidden="true">.</span>
          </a>
        </div>
      </header>
      <main className={styles.shell} aria-labelledby="error-title">
        <div className={styles.content}>
          <p className={styles.code}>{status}</p>
          <div className={styles.message}>
            <h1 id="error-title">
              {missing ? <>Page not <em>found.</em></> : <>Something went <em>wrong.</em></>}
            </h1>
            <p>
              {missing
                ? 'The link may have changed. You can start at the homepage or browse my latest writing.'
                : 'I couldn’t load this page. Try refreshing in a moment, or email me if the problem keeps happening.'}
            </p>
            <div className={styles.actions}>
              {retry && <button className={styles.button} type="button" onClick={retry}>Try again</button>}
              <a className={retry ? styles.textLink : styles.button} href="/">
                Back to home <span aria-hidden="true">↗</span>
              </a>
              <a className={styles.textLink} href={missing ? '/#writing' : 'mailto:frank@franklyaf.com'}>
                {missing ? 'Read my writing' : 'Email Frank'} <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
