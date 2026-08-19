import { resolveDevCatalogOrigin } from '../catalog/dev-catalog.js'

export class CloudAccountError extends Error {
  constructor(
    readonly code: 'not-configured' | 'unauthorized' | 'unavailable' | 'invalid-response',
    message: string,
  ) {
    super(message)
    this.name = 'CloudAccountError'
  }
}

export interface CloudHttpResponse {
  readonly status: number
  readonly json: unknown
}

export interface CloudHttpRequest {
  readonly method: 'GET' | 'POST'
  readonly path: string
  readonly headers?: Readonly<Record<string, string>>
  readonly body?: string
  readonly signal?: AbortSignal
}

export interface CloudHttp {
  request(init: CloudHttpRequest): Promise<CloudHttpResponse>
}

export function normalizeCloudBaseUrl(value: string): string {
  return value.trim().replace(/\/+$/u, '')
}

export function resolveCloudBaseUrl(configured: string): string {
  const fromConfig = normalizeCloudBaseUrl(configured)
  if (fromConfig.length > 0) return fromConfig
  const fromCloudEnv = normalizeCloudBaseUrl(process.env.DSH_SHUANGYUAN_CLOUD_BASE_URL ?? '')
  if (fromCloudEnv.length > 0) return fromCloudEnv
  return normalizeCloudBaseUrl(resolveDevCatalogOrigin() ?? '')
}

export function cloudOriginUrl(baseUrl: string): URL {
  const normalized = normalizeCloudBaseUrl(baseUrl)
  if (normalized.length === 0) {
    throw new CloudAccountError('not-configured', 'cloud account base URL is not configured')
  }
  let url: URL
  try {
    url = new URL(normalized.includes('://') ? normalized : `https://${normalized}`)
  } catch {
    throw new CloudAccountError('not-configured', 'cloud account base URL is invalid')
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new CloudAccountError('not-configured', 'cloud account base URL must be http or https')
  }
  return url
}

export function cloudRequestUrl(baseUrl: string, path: string): URL {
  const root = cloudOriginUrl(baseUrl)
  const relative = path.replace(/^\/+/u, '')
  const url = new URL(relative, `${root.origin}${root.pathname.replace(/\/?$/u, '/')}`)
  if (url.origin !== root.origin) {
    throw new CloudAccountError('unavailable', 'cloud request escaped the configured origin')
  }
  return url
}

export function createCloudHttp(baseUrl: string): CloudHttp {
  return {
    async request(init) {
      const url = cloudRequestUrl(baseUrl, init.path)
      let response: Response
      try {
        response = await fetch(url, {
          method: init.method,
          ...(init.headers === undefined ? {} : { headers: init.headers }),
          ...(init.body === undefined ? {} : { body: init.body }),
          ...(init.signal === undefined ? {} : { signal: init.signal }),
        })
      } catch (cause) {
        if (cause instanceof CloudAccountError) throw cause
        throw new CloudAccountError('unavailable', 'cloud account request failed')
      }
      let json: unknown
      try {
        json = await response.json()
      } catch {
        json = undefined
      }
      return { status: response.status, json }
    },
  }
}
