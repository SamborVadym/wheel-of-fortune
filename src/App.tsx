import { SettingsScreen } from './components/SettingsScreen'
import { WheelScreen } from './components/WheelScreen'
import { useWheelApp } from './hooks/useWheelApp'
import './App.css'

export const App = () => {
  const {
    screen,
    headingRef,
    sections,
    enoughSections,
    rotation,
    spinning,
    winner,
    handleAdd,
    handleRemove,
    handleSpin,
    openWheel,
    openSettings,
  } = useWheelApp()

  return (
    <div className="app">
      <h1>Wheel of Fortune</h1>
      {screen === 'settings' ? (
        <SettingsScreen
          headingRef={headingRef}
          sections={sections}
          canContinue={enoughSections}
          onAdd={handleAdd}
          onRemove={handleRemove}
          onContinue={openWheel}
        />
      ) : (
        <WheelScreen
          headingRef={headingRef}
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
