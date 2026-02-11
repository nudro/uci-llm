import { useEffect, useRef } from 'react'
import { FileText } from 'lucide-react'
import { MessageBubble } from './MessageBubble'
import { exportToPdf } from '../utils/pdfExport'
import type { Message } from '../types'

interface ChatThreadProps {
  messages: Message[]
}

export function ChatThread({ messages }: ChatThreadProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <p className="text-[var(--muted)] text-lg mb-2">Start a conversation</p>
          <p className="text-[var(--muted)] text-sm">
            Upload documents and ask Nemotron to summarize, extract, compare, or flag risks.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 relative">
      <button
        onClick={() => exportToPdf(messages)}
        className="absolute top-4 right-4 z-10 p-2 rounded-lg bg-[var(--sidebar-hover)] hover:bg-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
        title="Export chat to PDF"
      >
        <FileText className="h-4 w-4" />
      </button>
      <div className="flex-1 overflow-y-auto p-6 pt-14 space-y-6">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} allMessages={messages} />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
