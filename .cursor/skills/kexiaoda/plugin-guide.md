# DeepSeek Harness 打包插件指南

给 `/kexiaoda` 实现需求时用的背景合同，不是每次调用要写的文档。

给 **npm bundle** 插件用：Host + 可选 Web Client，通过 `dsh plugin add` 装进 profile。课小搭是这条路径的皮肤实例。

动态会话插件（`cordis_define`、纯 JS、无 JSX）不走这里。

## 1. 先分清三件事

| 概念 | 回答的问题 | 声明 |
|---|---|---|
| **Plugin 模块** | 加载时贡献什么 | `export function apply(ctx)`，可选 `name` / `inject` / `Config` |
| **Bundle** | 这个 npm 包往 composition 里打哪一层 | `package.json` → `dsh.bundle.patch` |
| **Profile** | 用户这次启动组合哪些 bundle | `$DSH_HOME/profiles/<name>` 的 `dsh.profile.bundles` |

Bundle 是你发布的东西。Profile 是用户启动的东西。两者都用 `package.json`，但 `dsh` 字段不同。没有 `dsh.bundle` 的包只会当普通依赖装上，Loader 不会多一层。

Desktop 只是又一个 Host 插件。普通 DSH 插件应只依赖官方 contract，才能同时跑在 CLI、`dsh web` 和 Desktop。

## 2. 最小插件

```ts
import type { Context } from '@deepseek-ai/cordis'

export const name = 'hello'

export function apply(ctx: Context) {
  ctx.logger.info('hello')
}
```

Cordis 在依赖就绪后调用 `apply`。通过 `ctx` 注册的监听、工具、timer 会在卸载时清掉。外部资源用 `ctx.effect(() => disposer)`。

三种形态：函数（默认）、对象 `{ name, apply }`、`Service` 子类（只有要对外提供 service 时才用）。

硬依赖才写 `inject`：声明后 fiber 会等到 service 出现。可选项用 `ctx.get('name')`，没有就返回。不要为了少写一次 `undefined` 检查就滥用 `inject`。也不要在未声明时写 `ctx.slots` 这类 mixin。

## 3. 打包成可安装 bundle

```
dsh-plugin-example/
  package.json
  cordis.patch.yml
  src/index.ts          # Host face
  src/client/index.ts   # 可选 Client face
  lib/                  # 构建产物
```

`package.json` 关键字段：

```json
{
  "name": "dsh-plugin-example",
  "type": "module",
  "main": "lib/index.js",
  "exports": {
    ".": { "types": "./lib/index.d.ts", "default": "./lib/index.js" },
    "./client": {
      "types": "./lib/types/client/index.d.ts",
      "default": "./lib/client.js"
    }
  },
  "dsh": {
    "bundle": { "patch": "./cordis.patch.yml" },
    "client": {
      "platform": "web",
      "inject": ["@deepseek-ai/dsh-client-runtime", "@deepseek-ai/dsh-client-locale"]
    }
  }
}
```

- `dsh.client.platform` 恒为 `'web'`。
- `dsh.client.inject` 是**包名依赖边**，给预检和 HMR 看，**不决定** `apply` 顺序。真正的激活顺序是 Cordis fiber 等 **service**。
- `immediately: true` 只给 stage-one prefetch 的基础设施包。业务 UI 默认懒加载。

`cordis.patch.yml` 用包名而不是相对路径，这样装进 profile 后 Node 能解析：

```yaml
- insert:
    - id: example
      name: dsh-plugin-example
```

安装：

```sh
dsh plugin add dsh-plugin-example
dsh plugin add ./dsh-plugin-example
```

`dsh plugin` 在目标 profile 里跑 pnpm，并在包声明了 `dsh.bundle` 时把它追加到 `dsh.profile.bundles`。用户自己的 `cordis.patch.yml` 在所有 bundle 层之后应用。

## 4. Host 与 Client

同一包可以有两张脸：

- **Host**：Node 进程。工具、命令、路由、Host service、空挂载行。`apply(ctx: Context)`。
- **Client**：浏览器。Slot、locale、theme token、皮肤 CSS。`apply(ctx: ClientContext)`。构建成 `lib/client.js`，由 `window.__ModuleLoader__.load({ id, factory })` 注册。

需要浏览器 UI 时：

1. Host 行必须存在（哪怕 `apply` 为空），Loader 才扫得到 `dsh.client`。
2. `exports['./client']` 指向构建后的 Client bundle。
3. Client 只通过 `ctx.slots` / `ctx.locale` / 已 inject 的 service 协作。禁止插件 ↔ 插件的值 import（`import type` 可以）。
4. 组件拿不到 `ctx`。数据走 slot props（owner / locale / store / inject face）。

皮肤、页脚标记、设置卡片属于 Client。文件、进程、网络、agent 属于 Host。Client 不能直接读 Electron 或 Desktop Host service。

落地一条 UI 需求时按这个顺序：分析可见结果 → 查 slot 合同（submodule，只读）→ `inject` + `register` → locale/style 放进 `ctx.effect` → 改同目录测试 → `yarn workspace dsh-plugin-kexiaoda check`。

