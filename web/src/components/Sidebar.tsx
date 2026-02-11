import { useState } from 'react'
import { Plus, MessageSquare, Settings, HelpCircle, Upload } from 'lucide-react'
import { useStore } from '../store/useStore'

export function Sidebar() {
  const [logoError, setLogoError] = useState(false)
  const {
    conversations,
    currentChatId,
    setCurrentChat,
    newChat,
    setSettingsOpen,
    theme,
    toggleTheme,
    showUploadsPanel,
    toggleUploadsPanel,
  } = useStore()

  return (
    <aside className="w-64 shrink-0 flex flex-col border-r border-[var(--border)] bg-[var(--sidebar-bg)] transition-colors">
      <div className="p-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          {!logoError && (
            <img
              src="/logo.png"
              alt=""
              className="h-8 w-8 shrink-0 object-contain"
              onError={() => setLogoError(true)}
            />
          )}
          <h1 className="text-lg font-semibold text-[var(--foreground)]">UCI-LLM</h1>
        </div>
      </div>
      <button
        onClick={() => newChat()}
        className="mx-3 mt-3 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--sidebar-hover)] transition-colors"
      >
        <Plus className="h-4 w-4" />
        New chat
      </button>
      <nav className="flex-1 overflow-y-auto p-2 mt-2">
        {conversations.map((c) => (
          <button
            key={c.id}
            onClick={() => setCurrentChat(c.id)}
            className={`w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
              currentChatId === c.id
                ? 'bg-[var(--sidebar-hover)] text-[var(--foreground)]'
                : 'text-[var(--muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)]'
            }`}
          >
            <MessageSquare className="h-4 w-4 shrink-0" />
            <span className="truncate">{c.title}</span>
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-[var(--border)] space-y-1">
        <button
          onClick={toggleUploadsPanel}
          className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-[var(--muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)] transition-colors"
        >
          <Upload className="h-4 w-4" />
          {showUploadsPanel ? 'Hide' : 'Show'} uploads
        </button>
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-[var(--muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)] transition-colors"
        >
          {theme === 'dark' ? '☀️' : '🌙'} {theme === 'dark' ? 'Light' : 'Dark'} mode
        </button>
        <button
          onClick={() => setSettingsOpen(true)}
          className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-[var(--muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)] transition-colors"
        >
          <Settings className="h-4 w-4" />
          Settings
        </button>
        <a
          href="/api/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-[var(--muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)] transition-colors"
        >
          <HelpCircle className="h-4 w-4" />
          API Docs
        </a>
      </div>
    </aside>
  )
}
