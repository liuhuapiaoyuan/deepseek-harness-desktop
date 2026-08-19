import { describe, expect, it } from 'vitest'
import { AboutSection, type AboutSectionProps } from '../src/client/AboutSection.js'
import { zh } from '../src/client/locales.js'

const t: AboutSectionProps['t'] = key => key in zh ? zh[key as keyof typeof zh] : key

describe('qunxing agent about section', () => {
  it('renders the Qunxing Agent product intro and capability list', () => {
    const tree = AboutSection({ t } as AboutSectionProps)
    expect(tree.props.className).toBe('qunxingAbout')
    expect(tree.props['aria-label']).toBe(zh.agentAboutNav)
    const [title, intro, heading, list] = tree.props.children
    expect(title.props.children).toBe(zh.agentAboutTitle)
    expect(intro.props.children).toBe(zh.agentAboutIntro)
    expect(heading.props.children).toBe(zh.agentAboutFeatures)
    expect(list.props.children.map((item: { props: { children: string } }) => item.props.children)).toEqual([
      zh.agentAboutFeatureBrand,
      zh.agentAboutFeatureShortcuts,
      zh.agentAboutFeatureShops,
      zh.agentAboutFeatureCompanion,
    ])
  })
})
