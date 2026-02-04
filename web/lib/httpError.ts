export function getHttpErrorMessage(err: unknown): string {
  if (typeof err === 'object' && err) {
    const e = err as { message?: unknown; response?: unknown }
    const msg = e.message
    if (typeof msg === 'string') return msg
    const resp = e.response as { data?: { error?: unknown } } | undefined
    const apiMsg = resp?.data?.error
    if (typeof apiMsg === 'string') return apiMsg
  }
  return 'Erro inesperado'
}
