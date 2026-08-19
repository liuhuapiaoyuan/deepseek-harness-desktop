/** Local Streamable HTTP MCP listener for dsh-mcp-client. */

import { randomUUID } from 'node:crypto'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js'
import type { QianchuanRuntime } from '../commerce/runtime.js'
import { createQianchuanMcpServer } from './server.js'

export const MCP_PATH = '/mcp'

export interface QianchuanHttpServer {
  readonly port: number
  readonly url: string
  close(): Promise<void>
}

interface McpSession {
  readonly server: McpServer
  readonly transport: StreamableHTTPServerTransport
}

export function mcpListenUrl(port: number): string {
  return `http://127.0.0.1:${port}${MCP_PATH}`
}

export async function listenQianchuanHttp(
  runtime: QianchuanRuntime,
  port: number,
): Promise<QianchuanHttpServer> {
  const sessions = new Map<string, McpSession>()
  const httpServer = createServer((req, res) => {
    handleMcpRequest(runtime, sessions, req, res).catch(() => {
      if (!res.headersSent) res.writeHead(500)
      res.end('MCP handler failed')
    })
  })
  try {
    await listen(httpServer, port)
  } catch (error) {
    httpServer.close()
    throw error
  }
  const address = httpServer.address()
  if (address === null || typeof address === 'string') {
    await closeServer(httpServer)
    throw new Error('Qianchuan MCP HTTP server did not bind a TCP port')
  }
  return {
    port: address.port,
    url: mcpListenUrl(address.port),
    close: async () => {
      const open = [...sessions.values()]
      sessions.clear()
      await Promise.all(open.map(session => session.transport.close()))
      await closeServer(httpServer)
    },
  }
}

async function handleMcpRequest(
  runtime: QianchuanRuntime,
  sessions: Map<string, McpSession>,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const path = req.url === undefined ? '/' : new URL(req.url, 'http://127.0.0.1').pathname
  if (path !== MCP_PATH) {
    res.writeHead(404).end()
    return
  }
  const sessionId = headerValue(req.headers['mcp-session-id'])
  if (sessionId !== undefined) {
    const existing = sessions.get(sessionId)
    if (existing === undefined) {
      res.writeHead(404).end()
      return
    }
    await existing.transport.handleRequest(req, res)
    return
  }
  await acceptSession(runtime, sessions, req, res)
}

async function acceptSession(
  runtime: QianchuanRuntime,
  sessions: Map<string, McpSession>,
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const server = createQianchuanMcpServer(runtime)
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
    onsessioninitialized: id => {
      sessions.set(id, { server, transport })
    },
    onsessionclosed: id => {
      sessions.delete(id)
      void server.close()
    },
  })
  transport.onclose = () => {
    const id = transport.sessionId
    if (id !== undefined) sessions.delete(id)
    void server.close()
  }
  try {
    await server.connect(transport as Transport)
    await transport.handleRequest(req, res)
  } finally {
    const id = transport.sessionId
    if (id === undefined || !sessions.has(id)) {
      await transport.close()
      await server.close()
    }
  }
}

function headerValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0]
  return value
}

function listen(server: Server, port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => {
      server.off('error', reject)
      resolve()
    })
  })
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close(error => error === undefined ? resolve() : reject(error))
  })
}
