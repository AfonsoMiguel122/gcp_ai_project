import { z } from 'zod'
import { prisma } from '../prisma'
import { requireAuth } from '../plugins/auth'
import { env } from '../config/env'

const listMessagesSchema = z.object({
  threadId: z.string().min(1)
})

const sendSchema = z.object({
  threadId: z.string().min(1).optional(),
  content: z.string().min(1).max(8000)
})

type SseEventName = 'thread' | 'message' | 'delta' | 'done' | 'error'

function sseWrite(raw: import('http').ServerResponse, event: SseEventName, data: unknown) {
  raw.write(`event: ${event}\n`)
  raw.write(`data: ${JSON.stringify(data)}\n\n`)
}

function safeTitleFromContent(content: string): string {
  const trimmed = content.trim().replace(/\s+/g, ' ')
  return trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed || 'Nova conversa'
}

async function* streamOpenRouter(messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>) {
  if (!env.OPENROUTER_API_KEY) {
    const demo = 'Posso ajudar com isso. Me diga o objetivo e o contexto para eu gerar uma resposta premium.'
    for (const chunk of demo.match(/.{1,18}/g) || []) {
      yield chunk
      await new Promise((r) => setTimeout(r, 35))
    }
    return
  }

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: env.OPENROUTER_MODEL,
      stream: true,
      messages
    })
  })

  if (!res.ok || !res.body) {
    const demo = 'Não consegui conectar ao provedor agora. Tente novamente em instantes.'
    for (const chunk of demo.match(/.{1,18}/g) || []) {
      yield chunk
      await new Promise((r) => setTimeout(r, 35))
    }
    return
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })

    let idx: number
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, idx).trimEnd()
      buffer = buffer.slice(idx + 1)

      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const payload = trimmed.slice('data:'.length).trim()
      if (!payload || payload === '[DONE]') continue

      try {
        const json = JSON.parse(payload) as any
        const text = json?.choices?.[0]?.delta?.content
        if (typeof text === 'string' && text) yield text
      } catch {
      }
    }
  }
}

export async function chatRoutes(app: import('fastify').FastifyInstance) {
  app.get('/api/chat/threads', async (req, reply) => {
    requireAuth(req)
    const rows = await prisma.chatThread.findMany({
      where: { userId: req.auth!.sub, deletedAt: null },
      orderBy: { updatedAt: 'desc' },
      take: 50
    })

    return reply.send({
      items: rows.map((t) => ({
        id: t.id,
        title: t.title,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString()
      }))
    })
  })

  app.get('/api/chat/threads/:threadId/messages', async (req, reply) => {
    requireAuth(req)
    const params = listMessagesSchema.parse(req.params)

    const thread = await prisma.chatThread.findFirst({
      where: { id: params.threadId, userId: req.auth!.sub, deletedAt: null }
    })
    if (!thread) return reply.status(404).send({ error: 'THREAD_NOT_FOUND' })

    const rows = await prisma.chatMessage.findMany({
      where: { threadId: thread.id, userId: req.auth!.sub, deletedAt: null },
      orderBy: { createdAt: 'asc' },
      take: 200
    })

    return reply.send({
      thread: {
        id: thread.id,
        title: thread.title,
        createdAt: thread.createdAt.toISOString(),
        updatedAt: thread.updatedAt.toISOString()
      },
      items: rows.map((m) => ({
        id: m.id,
        threadId: m.threadId,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt.toISOString()
      }))
    })
  })

  app.delete('/api/chat/threads/:threadId', async (req, reply) => {
    requireAuth(req)
    const threadId = (req.params as any).threadId as string
    const userId = req.auth!.sub

    const thread = await prisma.chatThread.findFirst({
      where: { id: threadId, userId, deletedAt: null }
    })
    if (!thread) return reply.status(404).send({ error: 'THREAD_NOT_FOUND' })

    await prisma.chatThread.update({
      where: { id: threadId },
      data: { deletedAt: new Date() }
    })

    return reply.status(200).send({ success: true })
  })

  app.post('/api/chat/messages:stream', async (req, reply) => {
    requireAuth(req)
    const body = sendSchema.parse(req.body)

    reply.hijack()

    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
      'Access-Control-Allow-Origin': env.APP_ORIGIN,
      'Access-Control-Allow-Credentials': 'true',
      Vary: 'Origin'
    })

    reply.raw.flushHeaders?.()

    const userId = req.auth!.sub

    let thread = body.threadId
      ? await prisma.chatThread.findFirst({ where: { id: body.threadId, userId, deletedAt: null } })
      : null

    if (!thread) {
      thread = await prisma.chatThread.create({
        data: {
          userId,
          title: safeTitleFromContent(body.content)
        }
      })
    }

    sseWrite(reply.raw, 'thread', { threadId: thread.id, title: thread.title })

    const userMsg = await prisma.chatMessage.create({
      data: {
        userId,
        threadId: thread.id,
        role: 'user',
        content: body.content
      }
    })

    const assistantMsg = await prisma.chatMessage.create({
      data: {
        userId,
        threadId: thread.id,
        role: 'assistant',
        content: ''
      }
    })

    sseWrite(reply.raw, 'message', {
      userMessageId: userMsg.id,
      assistantMessageId: assistantMsg.id,
      createdAt: assistantMsg.createdAt.toISOString()
    })

    await prisma.chatThread.update({ where: { id: thread.id }, data: { updatedAt: new Date() } })

    const history = await prisma.chatMessage.findMany({
      where: { threadId: thread.id, userId, deletedAt: null },
      orderBy: { createdAt: 'asc' },
      take: 30
    })

    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: 'Você é um assistente premium. Responda em pt-BR com clareza e objetividade.' },
      ...history
        .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.content)
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }))
    ]

    let full = ''
    let closed = false
    req.raw.on('close', () => {
      closed = true
    })
    try {
      for await (const delta of streamOpenRouter(messages)) {
        if (closed || (req.raw as any).aborted || reply.raw.destroyed) break
        full += delta
        sseWrite(reply.raw, 'delta', { text: delta })
      }
    } catch {
      sseWrite(reply.raw, 'error', { message: 'STREAM_FAILED' })
    }

    const finalText = full.trim() ? full : 'Não consegui gerar uma resposta agora. Tente novamente.'

    await prisma.chatMessage.update({
      where: { id: assistantMsg.id },
      data: { content: finalText }
    })

    await prisma.chatThread.update({ where: { id: thread.id }, data: { updatedAt: new Date() } })

    sseWrite(reply.raw, 'done', { threadId: thread.id, messageId: assistantMsg.id })
    reply.raw.end()
  })
}
