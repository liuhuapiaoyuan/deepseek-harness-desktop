import { isQianchuanWriteTool } from './mcp.js'

export const QIANCHUAN_PARENT_WRITE_DENIED =
  '父会话不能调用千川写工具。创建计划请 summon_expert `qianchuan-campaign-builder`；改预算或出价请 summon_expert `qianchuan-bid-budget`。'

export interface ParentWriteGuardExecution {
  readonly name: string
  readonly agent?: {
    readonly session?: {
      readonly header?: {
        readonly parentSession?: unknown
      }
    }
  }
}

/**
 * Deny Qianchuan write MCP tools on the parent session.
 * Child expert sessions (header.parentSession set) are left unchanged.
 */
export function parentSessionWriteGuard(execution: ParentWriteGuardExecution): string | undefined {
  if (!isQianchuanWriteTool(execution.name)) return undefined
  if (execution.agent === undefined) return undefined
  if (execution.agent.session?.header?.parentSession !== undefined) return undefined
  return QIANCHUAN_PARENT_WRITE_DENIED
}
