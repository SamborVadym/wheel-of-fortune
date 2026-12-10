import { SettingsScreen } from './components/SettingsScreen'
import { WheelScreen } from './components/WheelScreen'
import { useScreen } from './hooks/useScreen'
import { useSections } from './hooks/useSections'
import { useSpin } from './hooks/useSpin'
import { useWinner } from './hooks/useWinner'
import { getMinSectionsHint, hasEnoughSections } from './utils/sections'
import './App.css'

export const App = () => {
  const { sections, addSection, removeSection } = useSections()
  const { winner, setWinner, clearWinner, clearWinnerIfRemoved } = useWinner()
  const { rotation, spinning, spin } = useSpin(setWinner)
  const enoughSections = hasEnoughSections(sections.length)
  const { screen, openWheel, openSettings } = useScreen(enoughSections)

  const handleRemove = (id: string) => {
    removeSection(id)
    clearWinnerIfRemoved(id)
  }

  const handleSpin = () => {
    clearWinner()
    spin(sections)
  }

  return (
    <div className="app">
      <h1>Wheel of Fortune</h1>
      {screen === 'settings' ? (
        <SettingsScreen
          sections={sections}
          hint={getMinSectionsHint(sections.length)}
          canContinue={enoughSections}
          onAdd={addSection}
          onRemove={handleRemove}
          onContinue={openWheel}
        />
      ) : (
        <WheelScreen
          sections={sections}
          rotation={rotation}
          spinning={spinning}
          winner={winner}
          onSpin={handleSpin}
          onOpenSettings={openSettings}
        />
      )}
    </div>
  )
}