## 5. Client UI：只往官方 slot 上组合

先选定**最窄**的已有 slot，再 `inject` 等待声明，再 `register`：

```ts
ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
  name: 'sidebar.footer.action',
  id: 'my-entry',
  order: 100,
  label: () => ctx.locale.bind(NS)('title'),
  locale: NS,
}, MyComponent))
```

规则：

- `list` slot（如 `sidebar.footer.action`）用**自己的** `id` 做加法。复用已有 id 会换掉那一格。
- 不要默认去占 `root` / `sidebar` / `conversation` / `details`。换掉整块 occupant 会拆掉它声明的子 slot。
- `settings.section` 才是完整设置页；`settings.general.item` 只适合一条紧凑的通用项。
- 会话数据优先用 slot 已提供的 props，不要再走一层 Host RPC。

`sidebar.footer.action` 合同（以 submodule 源码为准）：

- kind: `list`，scope: `root`
- 必填 `id`；可选 `order`、`label`
- owner props：`{ wide: boolean }`
- 当前官方占用者包含 `cordis-panel`；第三方必须用别的 id

## 6. 文案、样式、生命周期

**Locale**

```ts
ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'plugin: dictionaries')
```

在 `@deepseek-ai/dsh-client-ui-slots` 的 `LocaleNamespaceMap` 上合并命名空间。产品文案中文；`en` 覆盖同一组 key。

**样式**

官方 Web 的 token 在 `--dsw-*`。功能包消费 `--dsw-alias-*`，不要在组件里写死调色盘。

皮肤插件可以覆盖语义 alias，并给自己的节点加 class。stylesheet 必须：

- 在 `apply` 里安装，在 disposer 里删除
- 使用 `style[data-plugin="<package-name>"]`，以便 Client Loader / HMR 按插件回收
- 不要按猜测的 class 或未文档化的 DOM 层级写选择器
- 课小搭现有皮肤可以盖官方字标：只用 `[data-slot]` / `[data-phase]` 和 `skin.ts` 里记录的 SVG viewBox，仍然不得替换 `sidebar` / `conversation` occupant

```ts
ctx.effect(() => installStyles(), 'plugin: styles')
```

**生命周期**

- 副作用放进 `apply`，不要放模块顶层
- `ctx.on` 听事件；waterfall 必须调用并返回 `next()`，除非有意截断
- 保留 service / slot / locale / style 返回的 disposer
- 不要 `JSON.stringify` 整份 Session、Conversation Snapshot 或 service 对象

## 7. 配置

两套部署可能不同的值，应成为 `Config` 字段。导出同名 Schemastery schema，不要导出普通对象：

```ts
export interface Config { /* ... */ }
export const Config: Schema<Config> = Schema.object({ /* defaults on fields */ })
export function apply(ctx: Context, config: Config) {}
```

没有可调项就不要加 `Config`。皮肤的编译期品牌色可以留在源码常量里，与 Desktop `brands/*/brand.json` 是不同层。

## 8. 测试与发布

打包插件至少覆盖：

- Host 能加载；无 Desktop 时仍能加载（或按设计 pending）
- `dsh.bundle` / `dsh.client` / patch 行与包名一致
- Client `inject` 列表与 `apply` 实际使用的 service 一致
- 注册的 slot 名字、id、order；并且**没有**注册 `root` / `sidebar` / `conversation`
- stylesheet 能挂上也能卸掉；`data-plugin` 等于包名
- `lib/client.js` 向 `window.__ModuleLoader__` 注册**恰好一个** factory，id 等于包名

源码里相对 import 用显式 `.ts` / `.js` specifier，与仓库其余 DSH 插件一致。

## 9. 不要做的事

- 假设或覆盖其他插件的内部实现
- 从 `process.argv`、`ctx.baseUrl`、`$DSH_HOME` 猜测 Desktop profile
- 依赖 `desktopRuntime`、Electron `BrowserWindow`、preload IPC
- 把 Community Fabric manifest/capability Draft 当已发布 API
- 为了测试方便加宽 `./client` 的公开值导出（测试直 import `src/`）

## 10. 权威文档（只读）

| 主题 | 路径 |
|---|---|
| 第一个插件 | `deepseek-harness/docs/user/develop/basic/index.md` |
| Config | `deepseek-harness/docs/user/develop/basic/config.md` |
| Bundle / profile / `dsh plugin add` | `deepseek-harness/docs/user/develop/basic/publish.md` |
| Cordis 教程 | `deepseek-harness/docs/cordis-tutorial/` |
| 扩展形态 | `deepseek-harness/docs/cookbook/extension-cookbook.md` |
| Web 样式 | `deepseek-harness/docs/web-styling.md` |
| Client 包合同 | `deepseek-harness/packages/client/AGENTS.md` |
| Desktop 额外 Host service | 仓库根 `docs/plugin-development.md`（课小搭不使用） |
| 组合原则 | 仓库根 `docs/plugin-ecosystem.md` |
