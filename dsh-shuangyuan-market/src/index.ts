import type { Context } from '@deepseek-ai/cordis'
import type { CredentialProvider } from '@deepseek-ai/dsh-credentials'
import type {} from '@deepseek-ai/dsh-host-webserver'
import type {} from '@deepseek-ai/dsh-settings'
import z from '@deepseek-ai/schemastery'
import {
  registerMarketRoutes,
  registerMarketSettings,
  type MarketDesktopPlugins,
} from './host/routes.js'
import { registerAccountRoutes } from './host/account-routes.js'
import { MarketAccountService } from './host/account-service.js'
import { resolveCloudBaseUrl } from './host/cloud-http.js'
import { createRestrictedHttpClient } from './network/restricted-http.js'
import {
  createNpmRegistryVerifier,
  MarketInstallService,
  type MarketDesktopPnpm,
  type MarketDesktopProfile,
} from './install/service.js'

export const name = 'shuangyuan-market'
export const inject = ['webServer', 'settings']

export interface Config {
  /** Public origin of the Shuangyuan admin app that issues desktop sessions. */
  cloudBaseUrl: string
}

export const Config: z<Config> = z.object({
  cloudBaseUrl: z.string().default(''),
})

interface DesktopProfilesCapability {
  readonly current: MarketDesktopProfile
}

interface DesktopActionsCapability {
  openTerminal(): void
  requestRestart(): Promise<void>
}

const npmRegistryHttp = createRestrictedHttpClient({
  // This is a compiled-in official registry hostname, never provider input.
  syntheticProxyHostnames: ['registry.npmjs.org'],
})

export function apply(ctx: Context, config: Config = { cloudBaseUrl: '' }): void {
  const scope = registerMarketSettings(ctx)
  const account = new MarketAccountService({
    cloudBaseUrl: resolveCloudBaseUrl(config.cloudBaseUrl),
    scope,
    settings: ctx.settings,
  })
  let installService: MarketInstallService | undefined
  let desktopActions: DesktopActionsCapability | undefined
  let desktopPlugins: MarketDesktopPlugins | undefined
  const installProvider = { get: () => installService }
  const desktopActionsProvider = { get: () => desktopActions }
  const desktopPluginsProvider = { get: () => desktopPlugins }
  ctx.effect(
    () => registerMarketRoutes(ctx, scope, installProvider, desktopActionsProvider, desktopPluginsProvider),
    'shuangyuan-market: routes',
  )
  ctx.effect(
    () => registerAccountRoutes(ctx, account),
    'shuangyuan-market: account routes',
  )
  ctx.inject(['credentials'], (credCtx) => {
    const credentials = credCtx.get('credentials') as CredentialProvider
    credCtx.effect(() => {
      account.bindCredentials(credentials)
      void account.restoreOnBoot()
      return () => {
        account.bindCredentials(undefined)
      }
    }, 'shuangyuan-market: credentials')
  })
  ctx.inject(['desktopActions'], (desktopCtx) => {
    const actions = desktopCtx.get('desktopActions') as DesktopActionsCapability
    desktopCtx.effect(() => {
      desktopActions = actions
      return () => {
        if (desktopActions === actions) desktopActions = undefined
      }
    }, 'shuangyuan-market: optional desktop actions')
  })
  ctx.inject(['desktopPlugins'], (desktopCtx) => {
    const plugins = desktopCtx.get('desktopPlugins') as MarketDesktopPlugins
    desktopCtx.effect(() => {
      desktopPlugins = plugins
      return () => {
        if (desktopPlugins === plugins) desktopPlugins = undefined
      }
    }, 'shuangyuan-market: optional desktop plugin management')
  })
  // Browsing remains portable. Desktop-only package operations appear whenever
  // the narrow profile and package-manager capabilities are live.
  ctx.inject(['desktopProfiles', 'desktopPnpm'], (desktopCtx) => {
    const profiles = desktopCtx.get('desktopProfiles') as DesktopProfilesCapability
    const pnpm = desktopCtx.get('desktopPnpm') as MarketDesktopPnpm
    desktopCtx.effect(() => {
      const service = new MarketInstallService(
        scope,
        () => profiles.current,
        pnpm,
        createNpmRegistryVerifier(npmRegistryHttp),
        {
          disabledPackageNames: () => {
            const plugins = desktopPlugins
            if (plugins === undefined) {
              throw new Error('desktop plugin policy unavailable')
            }
            return plugins.disabledPackageNames()
          },
        },
      )
      installService = service
      return () => {
        if (installService === service) installService = undefined
        service.dispose()
      }
    }, 'shuangyuan-market: desktop package operations')
  })
}

export { marketRoutes } from './host/routes.js'
export { BUILT_IN_PROVIDERS, DefaultCatalogService } from './catalog/service.js'
export { dsh1024StoreAdapter } from './adapters/dsh-1024store.js'
export { dshfindAdapter } from './adapters/dshfind.js'
export type * from './api-types.js'
export * from './contracts/index.js'
