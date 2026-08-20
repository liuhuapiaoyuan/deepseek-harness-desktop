import type { QianchuanExpert } from './types.js'

/** Agency persona file: frontmatter name is the English display name. */
export function renderExpertMarkdown(expert: QianchuanExpert): string {
  return [
    '---',
    `name: ${expert.nameEn}`,
    `description: ${expert.description}`,
    `descriptionEn: ${expert.descriptionEn}`,
    `emoji: ${expert.emoji}`,
    `toolsAllow: ${expert.toolsAllow.join(', ')}`,
    '---',
    '',
    expert.persona.trim(),
    '',
  ].join('\n')
}
