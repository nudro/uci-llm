/**
 * PrintableChatDocument — Renders the full chat for PDF export.
 * Used by exportToPdf: opens in a new window, then triggers window.print().
 *
 * Structure:
 * - Header: logo (left) + "Unconventional Concepts, Inc." (right/centered)
 * - Thin divider under header
 * - Message blocks (user + assistant) in order
 * - Footer: timestamp (left), "Page X of Y" (right) — page numbers via browser print
 *
 * Typography/margins: see src/styles/print.css (--print-font-size-base, --print-margin)
 */
import { marked } from 'marked'

interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  createdAt: string
}

marked.setOptions({ gfm: true, breaks: true })

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function markdownToHtml(md: string): string {
  let html = marked.parse(md, { async: false }) as string
  // Add language label to code blocks: <pre><code class="language- py"> → <pre><span class="code-lang">py</span><code...>
  html = html.replace(/<pre><code class="language-(\w+)">/g, (_, lang) =>
    `<pre><span class="code-lang">${escapeHtml(lang)}</span><code class="language-${escapeHtml(lang)}">`
  )
  return html
}

export function getPrintableHtml(messages: Message[]): string {
  const timestamp = new Date().toLocaleString()
  const logoUrl = new URL('/logo.png', window.location.origin).href

  const messagesHtml = messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => {
      const label = m.role === 'user' ? 'User' : 'Assistant'
      const content =
        m.role === 'assistant'
          ? `<div class="print-content">${markdownToHtml(m.content)}</div>`
          : `<div class="print-content"><p>${escapeHtml(m.content).replace(/\n/g, '<br>')}</p></div>`
      return `<div class="print-message ${m.role}"><div class="print-message-label">${label}</div>${content}</div>`
    })
    .join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Chat Export</title>
  <link rel="stylesheet" href="${new URL('/print.css', window.location.origin).href}">
</head>
<body>
  <header class="print-header">
    <img src="${logoUrl}" alt="Logo" />
    <span class="company-name">Unconventional Concepts, Inc.</span>
  </header>
  <main class="print-messages">
    ${messagesHtml}
  </main>
  <footer class="print-footer">
    <span class="timestamp">${escapeHtml(timestamp)}</span>
    <span class="pagination"></span>
  </footer>
</body>
</html>`
}
