/** Qunxing Host face. The Loader mounts this row so the Client skin can load. */

import type { Context } from '@deepseek-ai/cordis'
import { QIANCHUAN_PARENT_ROUTE_PROMPT } from 'dsh-plugin-qianchuan/experts'

export const name = 'qunxing'

interface SystemPromptSectionContext {
  readonly agent?: {
    readonly session?: {
      readonly header?: {
        readonly parentSession?: unknown
      }
    }
  }
}

interface SystemPromptHost {
  readonly systemPrompt: {
    section: (spec: {
      name: string
      order: number
      text: (context: SystemPromptSectionContext) => string
    }) => void
  }
}

/**
 * Keep the Host row present and inject Qianchuan expert routing into the parent session.
 * Child expert sessions omit the section so they cannot re-delegate.
 */
export function apply(ctx: Context): void {
  ctx.inject(['systemPrompt'], injected => {
    (injected as Context & SystemPromptHost).systemPrompt.section({
      name: 'qunxing:qianchuan-route',
      order: 118,
      text: context => {
        if (context.agent?.session?.header?.parentSession !== undefined) return ''
        return QIANCHUAN_PARENT_ROUTE_PROMPT
      },
    })
  })
}
