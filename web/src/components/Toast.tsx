import { create } from 'zustand'

interface Toast {
  id: string
  message: string
  type: 'error' | 'success' | 'info'
}

interface ToastStore {
  toasts: Toast[]
  add: (message: string, type?: Toast['type']) => void
  remove: (id: string) => void
}

export const useToast = create<ToastStore>((set) => ({
  toasts: [],
  add: (message, type = 'info') => {
    const id = crypto.randomUUID()
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4000)
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export function ToastContainer() {
  const { toasts } = useToast()
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} {...t} />
      ))}
    </div>
  )
}

function ToastItem({ message, type }: Toast) {
  const bg =
    type === 'error' ? 'bg-red-500/90' : type === 'success' ? 'bg-green-500/90' : 'bg-[var(--sidebar-hover)]'
  return (
    <div
      className={`${bg} text-white px-4 py-3 rounded-lg shadow-lg text-sm animate-in fade-in slide-in-from-right-4`}
    >
      {message}
    </div>
  )
}
