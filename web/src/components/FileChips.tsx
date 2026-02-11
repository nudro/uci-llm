import { X, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import type { ChatFile } from '../types'
import { formatSize, getFileIcon } from '../utils/fileUtils'

interface FileChipsProps {
  files: ChatFile[]
  onRemove: (id: string) => void
}

export function FileChips({ files, onRemove }: FileChipsProps) {
  if (files.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2 mb-2">
      {files.map((f) => (
        <FileChip key={f.id} file={f} onRemove={() => onRemove(f.id)} />
      ))}
    </div>
  )
}

function FileChip({ file, onRemove }: { file: ChatFile; onRemove: () => void }) {
  const [previewOpen, setPreviewOpen] = useState(false)

  return (
    <div className="group relative">
      <div
        className={`flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--sidebar-hover)] px-3 py-1.5 text-sm ${
          file.status === 'error' ? 'border-red-500/50' : ''
        }`}
      >
        <span>{getFileIcon(file.mimeType)}</span>
        <span className="max-w-[120px] truncate" title={file.name}>
          {file.name}
        </span>
        <span className="text-[var(--muted)] text-xs">{formatSize(file.size)}</span>
        {file.pageCount && (
          <span className="text-[var(--muted)] text-xs">{file.pageCount} pg</span>
        )}
        {(file.preview || file.status === 'done') && (
          <button
            onClick={() => setPreviewOpen((o) => !o)}
            className="p-0.5 hover:bg-[var(--border)] rounded"
          >
            {previewOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        )}
        <button
          onClick={onRemove}
          className="p-0.5 hover:bg-red-500/20 rounded text-[var(--muted)] hover:text-red-400"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      {previewOpen && file.preview && (
        <div className="absolute left-0 top-full mt-1 z-10 w-80 max-h-48 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--sidebar-bg)] p-3 text-xs font-mono whitespace-pre-wrap">
          {file.preview}
        </div>
      )}
    </div>
  )
}
