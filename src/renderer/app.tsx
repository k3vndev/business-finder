import { useEffect, useState } from 'react'

export const App = () => {
  const [folder, setFolder] = useState('')

  useEffect(() => {
    window.api.appInfo().then(info => setFolder(info.dataFolder))
  }, [])

  return (
    <>
      <header className='border-b border-line bg-surface px-4 py-3'>
        <h1 className='font-semibold'>Business Finder</h1>
      </header>
      <main className='mx-auto w-full max-w-6xl flex-1 space-y-2 px-4 py-4'>
        <p className='rounded-xl border border-line bg-surface p-4'>The search screen is not ported yet.</p>
        {folder && <p className='break-all text-sm text-muted'>Data folder: {folder}</p>}
      </main>
    </>
  )
}
