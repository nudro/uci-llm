import Papa from 'papaparse'
import * as XLSX from 'xlsx'

export const ACCEPT = '.pdf,.csv,.xlsx,.docx,.txt,.md,.json,.png,.jpg,.jpeg,.webp'

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function getFileIcon(mime: string): string {
  if (mime.includes('pdf')) return '📄'
  if (mime.includes('sheet') || mime.includes('excel') || mime.includes('csv')) return '📊'
  if (mime.includes('word') || mime.includes('document')) return '📝'
  if (mime.includes('image')) return '🖼️'
  return '📎'
}

export async function parseCSV(file: File): Promise<string[][]> {
  return new Promise((resolve) => {
    Papa.parse(file, {
      complete: (r: { data: string[][] }) => resolve((r.data || []).slice(0, 11)),
    })
  })
}

export async function parseXLSX(file: File): Promise<string[][]> {
  const data = await file.arrayBuffer()
  const wb = XLSX.read(data, { type: 'array' })
  const ws = wb.Sheets[wb.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1 })
  return rows.slice(0, 11)
}

export async function getPDFPageCount(_file: File): Promise<number | undefined> {
  return undefined
}
