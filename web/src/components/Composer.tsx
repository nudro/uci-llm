import { useState, useRef, useCallback } from 'react'
import { Send, Square } from 'lucide-react'
import { FileChips } from './FileChips'
import { UploadDropzone } from './UploadDropzone'
import type { ChatFile } from '../types'

function ComposerDropZone({ onFiles, disabled, children }: { onFiles: (f: File[]) => void; disabled?: boolean; children: React.ReactNode }) {
  const [drag, setDrag] = useState(false)
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDrag(false)
      if (disabled) return
      const files = Array.from(e.dataTransfer.files)
      if (files.length) onFiles(files)
    },
    [onFiles, disabled]
  )
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDrag(true)
  }, [])
  const handleDragLeave = useCallback(() => setDrag(false), [])
  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`relative transition-colors ${drag ? 'ring-2 ring-[var(--accent)] rounded-2xl' : ''}`}
    >
      {children}
    </div>
  )
}

const QUICK_ACTIONS = [
  'Report Gen',
  'Summarize',
  'Extract key risks',
  'Compare versions',
  'Draft response email',
]

interface ComposerProps {
  files: ChatFile[]
  onRemoveFile: (id: string) => void
  onFiles: (files: File[]) => void
  onSend: (content: string, action?: string) => void
  onStop?: () => void
  isGenerating?: boolean
  disabled?: boolean
}

export function Composer({
  files,
  onRemoveFile,
  onFiles,
  onSend,
  onStop,
  isGenerating,
  disabled,
}: ComposerProps) {
  const [text, setText] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const send = useCallback(() => {
    const t = text.trim()
    if (!t && files.length === 0) return
    onSend(t || 'Please analyze the attached document(s).')
    setText('')
  }, [text, files.length, onSend])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        send()
      }
    },
    [send]
  )

  const handleQuickAction = useCallback(
    (action: string) => {
      onSend(action, action)
    },
    [onSend]
  )

  return (
    <ComposerDropZone onFiles={onFiles} disabled={disabled}>
    <div className="p-4 border-t border-[var(--border)] bg-[var(--background)]">
      {files.length > 0 && (
        <div className="mb-2 px-1 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-sm text-blue-400">
          Nemotron will use your uploaded documents as context.
        </div>
      )}
      <div className="flex flex-wrap gap-2 mb-2">
        {QUICK_ACTIONS.map((a) => (
          <button
            key={a}
            onClick={() => handleQuickAction(a)}
            disabled={disabled || isGenerating}
            className="px-3 py-1.5 rounded-lg text-sm bg-[var(--sidebar-hover)] hover:bg-[var(--border)] text-[var(--foreground)] disabled:opacity-50 transition-colors"
          >
            {a}
          </button>
        ))}
      </div>
      <FileChips files={files} onRemove={onRemoveFile} />
      <div className="flex items-end gap-2 rounded-2xl border border-[var(--border)] bg-[var(--sidebar-hover)] p-2">
        <UploadDropzone onFiles={onFiles} disabled={disabled}>
          <span />
        </UploadDropzone>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask Nemotron to summarize, extract, compare, or flag risks…"
          rows={1}
          disabled={disabled || isGenerating}
          className="flex-1 min-h-[24px] max-h-[200px] resize-none bg-transparent px-2 py-2 text-[var(--foreground)] placeholder-[var(--muted)] outline-none disabled:opacity-50"
        />
        {isGenerating && onStop ? (
          <button
            onClick={onStop}
            className="flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--stop)] px-3 py-2 text-white transition-all duration-200 hover:bg-[var(--stop-hover)] hover:shadow-md active:scale-[0.98]"
            title="Stop generating"
          >
            <Square className="h-4 w-4 fill-current" />
            <span className="text-sm font-medium">Stop</span>
          </button>
        ) : (
          <button
            onClick={send}
            disabled={disabled}
            className="flex shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] px-3 py-2 text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 disabled:hover:bg-[var(--accent)]"
          >
            <Send className="h-5 w-5" />
          </button>
        )}
      </div>
      <p className="mt-1.5 text-xs text-[var(--muted)]">
        Enter to send · Shift+Enter newline
      </p>
    </div>
    </ComposerDropZone>
  )
}
