import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { HeroShortcutIcon } from './HeroShortcutIcon.js'
import { QUNXING_SHORTCUTS } from './shortcuts.js'

export type HeroShortcutsProps = PropsRuntime<'conversation.input.dock'>
  & PropsLocale<'qunxing'>

/**
 * Blank-session prompt chips above the composer card.
 * Hidden after the first turn so they stay a startup-page control.
 */
export function HeroShortcuts({ session, inputActions, t }: HeroShortcutsProps) {
  if (session.composerPhase !== 'blank' || session.removed) return null

  return (
    <div className="qunxingShortcuts" role="group" aria-label={t('shortcuts')}>
      {QUNXING_SHORTCUTS.map(item => (
        <button
          key={item.id}
          type="button"
          className="qunxingShortcut"
          data-tone={item.id}
          aria-label={`${t(item.label)}，${t(item.hint)}`}
          onClick={() => { inputActions.setDraft(t(item.prompt)) }}
        >
          <span className="qunxingShortcutIcon">
            <HeroShortcutIcon tone={item.id} />
          </span>
          <span className="qunxingShortcutCopy">
            <span className="qunxingShortcutTitle">{t(item.label)}</span>
            <span className="qunxingShortcutHint">{t(item.hint)}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
