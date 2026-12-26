import { Button } from '@components/button'
import { Icon } from '@components/icons'
import type { AppInfo, Result } from '@types'
import { type FormEvent, useEffect, useState } from 'react'

const KEY_STATUS = {
  none: 'No key saved. Website speed is usually not measured without one.',
  saved: 'A key is saved.',
  unreadable: 'The saved key was encrypted on another system. Type it again.'
}

const rowClass = 'space-y-3 border-t border-line py-6'

export const SettingsSection = () => {
  const [info, setInfo] = useState<AppInfo>()
  const [key, setKey] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    window.api.appInfo().then(setInfo)
  }, [])

  const apply = async <T,>(request: Promise<Result<T>>, onSuccess?: (data: T) => void) => {
    setError('')
    const result = await request.catch(() => ({ ok: false, error: 'Something went wrong.' }) as const)
    if (result.ok) onSuccess?.(result.data)
    else setError(result.error)
  }

  const save = (event: FormEvent) => {
    event.preventDefault()
    apply(window.api.savePageSpeedKey(key), updated => {
      setInfo(updated)
      setKey('')
    })
  }

  if (!info) return null

  return (
    <main className='mx-auto w-full max-w-3xl flex-1 px-6 pt-2 pb-8'>
      <h1 className='mb-6 text-3xl'>
        Settings <span className='text-muted'>and your data</span>
      </h1>
      <p role='alert' className='mb-3 text-sm text-danger empty:hidden'>
        {error}
      </p>

      <section className={rowClass}>
        <h2 className='text-base font-medium'>Data folder</h2>
        <p className='text-sm break-all text-muted select-text'>{info.dataFolder}</p>
        <Button onClick={() => apply(window.api.openDataFolder())}>
          <Icon name='folder' className='size-4' aria-hidden />
          Open folder
        </Button>
        <p className='text-sm text-muted'>
          To move to another computer, close the app and copy this folder. Saved keys have to be typed again.
        </p>
      </section>

      <section className={rowClass}>
        <h2 className='text-base font-medium'>PageSpeed key</h2>
        <p className='text-sm text-muted'>{KEY_STATUS[info.pageSpeedKey]}</p>
        <form onSubmit={save} className='flex flex-wrap gap-2'>
          <input
            type='password'
            value={key}
            onChange={event => setKey(event.target.value)}
            aria-label='PageSpeed API key'
            placeholder={info.pageSpeedKey === 'saved' ? 'New key to replace it' : 'Paste your API key'}
            autoComplete='off'
            required
            className='h-10 min-w-64 flex-1 rounded-full bg-surface px-4 text-sm placeholder:text-muted'
          />
          <Button type='submit' variant='primary' className='px-6'>
            {info.pageSpeedKey === 'saved' ? 'Replace' : 'Save'}
          </Button>
          {info.pageSpeedKey !== 'none' && (
            <Button onClick={() => apply(window.api.removePageSpeedKey(), setInfo)}>Remove</Button>
          )}
        </form>
        <p className='text-sm text-muted'>
          Free from the Google Cloud console. For sites already checked, use "Check again".
        </p>
        {info.weakEncryption && (
          <p className='text-sm text-danger'>
            No system keyring was found, so a saved key is barely protected. Install GNOME Keyring or KWallet.
          </p>
        )}
      </section>

      <p className='text-xs text-muted'>Version {info.version}</p>
    </main>
  )
}
