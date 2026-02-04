'use client'

import { useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Lightbulb, Paperclip, Settings2, Sparkles, Wand2, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore } from '@/stores/chatStore'

type PendingAttachment = {
  id: string
  name: string
  type: string
  size: number
  text?: string
}

const ATTACH_STORAGE_PREFIX = 'cortex.attach.'

type QuickAction = {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  prompt: string
}

function displayName(email: string | null | undefined): string {
  if (!email) return 'você'
  const raw = (email.split('@')[0] || '').replace(/[._-]+/g, ' ')
  const words = raw
    .trim()
    .split(' ')
    .filter(Boolean)
  if (!words.length) return 'você'
  return words.map((w) => w.slice(0, 1).toUpperCase() + w.slice(1)).join(' ')
}

export default function AppPage() {
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const setActiveThreadId = useChatStore((s) => s.setActiveThreadId)

  const [prompt, setPrompt] = useState('')
  const [deeper, setDeeper] = useState(false)
  const [attachment, setAttachment] = useState<PendingAttachment | null>(null)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const quickActions: QuickAction[] = useMemo(
    () => [
      {
        title: 'Synthesize Data',
        description: 'Turn my meeting notes into 5 key bullet points for the team.',
        icon: FileText,
        prompt: 'Transforme minhas anotações da reunião em 5 tópicos para o time:\n\n'
      },
      {
        title: 'Creative Brainstorm',
        description: 'Generate 3 taglines for a new sustainable fashion brand.',
        icon: Wand2,
        prompt: 'Gere 3 taglines para uma nova marca de moda sustentável. Público-alvo e valores:\n\n'
      },
      {
        title: 'Check Facts',
        description: 'Compare key differences between GDPR and CCPA.',
        icon: Lightbulb,
        prompt: 'Compare as principais diferenças entre GDPR e CCPA em tópicos.\n\n'
      }
    ],
    []
  )

  const name = displayName(user?.email)

  function startChat() {
    const value = prompt.trim()
    if (!value) return
    const q = new URLSearchParams()
    q.set('prompt', value)
    if (deeper) q.set('mode', 'research')
    if (attachment?.id) q.set('attach', attachment.id)
    setActiveThreadId(null)
    router.push(`/app/chat?${q.toString()}`)
  }

  async function onPickFile(file: File) {
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    const maxChars = 80_000
    const type = file.type || 'application/octet-stream'
    const isProbablyText =
      type.startsWith('text/') ||
      /\.(txt|md|csv|json|log|xml|yml|yaml)$/i.test(file.name)

    const item: PendingAttachment = {
      id,
      name: file.name,
      type,
      size: file.size
    }

    if (isProbablyText && file.size <= 2_000_000) {
      try {
        const text = await file.text()
        item.text = text.length > maxChars ? `${text.slice(0, maxChars)}\n\n[conteúdo truncado]` : text
      } catch {
      }
    }

    try {
      sessionStorage.setItem(`${ATTACH_STORAGE_PREFIX}${id}`, JSON.stringify(item))
      setAttachment(item)
    } catch {
      setAttachment(item)
    }
  }

  function clearAttachment() {
    if (attachment?.id) {
      try {
        sessionStorage.removeItem(`${ATTACH_STORAGE_PREFIX}${attachment.id}`)
      } catch {
      }
    }
    setAttachment(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-[color:var(--surface-elevated)] px-8 py-10 shadow-[0_0_0_1px_var(--border),0_24px_70px_-46px_rgba(0,0,0,.45)]">
        <div className="mx-auto max-w-[860px] text-center">
          <div className="mx-auto mb-6 grid h-20 w-20 place-items-center">
            <div className="relative h-16 w-16">
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(139,92,246,.85),rgba(96,165,250,.35)_55%,rgba(255,255,255,0)_75%)] blur-[1px]" />
              <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_60%_70%,rgba(139,92,246,.45),rgba(96,165,250,.25)_55%,rgba(255,255,255,0)_75%)]" />
              <div className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(139,92,246,.20)]" />
            </div>
          </div>
          <div className="text-3xl font-semibold tracking-tight text-[color:var(--primary)]">Hello, {name}</div>
          <div className="mt-2 text-4xl font-semibold tracking-tight text-[color:var(--text-primary)]">How can I assist you today?</div>

          <div className="mt-8 text-left">
            <Card className="rounded-3xl p-4">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0]
                  if (!file) return
                  void onPickFile(file)
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium transition',
                    deeper
                      ? 'bg-[rgba(139,92,246,.14)] text-[color:var(--primary)] shadow-[inset_0_0_0_1px_rgba(139,92,246,.25)]'
                      : 'bg-[color:var(--surface-elevated-2)] text-[color:var(--text-secondary)] shadow-[inset_0_0_0_1px_var(--border)] hover:bg-[color:var(--surface-elevated)]'
                  )}
                  onClick={() => setDeeper((v) => !v)}
                  type="button"
                >
                  <Sparkles className="h-4 w-4" />
                  Deeper Research
                </button>
                <div className="flex items-center gap-2">
                  <button className="grid h-9 w-9 place-items-center rounded-xl bg-[color:var(--surface-elevated-2)] text-[color:var(--muted)] shadow-[inset_0_0_0_1px_var(--border)] transition hover:bg-[color:var(--surface-elevated)]">
                    <Wand2 className="h-4 w-4" />
                  </button>
                  <button className="grid h-9 w-9 place-items-center rounded-xl bg-[color:var(--surface-elevated-2)] text-[color:var(--muted)] shadow-[inset_0_0_0_1px_var(--border)] transition hover:bg-[color:var(--surface-elevated)]">
                    <Lightbulb className="h-4 w-4" />
                  </button>
                  <button className="grid h-9 w-9 place-items-center rounded-xl bg-[color:var(--surface-elevated-2)] text-[color:var(--muted)] shadow-[inset_0_0_0_1px_var(--border)] transition hover:bg-[color:var(--surface-elevated)]">
                    <Settings2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
                <textarea
                  ref={inputRef}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe what you need…"
                  className="min-h-[104px] w-full resize-none rounded-2xl bg-[color:var(--surface-elevated-2)] px-4 py-3 text-sm text-[color:var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border)] outline-none transition focus:shadow-[inset_0_0_0_1px_rgba(139,92,246,.28),0_0_0_4px_var(--primary-glow)]"
                />

                <div className="flex flex-col gap-2">
                  <Button
                    className="h-11 rounded-2xl"
                    disabled={!prompt.trim()}
                    onClick={startChat}
                  >
                    <Sparkles className="h-4 w-4" />
                    Send
                  </Button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-[color:var(--surface-elevated-2)] px-4 text-sm text-[color:var(--text-secondary)] shadow-[inset_0_0_0_1px_var(--border)] transition hover:bg-[color:var(--surface-elevated)]"
                  >
                    <Paperclip className="h-4 w-4" />
                    Attach file
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 px-1 text-xs text-[color:var(--muted)]">
                <Sparkles className="h-3.5 w-3.5 text-[color:var(--primary)]" />
                Saved prompts
              </div>

              {attachment ? (
                <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[color:var(--surface-elevated-2)] px-3 py-2 text-xs text-[color:var(--text-secondary)] shadow-[inset_0_0_0_1px_var(--border)]">
                    <Paperclip className="h-3.5 w-3.5" />
                    <span className="max-w-[420px] truncate">{attachment.name}</span>
                    <button
                      type="button"
                      onClick={clearAttachment}
                      className="grid h-5 w-5 place-items-center rounded-full bg-[color:var(--surface-elevated)] text-[color:var(--muted)] shadow-[inset_0_0_0_1px_var(--border)]"
                      aria-label="Remover anexo"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : null}
            </Card>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {quickActions.map((a) => {
          const Icon = a.icon
          return (
            <button
              key={a.title}
              className="rounded-3xl bg-[color:var(--surface-elevated)] p-5 text-left shadow-[0_0_0_1px_var(--border),0_16px_46px_-34px_rgba(0,0,0,.40)] transition hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--border)_60%,white_18%),0_22px_60px_-40px_rgba(0,0,0,.44)]"
              onClick={() => {
                setPrompt(a.prompt)
                requestAnimationFrame(() => inputRef.current?.focus())
              }}
            >
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[rgba(139,92,246,.12)] text-[color:var(--primary)]">
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-4 text-sm font-semibold text-[color:var(--text-primary)]">{a.title}</div>
              <div className="mt-1 text-sm text-[color:var(--muted)]">{a.description}</div>
            </button>
          )
        })}
      </div>

      <div className="text-center text-sm text-[color:var(--muted)]">
        Join the valerius community for more insights{' '}
        <a className="font-medium text-[color:var(--primary)] hover:underline" href="#">
          Join Discord
        </a>
      </div>
    </div>
  )
}
