import { useEffect } from 'react'
import type { ReactNode } from 'react'
import type { PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'

export type DeepSeekOnboardingSuppressorProps = PropsRuntime<'settings.onboarding'>

/** Occupy the official DeepSeek API-key onboarding cell and complete it immediately. */
export function DeepSeekOnboardingSuppressor({ complete }: DeepSeekOnboardingSuppressorProps): ReactNode {
  useEffect(() => { complete() }, [complete])
  return null
}
