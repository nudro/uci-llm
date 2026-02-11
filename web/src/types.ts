export type MessageRole = 'user' | 'assistant' | 'system'
export type MessageStatus = 'sending' | 'done' | 'error'

export interface Message {
  id: string
  role: MessageRole
  content: string
  createdAt: string
  status?: MessageStatus
}

export type FileStatus = 'queued' | 'uploading' | 'done' | 'error'

export interface ChatFile {
  id: string
  name: string
  size: number
  mimeType: string
  status: FileStatus
  uploadedAt?: string
  docId?: string
  preview?: string
  pageCount?: number
  error?: string
}

export interface Conversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
}
