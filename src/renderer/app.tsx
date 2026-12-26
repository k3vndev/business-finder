import type { DatabaseStatus } from '@types'
import { useEffect, useState } from 'react'

export const App = () => {
  const [status, setStatus] = useState<DatabaseStatus>()

  useEffect(() => {
    window.api.databaseStatus().then(setStatus)
  }, [])

  return (
    <>
      <header className='border-b border-line bg-surface px-4 py-3'>
        <h1 className='font-semibold'>Business Finder</h1>
      </header>
      <main className='mx-auto w-full max-w-6xl flex-1 space-y-2 px-4 py-4'>
        <output className='block rounded-xl border border-line bg-surface p-4'>
          {!status && 'Checking the database…'}
          {status?.ok && `Database ready. The app has been opened ${status.launches} time(s).`}
          {status && !status.ok && <span className='text-danger'>Database failed: {status.error}</span>}
        </output>
        {status && <p className='break-all text-sm text-muted'>Data folder: {status.folder}</p>}
      </main>
    </>
  )
}
