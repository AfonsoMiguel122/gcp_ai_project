'use client'

import { useState } from 'react'
import { Download, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

type FileItem = {
  id: string
  filename: string
  sizeLabel: string
  createdAt: string
}

const demoFiles: FileItem[] = [
  { id: '1', filename: 'brief-projeto.pdf', sizeLabel: '1.2 MB', createdAt: 'Hoje' },
  { id: '2', filename: 'notas-reuniao.txt', sizeLabel: '18 KB', createdAt: 'Ontem' }
]

export default function FilesPage() {
  const [items] = useState<FileItem[]>(demoFiles)

  return (
    <div className="space-y-4">
      <div>
        <div className="text-lg font-semibold text-[color:var(--text-primary)]">Files</div>
        <div className="mt-1 text-sm text-[color:var(--muted)]">Envie e gerencie arquivos para anexar em solicitações.</div>
      </div>

      <Card className="rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[color:var(--text-primary)]">Upload</div>
            <div className="mt-1 text-sm text-[color:var(--muted)]">Arraste e solte ou selecione um arquivo.</div>
          </div>
          <Button>
            <Upload className="h-4 w-4" />
            Enviar arquivo
          </Button>
        </div>
        <div className="mt-4 rounded-3xl bg-[color:var(--surface-elevated-2)] p-10 text-center text-sm text-[color:var(--muted)] shadow-[inset_0_0_0_1px_var(--border)]">
          Solte seus arquivos aqui
        </div>
      </Card>

      <div className="grid gap-3">
        {items.map((f) => (
          <Card key={f.id} className="rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-[color:var(--text-primary)]">{f.filename}</div>
                <div className="mt-1 text-xs text-[color:var(--muted)]">
                  {f.sizeLabel} • {f.createdAt}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm">
                  <Download className="h-4 w-4" />
                  Download
                </Button>
                <Button variant="secondary" size="sm">
                  <Trash2 className="h-4 w-4" />
                  Excluir
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
