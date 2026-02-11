import { useEffect } from 'react'
import { Sidebar } from './components/Sidebar'
import { ChatThread } from './components/ChatThread'
import { Composer } from './components/Composer'
import { RightUploadsPanel } from './components/RightUploadsPanel'
import { SettingsModal } from './components/SettingsModal'
import { ToastContainer } from './components/Toast'
import { useStore } from './store/useStore'
import { useChat } from './hooks/useChat'

function App() {
  const {
    currentChatId,
    newChat,
    showUploadsPanel,
    toggleUploadsPanel,
    settingsOpen,
    setSettingsOpen,
    theme,
  } = useStore()

  const { messages, chatFiles, handleFiles, handleSend, handleStop, handleRemoveFile, isGenerating } = useChat()

  useEffect(() => {
    if (!currentChatId) newChat()
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
  }, [theme])

  const handleKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault()
    }
  }

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="flex h-screen bg-[var(--background)] text-[var(--foreground)]">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0">
        <ChatThread messages={messages} />
        <Composer
          files={chatFiles}
          onRemoveFile={handleRemoveFile}
          onFiles={handleFiles}
          onSend={handleSend}
          onStop={handleStop}
          isGenerating={isGenerating}
        />
      </main>
      {showUploadsPanel && (
        <RightUploadsPanel
          files={chatFiles}
          onRemove={handleRemoveFile}
          onClose={toggleUploadsPanel}
        />
      )}
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ToastContainer />
    </div>
  )
}

export default App
