import { describe, expect, it } from 'vitest'
import { BrandMark, type BrandMarkProps } from '../src/client/BrandMark.js'
import { zh } from '../src/client/locales.js'

const t: BrandMarkProps['t'] = key => key in zh ? zh[key as keyof typeof zh] : key

describe('kexiaoda footer brand mark', () => {
  it('paints the product logo instead of stacked wordmark text', () => {
    const wide = BrandMark({ wide: true, t } as BrandMarkProps)
    const rail = BrandMark({ wide: false, t } as BrandMarkProps)

    expect(wide.props['aria-label']).toBe(zh.productName)
    expect(rail.props['aria-label']).toBe(zh.productName)
    expect(wide.props['data-wide']).toBe('true')
    expect(rail.props['data-wide']).toBe('false')
    expect(wide.props.children.type.name).toBe('BrandLogo')
    expect(rail.props.children.type.name).toBe('BrandLogo')
    expect(typeof wide.props.children).not.toBe('string')
  })
})
