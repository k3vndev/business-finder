import { HeaderSection, LeadsSection } from '@components/pages/home'
import type { Page } from '@components/pages/home/header'
import { SavedSection } from '@components/pages/saved'
import { SettingsSection } from '@components/pages/settings'
import { useTracking } from '@hooks'
import { useState } from 'react'

export const App = () => {
  const [page, setPage] = useState<Page>('search')
  const tracking = useTracking()

  return (
    <>
      <HeaderSection page={page} onNavigate={setPage} />
      {/* Hidden, not removed, so the results and running checks survive a visit to another page */}
      <div className={page === 'search' ? 'flex flex-1 flex-col' : 'hidden'}>
        <LeadsSection tracking={tracking} />
      </div>
      {page === 'saved' && <SavedSection tracking={tracking} />}
      {page === 'settings' && <SettingsSection />}
    </>
  )
}
