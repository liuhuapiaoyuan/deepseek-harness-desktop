/** Product-owned community plugins composed into every Desktop profile generation. */

/**
 * Pinned MichengAI Codex suite. These stay npm dependencies, not workspace
 * members or git submodules: Desktop already owns composition, and the
 * packages keep their own upstream release cadence.
 */
export const DESKTOP_BUILTIN_PLUGINS = [
  '@michengai/dsh-codex-ui',
  '@michengai/dsh-agency-agents',
  '@michengai/dsh-skills-manager',
  '@michengai/dsh-archive-manager',
  '@michengai/dsh-im-connect',
  '@michengai/dsh-automation',
] as const

export type DesktopBuiltinPlugin = (typeof DESKTOP_BUILTIN_PLUGINS)[number]
