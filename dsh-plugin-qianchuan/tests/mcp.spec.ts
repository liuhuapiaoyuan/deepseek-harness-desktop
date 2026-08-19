import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js'
import { afterEach, describe, expect, it } from 'vitest'
import { OFFICIAL_TOOL_COUNT, OFFICIAL_TOOLS } from '../src/commerce/catalog.js'
import { LOCAL_SHOP_TOOLS } from '../src/commerce/local-tools.js'
import { createRuntime } from '../src/commerce/runtime.js'
import { listenQianchuanHttp, type QianchuanHttpServer } from '../src/mcp/http.js'

async function start(): Promise<{ server: QianchuanHttpServer, dir: string }> {
  const dir = await mkdtemp(join(tmpdir(), 'qianchuan-mcp-'))
  const runtime = createRuntime({
    apiKey: 'test',
    baseUrl: 'https://api.oceanengine.com',
    dataDir: dir,
  })
  return { dir, server: await listenQianchuanHttp(runtime, 0) }
}

describe('qianchuan MCP HTTP server', () => {
  const dirs: string[] = []
  const servers: QianchuanHttpServer[] = []

  afterEach(async () => {
    await Promise.all(servers.splice(0).map(server => server.close()))
    await Promise.all(dirs.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
  })

  it('lists official tools plus local shop tools and serves a mock read', async () => {
    const started = await start()
    dirs.push(started.dir)
    servers.push(started.server)
    const client = new Client({ name: 'qianchuan-test', version: '0.0.0' })
    const transport = new StreamableHTTPClientTransport(new URL(started.server.url))
    await client.connect(transport as Transport)
    try {
      const listed = await client.listTools()
      const names = listed.tools.map(tool => tool.name)
      expect(names).toHaveLength(OFFICIAL_TOOL_COUNT + LOCAL_SHOP_TOOLS.length)
      expect(names).toContain('qianchuan_report_ad_get_v1')
      expect(names).toContain('qianchuan_local_shop_list')
      const read = await client.callTool({ name: 'qianchuan_report_ad_get_v1', arguments: {} }) as {
        isError?: boolean
        content: Array<{ type: string, text?: string }>
      }
      expect(read.isError).toBeFalsy()
      const text = read.content[0]
      expect(text).toEqual(expect.objectContaining({ type: 'text' }))
      expect(text?.type).toBe('text')
      expect(JSON.parse(text?.text ?? '')).toEqual(expect.objectContaining({ mock: true }))
      const write = OFFICIAL_TOOLS.find(tool => tool.access === 'write')
      if (write === undefined) throw new Error('expected write tools')
      const denied = await client.callTool({ name: write.name, arguments: {} }) as { isError?: boolean }
      expect(denied.isError).toBe(true)
      const shops = await client.callTool({ name: 'qianchuan_local_shop_list', arguments: {} }) as {
        content: Array<{ text?: string }>
      }
      expect(JSON.parse(shops.content[0]?.text ?? '').shops).toHaveLength(3)
    } finally {
      await client.close()
    }
  })

  it('returns 404 outside /mcp', async () => {
    const started = await start()
    dirs.push(started.dir)
    servers.push(started.server)
    const response = await fetch(new URL('/', started.server.url))
    expect(response.status).toBe(404)
  })
})
