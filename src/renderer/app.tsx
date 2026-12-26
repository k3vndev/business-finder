import { HeaderSection, LeadsSection } from '@components/pages/home'
import { SettingsSection } from '@components/pages/settings'
import { useState } from 'react'

export const App = () => {
  const [inSettings, setInSettings] = useState(false)

  return (
    <>
      <HeaderSection inSettings={inSettings} onToggle={() => setInSettings(current => !current)} />
      {/* Hidden, not removed, so the results and running checks survive a visit to Settings */}
      <div className={inSettings ? 'hidden' : 'flex flex-1 flex-col'}>
        <LeadsSection />
      </div>
      {inSettings && <SettingsSection />}
    </>
  )
}
