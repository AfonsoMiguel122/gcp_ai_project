export type SseEvent = {
  event: string
  data: string
}

export async function* parseSseStream(stream: ReadableStream<Uint8Array>): AsyncGenerator<SseEvent> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()

  let buffer = ''
  let currentEvent = 'message'
  let currentData = ''

  function flush(): SseEvent | null {
    if (!currentData.trim()) {
      currentEvent = 'message'
      currentData = ''
      return null
    }
    const ev: SseEvent = { event: currentEvent, data: currentData.trimEnd() }
    currentEvent = 'message'
    currentData = ''
    return ev
  }

  while (true) {
    const { value, done } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })

    let idx: number
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, idx)
      buffer = buffer.slice(idx + 1)

      const trimmed = line.replace(/\r$/, '')
      if (!trimmed) {
        const ev = flush()
        if (ev) yield ev
        continue
      }

      if (trimmed.startsWith('event:')) {
        currentEvent = trimmed.slice('event:'.length).trim() || 'message'
        continue
      }

      if (trimmed.startsWith('data:')) {
        const d = trimmed.slice('data:'.length)
        currentData += `${d.trimStart()}\n`
      }
    }
  }

  const last = flush()
  if (last) yield last
}

