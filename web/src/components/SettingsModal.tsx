import { X } from 'lucide-react'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  if (!open) return null

  const apiBase = import.meta.env.VITE_API_BASE_URL ?? '/api'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--sidebar-bg)] p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[var(--sidebar-hover)] text-[var(--muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">
              API Base URL
            </label>
            <input
              type="text"
              value={apiBase}
              readOnly
              className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] text-sm"
            />
            <p className="mt-1 text-xs text-[var(--muted)]">
              Set VITE_API_BASE_URL in .env to customize
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
