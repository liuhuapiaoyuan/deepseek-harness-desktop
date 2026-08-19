import { useEffect } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { QUNXING_SKIN_BINDINGS, publishQunxingSkin, type QunxingSkinTokens } from './skin.js'

export type BrandPresenterProps = PropsRuntime<'shell.overlay'>
  & PropsLocale<'qunxing'>

function readSkinTokens(t: BrandPresenterProps['t']): QunxingSkinTokens {
  return Object.fromEntries(
    QUNXING_SKIN_BINDINGS.map(([, key]) => [key, t(key)]),
  ) as QunxingSkinTokens
}

/**
 * Keep locale-reactive brand strings on the document. The overlay seat is
 * additive and click-through; this entry paints no chrome of its own.
 */
export function BrandPresenter({ t }: BrandPresenterProps) {
  const tokens = readSkinTokens(t)
  const signature = QUNXING_SKIN_BINDINGS.map(([, key]) => tokens[key]).join('\0')
  useEffect(() => publishQunxingSkin(readSkinTokens(t)), [signature, t])
  return null
}
