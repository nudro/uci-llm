/**
 * API client for UCI-LLM.
 * Configure VITE_API_BASE_URL (default: empty = use same origin + /api proxy)
 */

const BASE = import.meta.env.VITE_API_BASE_URL ?? '/api'

async function fetchWithRetry(
  url: string,
  opts: RequestInit,
  retries = 3
): Promise<Response> {
  let lastErr: Error | null = null
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, opts)
      if (res.ok || res.status >= 400) return res
      lastErr = new Error(`HTTP ${res.status}`)
    } catch (e) {
      lastErr = e as Error
    }
    await new Promise((r) => setTimeout(r, Math.pow(2, i) * 500))
  }
  throw lastErr
}

export async function createChat(): Promise<{ chatId: string }> {
  const res = await fetchWithRetry(`${BASE}/api/chat/new`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  })
  if (!res.ok) {
    if (res.status === 404) {
      return { chatId: crypto.randomUUID() }
    }
    throw new Error(await res.text())
  }
  return res.json()
}

export async function getChat(chatId: string): Promise<{ messages: unknown[]; files: unknown[] }> {
  const res = await fetchWithRetry(`${BASE}/api/chat/${chatId}`, { method: 'GET' })
  if (!res.ok) {
    if (res.status === 404) return { messages: [], files: [] }
    throw new Error(await res.text())
  }
  return res.json()
}

export async function uploadFile(
  chatId: string,
  file: File
): Promise<{ fileId: string; metadata: { docId?: string }; docId?: string }> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetchWithRetry(`${BASE}/api/chat/${chatId}/files`, {
    method: 'POST',
    body: form,
  })
  if (!res.ok) throw new Error(await res.text())
  const data = await res.json()
  return data
}

export async function uploadDocument(file: File): Promise<{ doc_id: string; filename: string }> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetchWithRetry(`${BASE}/upload`, {
    method: 'POST',
    body: form,
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function summarize(
  docId?: string,
  content?: string,
  signal?: AbortController['signal']
): Promise<{ summary: string }> {
  const res = await fetch(`${BASE}/summarize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(docId ? { doc_id: docId } : { content: content || '' }),
    signal,
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function analyze(
  docId?: string,
  content?: string,
  signal?: AbortController['signal']
): Promise<{ analysis: string }> {
  const res = await fetch(`${BASE}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(docId ? { doc_id: docId } : { content: content || '' }),
    signal,
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function report(
  docId?: string,
  content?: string,
  signal?: AbortController['signal']
): Promise<{ report: string; format: string }> {
  const res = await fetch(`${BASE}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(docId ? { doc_id: docId } : { content: content || '' }),
    signal,
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function sendMessage(
  chatId: string,
  content: string,
  stream = false
): Promise<Response> {
  const res = await fetchWithRetry(
    `${BASE}/api/chat/${chatId}/message${stream ? '/stream' : ''}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    }
  )
  return res
}

export async function runAnalyze(chatId: string): Promise<{ analysisMessageId: string }> {
  const res = await fetchWithRetry(`${BASE}/api/chat/${chatId}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
