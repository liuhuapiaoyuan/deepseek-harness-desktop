#!/usr/bin/env node
/** Stdio MCP entry for Cursor and hand-written dsh-mcp-client stdio configs. */

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { DEFAULT_BASE_URL, createRuntime } from '../commerce/runtime.js'
import { MOCK_API_KEY } from '../commerce/types.js'
import { createQianchuanMcpServer } from './server.js'

const runtime = createRuntime({
  apiKey: process.env.QIANCHUAN_API_KEY ?? MOCK_API_KEY,
  baseUrl: process.env.QIANCHUAN_BASE_URL ?? DEFAULT_BASE_URL,
  dataDir: process.env.QIANCHUAN_DATA_DIR ?? '',
})
const server = createQianchuanMcpServer(runtime)
const transport = new StdioServerTransport()
await server.connect(transport)
