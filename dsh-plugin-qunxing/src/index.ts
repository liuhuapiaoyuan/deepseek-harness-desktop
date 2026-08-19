/** Qunxing Host face. The Loader mounts this row so the Client skin can load. */

import type { Context } from '@deepseek-ai/cordis'

export const name = 'qunxing'

/** Keep the Host row present without replacing any Host service. */
export function apply(_ctx: Context): void {}
