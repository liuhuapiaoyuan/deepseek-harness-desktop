import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Context } from '@deepseek-ai/cordis'
import { CloudAccountError } from './cloud-http.js'
import { MarketAccountService } from './account-service.js'
import { marketMutationAllowed, marketRequestAllowed } from './routes.js'

export const ROUTE_ACCOUNT_SESSION = '/api/shuangyuan-market/account/session'
export const ROUTE_ACCOUNT_LOGIN = '/api/shuangyuan-market/account/login'
export const ROUTE_ACCOUNT_LOGOUT = '/api/shuangyuan-market/account/logout'
export const ROUTE_ACCOUNT_REFRESH = '/api/shuangyuan-market/account/refresh'

const MAX_BODY_BYTES = 16 * 1024

function sendJson(res: ServerResponse, status: number, value: unknown): void {
  const body = JSON.stringify(value)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  res.end(body)
}

function sendAccountError(res: ServerResponse, cause: unknown): void {
  if (cause instanceof CloudAccountError) {
    const status = cause.code === 'not-configured' ? 503
      : cause.code === 'unauthorized' ? 401
        : cause.code === 'invalid-response' ? 502
          : 502
    sendJson(res, status, { error: cause.message, code: cause.code })
    return
  }
  sendJson(res, 500, { error: 'market account operation failed', code: 'unavailable' })
}

function requestContext(req: IncomingMessage, expectedPort: number) {
  const secFetchSite = req.headers['sec-fetch-site']
  return {
    remoteAddress: req.socket.remoteAddress,
    origin: req.headers.origin,
    host: req.headers.host,
    ...(typeof secFetchSite === 'string' ? { secFetchSite } : {}),
    expectedPort,
  }
}

function readJson(req: IncomingMessage, signal: AbortSignal): Promise<unknown> {
  if (signal.aborted) {
    return Promise.reject(signal.reason ?? new DOMException('The operation was aborted', 'AbortError'))
  }
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    let settled = false
    const finish = (callback: () => void) => {
      if (settled) return
      settled = true
      req.off('data', onData)
      req.off('end', onEnd)
      req.off('error', onError)
      signal.removeEventListener('abort', onAbort)
      callback()
    }
    const onData = (chunk: Buffer | string) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      size += buffer.length
      if (size > MAX_BODY_BYTES) {
        const cause = new Error('body too large')
        finish(() => {
          req.destroy(cause)
          reject(cause)
        })
        return
      }
      chunks.push(buffer)
    }
    const onEnd = () => {
      try {
        finish(() => resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown))
      } catch {
        finish(() => reject(new Error('invalid json')))
      }
    }
    const onError = (cause: Error) => finish(() => reject(cause))
    const onAbort = () => finish(() => reject(signal.reason ?? new DOMException('The operation was aborted', 'AbortError')))
    req.on('data', onData)
    req.once('end', onEnd)
    req.once('error', onError)
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

function readCredentials(value: unknown): { username: string; password: string } {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new CloudAccountError('invalid-response', 'login requires username and password')
  }
  const username = typeof (value as { username?: unknown }).username === 'string'
    ? (value as { username: string }).username.trim()
    : ''
  const password = typeof (value as { password?: unknown }).password === 'string'
    ? (value as { password: string }).password
    : ''
  if (username.length === 0 || password.length === 0) {
    throw new CloudAccountError('invalid-response', 'login requires username and password')
  }
  return { username, password }
}

export function registerAccountRoutes(ctx: Context, account: MarketAccountService): () => void {
  const expectedPort = ctx.webServer.port
  const routes = [
    ctx.webServer.register({ kind: 'exact', path: ROUTE_ACCOUNT_SESSION, handler: async (req, res) => {
      if (req.method !== 'GET' || !marketRequestAllowed(requestContext(req, expectedPort))) {
        sendJson(res, 403, { error: 'market request authority rejected' })
        return
      }
      try {
        sendJson(res, 200, await account.session())
      } catch (cause) {
        sendAccountError(res, cause)
      }
    }}),
    ctx.webServer.register({ kind: 'exact', path: ROUTE_ACCOUNT_LOGIN, handler: async (req, res) => {
      if (req.method !== 'POST' || !marketMutationAllowed(requestContext(req, expectedPort))) {
        sendJson(res, 405, { error: 'account login requires a local same-origin POST' })
        return
      }
      const controller = new AbortController()
      try {
        const body = readCredentials(await readJson(req, controller.signal))
        sendJson(res, 200, await account.login(body.username, body.password))
      } catch (cause) {
        sendAccountError(res, cause)
      }
    }}),
    ctx.webServer.register({ kind: 'exact', path: ROUTE_ACCOUNT_LOGOUT, handler: async (req, res) => {
      if (req.method !== 'POST' || !marketMutationAllowed(requestContext(req, expectedPort))) {
        sendJson(res, 405, { error: 'account logout requires a local same-origin POST' })
        return
      }
      try {
        sendJson(res, 200, await account.logout())
      } catch (cause) {
        sendAccountError(res, cause)
      }
    }}),
    ctx.webServer.register({ kind: 'exact', path: ROUTE_ACCOUNT_REFRESH, handler: async (req, res) => {
      if (req.method !== 'POST' || !marketMutationAllowed(requestContext(req, expectedPort))) {
        sendJson(res, 405, { error: 'account refresh requires a local same-origin POST' })
        return
      }
      try {
        sendJson(res, 200, await account.refresh())
      } catch (cause) {
        sendAccountError(res, cause)
      }
    }}),
  ]
  return () => {
    for (const dispose of routes) dispose()
  }
}
