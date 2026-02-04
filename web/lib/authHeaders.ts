export function authHeaders(token: string | null) {
  if (!token) return {}
  return { Authorization: `Bearer ${token}` }
}

