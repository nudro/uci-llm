/**
 * Export full chat to PDF via print-to-PDF.
 * Uses a hidden iframe (no pop-up) — triggers print dialog in-place.
 * User chooses "Save as PDF" in the browser print dialog.
 */
import { getPrintableHtml } from '../components/PrintableChatDocument'
import type { Message } from '../types'

export function exportToPdf(messages: Message[]): void {
  const filtered = messages.filter((m) => m.role === 'assistant')
  if (filtered.length === 0) return

  const html = getPrintableHtml(filtered)
  const iframe = document.createElement('iframe')
  iframe.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden'
  document.body.appendChild(iframe)

  const doc = iframe.contentWindow?.document
  if (!doc) {
    document.body.removeChild(iframe)
    return
  }

  doc.open()
  doc.write(html)
  doc.close()

  const doPrint = () => {
    iframe.contentWindow?.focus()
    iframe.contentWindow?.print()
    document.body.removeChild(iframe)
  }

  if (doc.readyState === 'complete') {
    doPrint()
  } else {
    iframe.onload = doPrint
  }
}
