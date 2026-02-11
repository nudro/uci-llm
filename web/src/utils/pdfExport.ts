/**
 * Export full chat to PDF via print-to-PDF.
 * Opens a new window with PrintableChatDocument, triggers window.print().
 * User chooses "Save as PDF" in the browser print dialog.
 *
 * No report structure — exports chat console content as a polished document.
 */
import { getPrintableHtml } from '../components/PrintableChatDocument'
import type { Message } from '../types'

export function exportToPdf(messages: Message[]): void {
  const filtered = messages.filter((m) => m.role === 'user' || m.role === 'assistant')
  if (filtered.length === 0) return

  const html = getPrintableHtml(filtered)
  const printWindow = window.open('', '_blank', 'noopener,noreferrer')
  if (!printWindow) {
    alert('Please allow pop-ups to export the chat to PDF.')
    return
  }

  printWindow.document.write(html)
  printWindow.document.close()

  // Wait for assets (logo, CSS) to load, then print
  const doPrint = () => {
    printWindow.focus()
    printWindow.print()
    printWindow.onafterprint = () => printWindow.close()
  }

  if (printWindow.document.readyState === 'complete') {
    doPrint()
  } else {
    printWindow.onload = doPrint
  }
}
