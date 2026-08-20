/** Register official Qianchuan tools plus local shop tools on one MCP server. */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { OFFICIAL_TOOLS } from '../commerce/catalog.js'
import { LOCAL_SHOP_TOOLS } from '../commerce/local-tools.js'
import type { QianchuanRuntime } from '../commerce/runtime.js'
import { gateCreateTool, rememberProductList } from '../experts/execute-gate.js'

const [listShops, upsertShop, removeShop, selectShop] = LOCAL_SHOP_TOOLS

const officialInput = {
  advertiser_id: z.string().optional().describe('Qianchuan advertiser id; defaults to the selected shop.'),
  params: z.record(z.string(), z.unknown()).optional().describe('Endpoint-specific query or JSON body fields.'),
}

export function createQianchuanMcpServer(runtime: QianchuanRuntime): McpServer {
  const server = new McpServer(
    { name: 'dsh-plugin-qianchuan', version: '0.1.0-dev.0' },
    { capabilities: { tools: {} } },
  )

  for (const tool of OFFICIAL_TOOLS) {
    server.registerTool(tool.name, {
      title: tool.name,
      description: tool.description,
      inputSchema: officialInput,
    }, async (args, extra) => {
      const denied = await gateCreateTool(runtime, tool.name, args)
      if (denied !== undefined) return textResult(denied, true)
      const value = await runtime.client.invoke(tool, {
        advertiser_id: args.advertiser_id,
        params: args.params,
      }, extra.signal)
      await rememberProductList(runtime, tool.name, args, value)
      return jsonResult(value)
    })
  }

  server.registerTool(listShops.name, {
    title: listShops.name,
    description: listShops.description,
    inputSchema: {},
  }, async () => jsonResult(await runtime.shops.list()))

  server.registerTool(upsertShop.name, {
    title: upsertShop.name,
    description: upsertShop.description,
    inputSchema: {
      id: z.string().optional().describe('Local shop id; defaults to shop-<advertiserId>.'),
      name: z.string().describe('Display name for the shop.'),
      advertiserId: z.string().describe('Qianchuan advertiser id.'),
    },
  }, async args => {
    const shop = {
      id: args.id !== undefined && args.id.length > 0 ? args.id : `shop-${args.advertiserId}`,
      name: args.name,
      advertiserId: args.advertiserId,
    }
    return jsonResult(await runtime.shops.upsert(shop))
  })

  server.registerTool(removeShop.name, {
    title: removeShop.name,
    description: removeShop.description,
    inputSchema: {
      id: z.string().describe('Local shop id to remove.'),
    },
  }, async args => jsonResult(await runtime.shops.remove(args.id)))

  server.registerTool(selectShop.name, {
    title: selectShop.name,
    description: selectShop.description,
    inputSchema: {
      id: z.string().describe('Local shop id to select.'),
    },
  }, async args => jsonResult(await runtime.shops.select(args.id)))

  return server
}

function jsonResult(value: unknown) {
  return textResult(JSON.stringify(value))
}

function textResult(text: string, isError = false) {
  return {
    content: [{ type: 'text' as const, text }],
    ...(isError ? { isError: true as const } : {}),
  }
}
