import { z } from 'zod'
import { prisma } from '../prisma'
import { env } from '../config/env'
import { periodKeyFromDate } from '../lib/credits'
import { requireAuth } from '../plugins/auth'

const generateSchema = z.object({
  prompt: z.string().min(1).max(16000),
  modelCode: z.string().optional(),
  tone: z.string().optional(),
  language: z.string().optional(),
  length: z.enum(['short', 'medium', 'long']).optional(),
  fileName: z.string().optional(),
  fileBase64: z.string().optional()
})

function estimateTokens(text: string): number {
  return Math.max(1, Math.round(text.length / 4))
}

function creditsForTokens(tokens: number): number {
  if (tokens <= 200) return 1
  if (tokens <= 800) return 2
  return 3
}

async function generateTextMock(prompt: string) {
  const trimmed = prompt.trim()
  const base = trimmed.length > 600 ? `${trimmed.slice(0, 600)}…` : trimmed
  return `\n\nResposta (demo):\n- Ideia central: ${base}\n- Próximos passos: refine o tom, publique e monitore.\n`
}

async function generateTextOpenRouter(prompt: string): Promise<string> {
  if (!env.OPENROUTER_API_KEY) return generateTextMock(prompt)
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: env.OPENROUTER_MODEL,
      messages: [
        { role: 'system', content: 'Você é um assistente premium para geração de texto.' },
        { role: 'user', content: prompt }
      ]
    })
  })
  if (!res.ok) return generateTextMock(prompt)
  const json = (await res.json()) as any
  const text = json?.choices?.[0]?.message?.content
  if (typeof text !== 'string' || !text.trim()) return generateTextMock(prompt)
  return text
}

export async function aiRoutes(app: import('fastify').FastifyInstance) {
  app.post('/api/ai/generate', async (req, reply) => {
    requireAuth(req)
    const body = generateSchema.parse(req.body)

    const user = await prisma.user.findUnique({ where: { id: req.auth!.sub } })
    if (!user || user.deletedAt) return reply.status(401).send({ error: 'UNAUTHORIZED' })

    const now = new Date()
    const periodKey = periodKeyFromDate(now)
    const usage = await prisma.usageLog.upsert({
      where: { userId_periodKey: { userId: user.id, periodKey } },
      update: {},
      create: { userId: user.id, periodKey, usedCredits: 0 }
    })

    const activeSub = await prisma.subscription.findFirst({
      where: {
        userId: user.id,
        deletedAt: null,
        status: { in: ['ACTIVE', 'TRIALING'] }
      },
      include: { plan: true },
      orderBy: { createdAt: 'desc' }
    })

    const maxCredits = activeSub?.plan.monthlyCredits ?? env.FREE_MONTHLY_CREDITS
    if (usage.usedCredits >= maxCredits) {
      return reply.status(402).send({ error: 'CREDITS_EXHAUSTED', maxCredits })
    }

    // If fileBase64 is provided, try to decode and append text content when possible
    let promptWithFile = body.prompt
    if (body.fileBase64 && body.fileName) {
      try {
        const buf = Buffer.from(body.fileBase64, 'base64')
        const text = buf.toString('utf-8')
        // If the decoded text contains many nulls or non-printable characters, treat as binary
        const printableRatio = (text.replace(/\s/g, '').length) / Math.max(1, text.length)
        if (printableRatio > 0.6 && text.length < 20000) {
          promptWithFile = `${promptWithFile}\n\n[Arquivo: ${body.fileName}]\n${text}`
        } else {
          promptWithFile = `${promptWithFile}\n\n[Arquivo anexado: ${body.fileName}]`
        }
      } catch {
        promptWithFile = `${promptWithFile}\n\n[Arquivo anexado: ${body.fileName}]`
      }
    }

    const fullPrompt = [
      body.tone ? `Tom: ${body.tone}` : undefined,
      body.language ? `Idioma: ${body.language}` : undefined,
      body.length ? `Tamanho: ${body.length}` : undefined,
      promptWithFile
    ]
      .filter(Boolean)
      .join('\n')

    const outputText = await generateTextOpenRouter(fullPrompt)
    const tokens = estimateTokens(fullPrompt + outputText)
    const costCredits = creditsForTokens(tokens)

    if (usage.usedCredits + costCredits > maxCredits) {
      return reply.status(402).send({ error: 'CREDITS_EXHAUSTED', maxCredits })
    }

    const aiModel = body.modelCode
      ? await prisma.aiModel.findUnique({ where: { code: body.modelCode } })
      : null

    const requestRow = await prisma.aiRequest.create({
      data: {
        userId: user.id,
        aiModelId: aiModel?.id,
        prompt: body.prompt,
        outputText,
        tokens,
        costCredits
      }
    })

    await prisma.usageLog.update({
      where: { userId_periodKey: { userId: user.id, periodKey } },
      data: { usedCredits: { increment: costCredits } }
    })

    return reply.send({ requestId: requestRow.id, outputText, tokens, costCredits, periodKey, maxCredits })
  })

  app.get('/api/ai/history', async (req, reply) => {
    requireAuth(req)
    const rows = await prisma.aiRequest.findMany({
      where: { userId: req.auth!.sub, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 50
    })
    return reply.send({ items: rows })
  })
}

