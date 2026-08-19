import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const artifact = new URL('../lib/client.js', import.meta.url)
const registrations = []
const window = {
  __ModuleLoader__: {
    load(registration) {
      registrations.push(registration)
    },
  },
}

runInNewContext(readFileSync(artifact, 'utf8'), { window }, {
  filename: artifact.pathname,
})

if (registrations.length !== 1) {
  throw new Error(`qunxing client registered ${String(registrations.length)} Loader modules`)
}
const [registration] = registrations
if (registration?.id !== 'dsh-plugin-qunxing' || typeof registration.factory !== 'function') {
  throw new Error('qunxing client did not register the expected Loader module')
}

process.stdout.write('verify-qunxing-client-loader: dsh-plugin-qunxing registered one client module\n')
