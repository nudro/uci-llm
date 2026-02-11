import { useCallback, useRef } from 'react'
import { Paperclip } from 'lucide-react'
import { ACCEPT } from '../utils/fileUtils'

interface UploadDropzoneProps {
  onFiles: (files: File[]) => void
  disabled?: boolean
  children: React.ReactNode
}

export function UploadDropzone({ onFiles, disabled, children }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      if (disabled) return
      const files = Array.from(e.dataTransfer.files)
      if (files.length) onFiles(files)
    },
    [onFiles, disabled]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleClick = useCallback(() => {
    if (disabled) return
    inputRef.current?.click()
  }, [disabled])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files ? Array.from(e.target.files) : []
      if (files.length) onFiles(files)
      e.target.value = ''
    },
    [onFiles]
  )

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className="relative"
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        onChange={handleChange}
        className="hidden"
      />
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        className="p-2 rounded-lg text-[var(--muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)] disabled:opacity-50 transition-colors"
        title="Attach files"
      >
        <Paperclip className="h-5 w-5" />
      </button>
      {children}
    </div>
  )
}
