import { Upload, X } from 'lucide-react'
import type { ChatFile } from '../types'
import { formatSize, getFileIcon } from '../utils/fileUtils'

interface RightUploadsPanelProps {
  files: ChatFile[]
  onRemove: (id: string) => void
  onClose: () => void
}

export function RightUploadsPanel({ files, onRemove, onClose }: RightUploadsPanelProps) {
  const statusLabel = (s: ChatFile['status']) => {
    switch (s) {
      case 'queued': return 'Queued'
      case 'uploading': return 'Uploading…'
      case 'done': return 'Done'
      case 'error': return 'Error'
      default: return ''
    }
  }

  return (
    <aside className="w-72 shrink-0 border-l border-[var(--border)] bg-[var(--sidebar-bg)] flex flex-col">
      <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
        <h2 className="font-medium text-[var(--foreground)]">Uploads</h2>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-[var(--sidebar-hover)] text-[var(--muted)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {files.length === 0 ? (
          <div className="text-center py-8 text-[var(--muted)] text-sm">
            <Upload className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No files in this chat</p>
          </div>
        ) : (
          files.map((f) => (
            <div
              key={f.id}
              className={`flex items-center gap-3 rounded-lg border p-3 ${
                f.status === 'error' ? 'border-red-500/50' : 'border-[var(--border)]'
              }`}
            >
              <span className="text-xl">{getFileIcon(f.mimeType)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{f.name}</p>
                <p className="text-xs text-[var(--muted)]">
                  {formatSize(f.size)} · {statusLabel(f.status)}
                  {f.pageCount && ` · ${f.pageCount} pages`}
                </p>
                {f.error && <p className="text-xs text-red-400 mt-1">{f.error}</p>}
              </div>
              <button
                onClick={() => onRemove(f.id)}
                className="p-1 rounded hover:bg-red-500/20 text-[var(--muted)] hover:text-red-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </aside>
  )
}
