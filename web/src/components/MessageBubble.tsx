import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Copy, Check, FileDown } from 'lucide-react'
import type { Message } from '../types'

interface MessageBubbleProps {
  message: Message
}

function CodeBlock({ language, children }: { language?: string; children: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(children)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="relative group">
      <button
        onClick={handleCopy}
        className="absolute right-2 top-2 p-1.5 rounded bg-[var(--border)] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[var(--muted)]"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </button>
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{ margin: 0, borderRadius: '8px', fontSize: '13px' }}
        PreTag="div"
      >
        {children}
      </SyntaxHighlighter>
    </div>
  )
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'

  return (
    <div
      className={`flex transition-opacity duration-300 ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-[var(--accent)] text-white'
            : 'bg-[var(--sidebar-hover)] text-[var(--foreground)]'
        }`}
      >
        {message.role === 'user' ? (
          <div className="whitespace-pre-wrap break-words">{message.content}</div>
        ) : (
          <div className="relative group">
            {message.content && (
              <button
                onClick={() => {
                  const blob = new Blob([message.content], { type: 'text/markdown' })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `report-${new Date().toISOString().slice(0, 10)}.md`
                  a.click()
                  URL.revokeObjectURL(url)
                }}
                className="absolute -top-1 right-0 p-1.5 rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--border)] transition-opacity"
                title="Download as Markdown"
              >
                <FileDown className="h-4 w-4" />
              </button>
            )}
          <div className="prose prose-sm max-w-none text-[var(--foreground)] [&_pre]:bg-[#1e1e1e] [&_pre]:text-[#d4d4d4]">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '')
                  const content = String(children)
                  if (match && content.includes('\n')) {
                    return <CodeBlock language={match[1]}>{content.replace(/\n$/, '')}</CodeBlock>
                  }
                  return <code className={className} {...props}>{children}</code>
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
          </div>
        )}
        {message.status === 'sending' && (
          <div className="mt-3 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[var(--muted)] animate-pulse" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 rounded-full bg-[var(--muted)] animate-pulse" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 rounded-full bg-[var(--muted)] animate-pulse" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </div>
  )
}
