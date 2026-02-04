'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

interface CodeBlockProps {
  code: string
  language?: string
}

export function CodeBlock({ code, language = 'javascript' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="my-4 rounded-lg bg-black/80 overflow-hidden border border-white/10">
      <div className="flex items-center justify-between bg-black/60 px-4 py-2 border-b border-white/10">
        <span className="text-xs text-white/60 font-medium">{language}</span>
        <button
          onClick={copyToClipboard}
          className="flex items-center gap-2 rounded px-2 py-1 text-xs text-white/70 hover:bg-white/10 transition"
          title="Copiar código"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              Copiado!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copiar
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-sm text-white/90 font-mono">
        <code>{code}</code>
      </pre>
    </div>
  )
}
