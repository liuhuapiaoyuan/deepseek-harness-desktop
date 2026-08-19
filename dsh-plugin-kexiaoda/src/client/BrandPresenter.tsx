import { useEffect } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { publishKexiaodaSkin } from './skin.js'

export type BrandPresenterProps = PropsRuntime<'shell.overlay'>
  & PropsLocale<'kexiaoda'>

/**
 * Keep locale-reactive brand strings on the document. The overlay seat is
 * additive and click-through; this entry paints no chrome of its own.
 */
export function BrandPresenter({ t }: BrandPresenterProps) {
  const wordmark = t('productName')
  const headline = t('headline')
  const badge = t('badge')
  const mark = t('mark')
  useEffect(
    () => publishKexiaodaSkin({ wordmark, headline, badge, mark }),
    [wordmark, headline, badge, mark],
  )
  return null
}
