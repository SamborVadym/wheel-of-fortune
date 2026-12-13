import { useState } from 'react'
import type { Screen } from '../types/screen'

/**
 * Two-step flow: the user starts on the settings screen and can open the wheel
 * only when `canOpenWheel` is true. If that stops being true, settings are shown again.
 */
export const useScreen = (canOpenWheel: boolean) => {
  const [requestedScreen, setRequestedScreen] = useState<Screen>('settings')

  const openWheel = () => {
    if (canOpenWheel) setRequestedScreen('wheel')
  }

  const openSettings = () => {
    setRequestedScreen('settings')
  }

  const screen: Screen = requestedScreen === 'wheel' && canOpenWheel ? 'wheel' : 'settings'

  return { screen, openWheel, openSettings }
}
