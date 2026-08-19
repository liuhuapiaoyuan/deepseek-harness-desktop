import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import type { Context } from '@deepseek-ai/cordis'
import type { SettingsScope } from '@deepseek-ai/dsh-settings'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { MarketSettingsDocument } from '../src/catalog/source-store.js'
import {
  registerAccountRoutes,
  ROUTE_ACCOUNT_LOGIN,
  ROUTE_ACCOUNT_SESSION,
} from '../src/host/account-routes.js'
import { MarketAccountService } from '../src/host/account-service.js'
import type { CloudHttp } from '../src/host/cloud-http.js'
import { marketRoutes } from '../src/host/routes.js'

type RouteHandler = (req: IncomingMessage, res: ServerResponse) => void | Promise<void>

interface AccountServer {
  readonly baseUrl: string
  readonly close: () => Promise<void>
}

function localHeaders(server: AccountServer): Record<string, string> {
  return {
    host: new URL(server.baseUrl).host,
    origin: server.baseUrl,
  }
}

async function closeServer(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close(error => { if (error === undefined) resolve(); else reject(error) })
  })
}

async function startAccountServer(options: {
  cloudBaseUrl?: string
  http?: CloudHttp
} = {}): Promise<AccountServer> {
  const routes = new Map<string, RouteHandler>()
  const settingsDocument: MarketSettingsDocument = { sources: [] }
  const scope = {
    get: () => settingsDocument,
    update: async () => {},
    replace: async () => {},
  } as unknown as SettingsScope<MarketSettingsDocument>
  const account = new MarketAccountService({
    cloudBaseUrl: options.cloudBaseUrl ?? '',
    scope,
    settings: { mutate: async () => {}, update: async () => {}, replace: async () => {} },
    ...(options.http === undefined ? {} : { http: options.http }),
  })
  const server = createServer((req, res) => {
    const pathname = new URL(req.url ?? '/', 'http://localhost').pathname
    const handler = routes.get(pathname)
    if (handler === undefined) {
      res.statusCode = 404
      res.end()
      return
    }
    void Promise.resolve(handler(req, res)).catch((cause: unknown) => {
      res.statusCode = 500
      res.end(cause instanceof Error ? cause.message : String(cause))
    })
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address() as AddressInfo
  const ctx = {
    webServer: {
      port,
      register: (route: { readonly path: string; readonly handler: RouteHandler }) => {
        routes.set(route.path, route.handler)
        return () => { routes.delete(route.path) }
      },
    },
  } as unknown as Context
  const dispose = registerAccountRoutes(ctx, account)
  return {
    baseUrl: `http://127.0.0.1:${String(port)}`,
    close: async () => {
      dispose()
      await closeServer(server)
    },
  }
}

describe('market account routes', () => {
  afterEach(() => { vi.restoreAllMocks() })

  it('exposes the account routes on the public market route table', () => {
    expect(marketRoutes.accountSession).toBe(ROUTE_ACCOUNT_SESSION)
    expect(marketRoutes.accountLogin).toBe(ROUTE_ACCOUNT_LOGIN)
  })

  it('rejects login when the cloud base URL is not configured', async () => {
    const server = await startAccountServer({ cloudBaseUrl: '' })
    try {
      const response = await fetch(`${server.baseUrl}${ROUTE_ACCOUNT_LOGIN}`, {
        method: 'POST',
        headers: {
          ...localHeaders(server),
          'content-type': 'application/json',
        },
        body: JSON.stringify({ username: 'ada', password: 'secret' }),
      })
      expect(response.status).toBe(503)
      await expect(response.json()).resolves.toMatchObject({ code: 'not-configured' })
    } finally {
      await server.close()
    }
  })

  it('returns a signed-out session when no key is stored', async () => {
    const server = await startAccountServer({ cloudBaseUrl: 'https://cloud.example' })
    try {
      const response = await fetch(`${server.baseUrl}${ROUTE_ACCOUNT_SESSION}`, {
        headers: localHeaders(server),
      })
      expect(response.status).toBe(200)
      await expect(response.json()).resolves.toEqual({ loggedIn: false, configured: true })
    } finally {
      await server.close()
    }
  })
})
