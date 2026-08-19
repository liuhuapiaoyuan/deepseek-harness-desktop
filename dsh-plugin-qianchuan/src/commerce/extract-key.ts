/** Accept a bare Access-Token or an official MCP URL that embeds API_KEY. */
export function extractApiKey(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed)
      const fromQuery = url.searchParams.get('API_KEY') ?? url.searchParams.get('api_key')
      if (fromQuery?.trim()) return fromQuery.trim()
    }
  } catch {
    // Fall through to the raw token.
  }
  return trimmed
}
