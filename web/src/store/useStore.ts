import { create } from 'zustand'
import type { Message, ChatFile, Conversation } from '../types'

interface Store {
  theme: 'dark' | 'light'
  setTheme: (t: 'dark' | 'light') => void
  toggleTheme: () => void

  conversations: Conversation[]
  currentChatId: string | null
  addConversation: (c: Conversation) => void
  setCurrentChat: (id: string | null) => void
  newChat: () => string

  messages: Record<string, Message[]>
  addMessage: (chatId: string, m: Message) => void
  updateMessage: (chatId: string, id: string, upd: Partial<Message>) => void
  setMessages: (chatId: string, msgs: Message[]) => void

  files: Record<string, ChatFile[]>
  addFile: (chatId: string, f: ChatFile) => void
  updateFile: (chatId: string, id: string, upd: Partial<ChatFile>) => void
  removeFile: (chatId: string, id: string) => void
  setFiles: (chatId: string, fl: ChatFile[]) => void

  showUploadsPanel: boolean
  toggleUploadsPanel: () => void

  settingsOpen: boolean
  setSettingsOpen: (v: boolean) => void
}

export const useStore = create<Store>((set) => ({
  theme: 'dark',
  setTheme: (t) => {
    set({ theme: t })
    document.documentElement.classList.toggle('light', t === 'light')
  },
  toggleTheme: () =>
    set((s) => {
      const next = s.theme === 'dark' ? 'light' : 'dark'
      document.documentElement.classList.toggle('light', next === 'light')
      return { theme: next }
    }),

  conversations: [],
  currentChatId: null,
  addConversation: (c) => set((s) => ({ conversations: [c, ...s.conversations] })),
  setCurrentChat: (id) => set({ currentChatId: id }),
  newChat: () => {
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    set((s) => ({
      conversations: [
        { id, title: 'New chat', createdAt: now, updatedAt: now },
        ...s.conversations,
      ],
      currentChatId: id,
      messages: { ...s.messages, [id]: [] },
      files: { ...s.files, [id]: [] },
    }))
    return id
  },

  messages: {},
  addMessage: (chatId, m) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [chatId]: [...(s.messages[chatId] ?? []), m],
      },
    })),
  updateMessage: (chatId, id, upd) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [chatId]: (s.messages[chatId] ?? []).map((m) =>
          m.id === id ? { ...m, ...upd } : m
        ),
      },
    })),
  setMessages: (chatId, msgs) =>
    set((s) => ({ messages: { ...s.messages, [chatId]: msgs } })),

  files: {},
  addFile: (chatId, f) =>
    set((s) => ({
      files: {
        ...s.files,
        [chatId]: [...(s.files[chatId] ?? []), f],
      },
    })),
  updateFile: (chatId, id, upd) =>
    set((s) => ({
      files: {
        ...s.files,
        [chatId]: (s.files[chatId] ?? []).map((f) =>
          f.id === id ? { ...f, ...upd } : f
        ),
      },
    })),
  removeFile: (chatId, id) =>
    set((s) => ({
      files: {
        ...s.files,
        [chatId]: (s.files[chatId] ?? []).filter((f) => f.id !== id),
      },
    })),
  setFiles: (chatId, fl) =>
    set((s) => ({ files: { ...s.files, [chatId]: fl } })),

  showUploadsPanel: false,
  toggleUploadsPanel: () => set((s) => ({ showUploadsPanel: !s.showUploadsPanel })),

  settingsOpen: false,
  setSettingsOpen: (v) => set({ settingsOpen: v }),
}))
