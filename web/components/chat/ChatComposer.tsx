'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { CornerDownLeft, Square, Settings2, Paperclip, Plus, BookMarked, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui/Button'

export function ChatComposer({
  value,
  onChange,
  onSend,
  onStop,
  disabled,
  streaming,
  onDeepSend
}: {
  value: string
  onChange: (v: string) => void
  onSend: () => void
  onStop: () => void
  disabled: boolean
  streaming: boolean
  onDeepSend?: (payload: { prompt: string; file?: File | null; tone?: string; language?: string; length?: 'short' | 'medium' | 'long' | undefined }) => void
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [showResearchOptions, setShowResearchOptions] = useState(false)
  const [selectedResearch, setSelectedResearch] = useState<'normal' | 'deep' | null>(null)
  const [attachedFile, setAttachedFile] = useState<File | null>(null)
  const [context, setContext] = useState('')
  const [showContextInput, setShowContextInput] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = '0px'
    const next = Math.min(el.scrollHeight, 300)
    el.style.height = `${next}px`
  }, [value])

  const hint = useMemo(() => {
    return streaming ? 'Gerando…' : 'Enter envia • Shift+Enter quebra linha'
  }, [streaming])

  const [savedPrompts, setSavedPrompts] = useState<string[]>(() => {
    const fallback = ['Resumir texto', 'Criar roteiro', 'Brainstorm', 'Análise SWOT', 'Feedback']
    try {
      const raw = localStorage.getItem('saved_prompts_v1')
      if (!raw) return fallback
      const parsed = JSON.parse(raw) as unknown
      if (!Array.isArray(parsed)) return fallback
      const cleaned = parsed.filter((v): v is string => typeof v === 'string' && v.trim())
      return cleaned.length ? cleaned : fallback
    } catch {
      return fallback
    }
  })

  const persistSavedPrompts = (items: string[]) => {
    try {
      localStorage.setItem('saved_prompts_v1', JSON.stringify(items))
    } catch {}
  }

  // Inserir prompt salvo
  const handlePromptClick = (prompt: string) => {
    const newValue = value ? `${value}\n\n${prompt}` : prompt
    onChange(newValue)
    ref.current?.focus()
  }

  const handleSaveCurrentPrompt = () => {
    const trimmed = value.trim()
    if (!trimmed) return
    try {
      const arr = [trimmed, ...savedPrompts.filter((p) => p !== trimmed)].slice(0, 30)
      setSavedPrompts(arr)
      persistSavedPrompts(arr)
    } catch {}
  }

  // Mudar tipo de pesquisa
  const handleResearchSelect = (type: 'normal' | 'deep') => {
    setSelectedResearch(selectedResearch === type ? null : type)
    setShowResearchOptions(false)
  }

  // Anexar arquivo
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAttachedFile(file)
      // Adicionar nome do arquivo ao prompt
      const fileName = `[Arquivo anexado: ${file.name}]`
      const newValue = value ? `${value}\n\n${fileName}` : fileName
      onChange(newValue)
    }
  }

  // Adicionar contexto
  const handleAddContext = () => {
    if (context.trim()) {
      const contextText = `[Contexto: ${context}]`
      const newValue = value ? `${value}\n\n${contextText}` : contextText
      onChange(newValue)
      setContext('')
      setShowContextInput(false)
    }
  }

  // Enviar com metadata de pesquisa
  const handleSend = () => {
    // Se houver pesquisa selecionada, adicionar ao prompt
    // If a file is attached and parent provided onDeepSend, prefer sending as multipart/base64
    if (attachedFile && typeof onDeepSend === 'function') {
      onDeepSend({ prompt: value, file: attachedFile })
      return
    }

    if (selectedResearch) {
      // If 'deep' and parent provided handler, call it and return
      if (selectedResearch === 'deep' && typeof onDeepSend === 'function') {
        onDeepSend({ prompt: value, file: attachedFile })
        return
      }

      const researchPrefix = selectedResearch === 'deep' ? '[PESQUISA PROFUNDA] ' : '[PESQUISA NORMAL] '
      onChange(researchPrefix + value)
    }
    onSend()
  }

  return (
    <div className="space-y-4">
      {/* Saved Prompts Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 px-2">
          <BookMarked className="h-4 w-4 text-white/40" />
          <span className="text-xs text-white/50 font-medium">PROMPTS SALVOS</span>
        </div>
        <div className="flex gap-2 overflow-x-auto px-2 pb-2 -mx-2">
          {savedPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handlePromptClick(prompt)}
              type="button"
              className="shrink-0 rounded-full bg-blue-500/15 hover:bg-blue-500/25 px-4 py-2 text-xs font-medium text-blue-300 hover:text-blue-200 transition border border-blue-500/30 hover:border-blue-500/50 whitespace-nowrap"
            >
              + {prompt}
            </button>
          ))}
          <button
            onClick={handleSaveCurrentPrompt}
            type="button"
            className="shrink-0 rounded-full bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-medium text-white/50 transition border border-white/10 whitespace-nowrap"
          >
            Salvar prompt
          </button>
        </div>
      </div>

      {/* Main Composer Box */}
      <div className="rounded-2xl bg-[color:var(--surface-elevated-2)] border border-white/10 p-4 space-y-3">
        {/* Research Type Options */}
        {showResearchOptions && (
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-white/10">
            <button
              onClick={() => handleResearchSelect('normal')}
              type="button"
              className={cn(
                'rounded-lg p-3 text-left transition text-sm font-medium border',
                selectedResearch === 'normal'
                  ? 'bg-blue-500/20 border-blue-500/50 text-blue-300'
                  : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
              )}
            >
              <div>⚡ Pesquisa Normal</div>
              <div className="text-xs text-white/50 mt-1">Resposta rápida</div>
            </button>
            <button
              onClick={() => handleResearchSelect('deep')}
              type="button"
              className={cn(
                'rounded-lg p-3 text-left transition text-sm font-medium border',
                selectedResearch === 'deep'
                  ? 'bg-purple-500/20 border-purple-500/50 text-purple-300'
                  : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
              )}
            >
              <div>🔍 Pesquisa Profunda</div>
              <div className="text-xs text-white/50 mt-1">Análise detalhada</div>
            </button>
          </div>
        )}

        {/* Selected Research Badge */}
        {selectedResearch && !showResearchOptions && (
          <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 border border-white/10">
            <div className={cn(
              'h-2 w-2 rounded-full',
              selectedResearch === 'deep' ? 'bg-purple-400' : 'bg-blue-400'
            )} />
            <span className="text-xs text-white/70">
              {selectedResearch === 'deep' ? '🔍 Pesquisa Profunda' : '⚡ Pesquisa Normal'}
            </span>
            <button
              onClick={() => setSelectedResearch(null)}
              type="button"
              className="ml-1 text-white/40 hover:text-white/70 text-xs font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* File Attachment Info */}
        {attachedFile && (
          <div className="flex items-center justify-between bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2">
            <span className="text-xs text-green-300">📎 {attachedFile.name}</span>
            <button
              onClick={() => setAttachedFile(null)}
              type="button"
              className="text-green-400 hover:text-green-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Context Input */}
        {showContextInput && (
          <div className="space-y-2 pb-3 border-b border-white/10">
            <input
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAddContext()
                }
              }}
              placeholder="Adicione contexto importante…"
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder:text-white/30 outline-none focus:border-white/20"
              autoFocus
            />
            <div className="flex gap-2">
              <Button
                onClick={handleAddContext}
                size="sm"
                type="button"
                className="flex-1"
              >
                Adicionar Contexto
              </Button>
              <button
                onClick={() => setShowContextInput(false)}
                type="button"
                className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white/70 transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Textarea */}
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSend()
            }
          }}
          placeholder="Descreva o que você precisa…"
          disabled={streaming}
          className="w-full min-h-[120px] max-h-[300px] resize-none bg-transparent text-base text-white outline-none placeholder:text-white/30 disabled:opacity-50"
        />

        {/* Action Bar */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <div className="flex items-center gap-1">
            {/* Research Button */}
            <button
              onClick={() => setShowResearchOptions(!showResearchOptions)}
              type="button"
              className={cn(
                'p-2.5 rounded-lg transition',
                showResearchOptions || selectedResearch
                  ? 'bg-white/10 text-white'
                  : 'text-white/50 hover:bg-white/5 hover:text-white'
              )}
              title="Opções de pesquisa"
            >
              <Settings2 className="h-5 w-5" />
            </button>

            {/* Attachment Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              type="button"
              className={cn(
                'p-2.5 rounded-lg transition',
                attachedFile ? 'bg-green-500/20 text-green-300' : 'text-white/50 hover:bg-white/5 hover:text-white'
              )}
              title="Anexar arquivo"
            >
              <Paperclip className="h-5 w-5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* Add Context Button */}
            <button
              onClick={() => setShowContextInput(!showContextInput)}
              type="button"
              className={cn(
                'p-2.5 rounded-lg transition',
                showContextInput ? 'bg-white/10 text-white' : 'text-white/50 hover:bg-white/5 hover:text-white'
              )}
              title="Adicionar contexto"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>

          {/* Send/Stop Button */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/40">{hint}</span>
            {streaming ? (
              <Button
                variant="secondary"
                onClick={onStop}
                size="sm"
                type="button"
              >
                <Square className="h-4 w-4" />
                Parar
              </Button>
            ) : (
              <Button
                onClick={handleSend}
                disabled={disabled}
                size="sm"
                type="button"
              >
                <CornerDownLeft className="h-4 w-4" />
                Enviar
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
