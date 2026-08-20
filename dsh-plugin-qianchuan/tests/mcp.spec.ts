import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js'
import { afterEach, describe, expect, it } from 'vitest'
import { OFFICIAL_TOOL_COUNT } from '../src/commerce/catalog.js'
import { LOCAL_SHOP_TOOLS } from '../src/commerce/local-tools.js'
import { createRuntime } from '../src/commerce/runtime.js'
import { listenQianchuanHttp, type QianchuanHttpServer } from '../src/mcp/http.js'
import { DEMO_ADVERTISER_ID, DEMO_LIVE_AD_PARAMS } from './fixtures.js'

interface ToolResult {
  isError?: boolean
  content: Array<{ type?: string, text?: string }>
}

async function start(): Promise<{ server: QianchuanHttpServer, dir: string }> {
  const dir = await mkdtemp(join(tmpdir(), 'qianchuan-mcp-'))
  const runtime = createRuntime({
    apiKey: 'test',
    baseUrl: 'https://api.oceanengine.com',
    dataDir: dir,
  })
  return { dir, server: await listenQianchuanHttp(runtime, 0) }
}

async function withClient<T>(url: string, run: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ name: 'qianchuan-test', version: '0.0.0' })
  const transport = new StreamableHTTPClientTransport(new URL(url))
  await client.connect(transport as Transport)
  try {
    return await run(client)
  } finally {
    await client.close()
  }
}

function asTool(result: unknown): ToolResult {
  return result as ToolResult
}

function parseToolJson(result: unknown): unknown {
  return JSON.parse(asTool(result).content[0]?.text ?? '')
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
    await withClient(started.server.url, async client => {
      const listed = await client.listTools()
      const names = listed.tools.map(tool => tool.name)
      expect(names).toHaveLength(OFFICIAL_TOOL_COUNT + LOCAL_SHOP_TOOLS.length)
      expect(names).toContain('qianchuan_report_ad_get_v1')
      expect(names).toContain('qianchuan_local_shop_list')
      const read = asTool(await client.callTool({ name: 'qianchuan_report_ad_get_v1', arguments: {} }))
      expect(read.isError).toBeFalsy()
      expect(read.content[0]).toEqual(expect.objectContaining({ type: 'text' }))
      expect(parseToolJson(read)).toEqual(expect.objectContaining({ mock: true }))
      const shops = parseToolJson(await client.callTool({ name: 'qianchuan_local_shop_list', arguments: {} })) as {
        shops: unknown[]
      }
      expect(shops.shops).toHaveLength(3)
    })
  })

  it('serves mock writes', async () => {
    const started = await start()
    dirs.push(started.dir)
    servers.push(started.server)
    await withClient(started.server.url, async client => {
      const updated = asTool(await client.callTool({
        name: 'qianchuan_account_budget_update_v1',
        arguments: { params: { budget_mode: 'BUDGET_MODE_DAY', budget: 5000 } },
      }))
      expect(updated.isError).toBeFalsy()
      expect(parseToolJson(updated)).toEqual(expect.objectContaining({
        mock: true,
        data: expect.objectContaining({ budget: 5000 }),
      }))
    })
  })

  it('blocks create until shops, a product list, and product_id exist', async () => {
    const started = await start()
    dirs.push(started.dir)
    servers.push(started.server)
    await withClient(started.server.url, async client => {
      const beforeList = asTool(await client.callTool({ name: 'qianchuan_ad_create_v1', arguments: {} }))
      expect(beforeList.isError).toBe(true)
      expect(beforeList.content[0]?.text).toContain('可投商品')

      const products = asTool(await client.callTool({ name: 'qianchuan_product_available_get_v1', arguments: {} }))
      expect(products.isError).toBeFalsy()
      expect(parseToolJson(products)).toEqual(expect.objectContaining({
        data: expect.objectContaining({
          list: expect.arrayContaining([expect.objectContaining({ product_id: 31001 })]),
        }),
      }))

      const noSelection = asTool(await client.callTool({ name: 'qianchuan_campaign_create_v1', arguments: {} }))
      expect(noSelection.isError).toBe(true)
      expect(noSelection.content[0]?.text).toContain('product_id')

      const ready = asTool(await client.callTool({
        name: 'qianchuan_ad_create_v1',
        arguments: { advertiser_id: DEMO_ADVERTISER_ID, params: DEMO_LIVE_AD_PARAMS },
      }))
      expect(ready.isError).toBeFalsy()
      const created = parseToolJson(ready) as { mock?: boolean, data?: { ad_id?: number } }
      expect(created.mock).toBe(true)
      expect(created.data?.ad_id).toEqual(expect.any(Number))

      const ads = parseToolJson(await client.callTool({
        name: 'qianchuan_ad_get_v1',
        arguments: { advertiser_id: DEMO_ADVERTISER_ID },
      })) as { data?: { list?: Array<{ ad_id?: number, ad_name?: string }> } }
      expect(ads.data?.list).toEqual(expect.arrayContaining([
        expect.objectContaining({
          ad_id: created.data?.ad_id,
          ad_name: DEMO_LIVE_AD_PARAMS.name,
          product_id: 31001,
        }),
      ]))
    })
  })

  it('blocks create when no shop is bound', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'qianchuan-mcp-'))
    dirs.push(dir)
    const runtime = createRuntime({
      apiKey: 'live-token',
      baseUrl: 'https://api.oceanengine.com',
      dataDir: dir,
    })
    const server = await listenQianchuanHttp(runtime, 0)
    servers.push(server)
    await withClient(server.url, async client => {
      const denied = asTool(await client.callTool({
        name: 'qianchuan_ad_create_v1',
        arguments: { params: { product_id: 31001 } },
      }))
      expect(denied.isError).toBe(true)
      expect(denied.content[0]?.text).toContain('绑定千川店铺')
    })
  })

  it('returns 404 outside /mcp', async () => {
    const started = await start()
    dirs.push(started.dir)
    servers.push(started.server)
    const response = await fetch(new URL('/', started.server.url))
    expect(response.status).toBe(404)
  })
})
