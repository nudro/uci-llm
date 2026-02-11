import { useCallback, useRef } from 'react'
import { useStore } from '../store/useStore'
import { uploadDocument, summarize, analyze, report } from '../api/client'
import { useToast } from '../components/Toast'
import { parseCSV, parseXLSX } from '../utils/fileUtils'
import type { ChatFile, Message } from '../types'

export function useChat() {
  const toast = useToast((s) => s.add)
  const abortRef = useRef<AbortController | null>(null)
  const {
    currentChatId,
    addMessage,
    updateMessage,
    addFile,
    updateFile,
    removeFile,
    files,
    messages,
  } = useStore()

  const chatFiles = (currentChatId ? files[currentChatId] : []) ?? []

  const processFile = useCallback(
    async (file: File): Promise<ChatFile> => {
      const id = crypto.randomUUID()
      const chatId = currentChatId!
      addFile(chatId, {
        id,
        name: file.name,
        size: file.size,
        mimeType: file.type,
        status: 'queued',
      })

      let preview: string | undefined
      const ext = file.name.split('.').pop()?.toLowerCase()
      if (ext === 'csv') {
        try {
          const rows = await parseCSV(file)
          preview = rows.map((r) => r.join(', ')).join('\n')
        } catch {}
      } else if (ext === 'xlsx') {
        try {
          const rows = await parseXLSX(file)
          preview = rows.map((r) => (Array.isArray(r) ? r.join(', ') : String(r))).join('\n')
        } catch {}
      }

      updateFile(chatId, id, { status: 'uploading' })

      try {
        const res = await uploadDocument(file)
        updateFile(chatId, id, {
          status: 'done',
          docId: res.doc_id,
          uploadedAt: new Date().toISOString(),
          preview,
        })
        return { id, name: file.name, size: file.size, mimeType: file.type, status: 'done', docId: res.doc_id, preview }
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Upload failed'
        updateFile(chatId, id, { status: 'error', error: msg })
        toast(msg, 'error')
        throw e
      }
    },
    [currentChatId, addFile, updateFile, toast]
  )

  const handleFiles = useCallback(
    async (fileList: File[]) => {
      if (!currentChatId) return
      for (const f of fileList) {
        try {
          await processFile(f)
        } catch {}
      }
    },
    [currentChatId, processFile]
  )

  const handleSend = useCallback(
    async (content: string, action?: string) => {
      if (!currentChatId) return
      abortRef.current?.abort()
      abortRef.current = new AbortController()
      const signal = abortRef.current.signal

      const userMsg: Message & { id: string } = {
        id: crypto.randomUUID(),
        role: 'user',
        content,
        createdAt: new Date().toISOString(),
      }
      addMessage(currentChatId, userMsg)

      const assistantId = crypto.randomUUID()
      addMessage(currentChatId, {
        id: assistantId,
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
        status: 'sending',
      })

      const docFiles = chatFiles.filter((f) => f.status === 'done' && f.docId)
      const docId = docFiles[0]?.docId

      try {
        const isReport = action?.toLowerCase().includes('report') || content.toLowerCase().includes('report gen')
        const isSummarize = action?.toLowerCase().includes('summar') || content.toLowerCase().includes('summar')
        const isAnalyze =
          action?.toLowerCase().includes('analyz') ||
          action?.toLowerCase().includes('extract') ||
          action?.toLowerCase().includes('compare') ||
          action?.toLowerCase().includes('draft') ||
          content.toLowerCase().includes('analyz') ||
          content.toLowerCase().includes('risk')

        let result: string
        if (isReport || action === 'Report Gen') {
          if (!docId && !content) {
            updateMessage(currentChatId, assistantId, {
              content: 'Upload a document first, then click Report Gen to generate a structured report.',
              status: 'done',
            })
          } else {
            const res = await report(docId, docId ? undefined : content, signal)
            result = res.report
            updateMessage(currentChatId, assistantId, { content: result, status: 'done' })
          }
        } else if (isSummarize) {
          const res = await summarize(docId, docId ? undefined : content, signal)
          result = res.summary
          updateMessage(currentChatId, assistantId, { content: result, status: 'done' })
        } else if (isAnalyze || docId) {
          const res = await analyze(docId, docId ? undefined : content, signal)
          result = res.analysis
          updateMessage(currentChatId, assistantId, { content: result, status: 'done' })
        } else {
          const res = await summarize(docId, content, signal)
          result = res.summary
          updateMessage(currentChatId, assistantId, { content: result, status: 'done' })
        }
      } catch (e) {
        if ((e as Error).name === 'AbortError') {
          updateMessage(currentChatId, assistantId, {
            content: '(Stopped)',
            status: 'done',
          })
        } else {
          const msg = e instanceof Error ? e.message : 'Request failed'
          updateMessage(currentChatId, assistantId, {
            content: `Error: ${msg}`,
            status: 'error',
          })
          toast(msg, 'error')
        }
      } finally {
        abortRef.current = null
      }
    },
    [currentChatId, addMessage, updateMessage, chatFiles, toast]
  )

  const handleStop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const handleRemoveFile = useCallback(
    (id: string) => {
      if (currentChatId) removeFile(currentChatId, id)
    },
    [currentChatId, removeFile]
  )

  const isGenerating = (currentChatId ? messages[currentChatId] : []).some(
    (m) => m.status === 'sending'
  )

  return {
    messages: (currentChatId ? messages[currentChatId] : []) ?? [],
    chatFiles,
    handleFiles,
    handleSend,
    handleStop,
    handleRemoveFile,
    isGenerating,
  }
}
