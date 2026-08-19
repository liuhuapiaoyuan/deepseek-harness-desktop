---
name: qunxing
description: >-
  Analyzes a user requirement after /qunxing, routes it to the Qunxing
  e-commerce plugin (dsh-plugin-qunxing) or refuses out-of-scope work, then
  implements it with tests. Use when the user invokes /qunxing and describes
  a change to the Qunxing skin, shop connection, commerce tools, settings,
  brand chrome, tokens, or locales.
disable-model-invocation: true
---

# /qunxing

`/qunxing` 后面的文字就是任务。先分析再改代码。不要先写文档。

群兴是普通 DSH bundle：官方 Web UI 上的品牌皮肤。千川投流 MCP、多店铺、`api-key=test` 在独立包 `dsh-plugin-qianchuan`，并且要求用户另行安装 `@deepseek-ai/dsh-mcp-client`。不要把千川 Host 再长回本包，也不要按课小搭 skill 把皮肤 Host 挂载行删掉。

## 调用方式

| 用户输入 | 做 |
|---|---|
| `/qunxing` + 需求 | 分析 → 路由 → 落地 → `check` |
| 只有 `/qunxing` | 不改代码。三句话说清：皮肤已落地、Host 还空、下一步要哪家店/哪套 API |
| 需求越界或部分越界 | 越界部分拦住并指出正确位置；能做的部分照做 |

## 分析（写代码前必须做）

把需求拆成可落地的原子，每条都标落点：

1. **可见结果**：一句话说用户或模型会看到什么。
2. **拆包**：Web 皮肤 / 电商 Host（工具、Config、适配器）/ Desktop 壳（窗口标题、托盘、安装器、app icon）是否混在一句里。
3. **选面**：
   - 颜色、字标、页脚标记、欢迎文案 → Client
   - 千川 MCP / 多店铺 / api-key → **越界到** `dsh-plugin-qianchuan`（指出路径，除非用户同时点名该包）
   - 查商品/订单/库存（非千川）→ 仍先问平台；不要写进本包 Host
   - 店铺连接设置页（群兴皮肤设置）→ Client `settings.section`
4. **选落点**：优先现有文件；新 UI 先查官方 slot，用最窄的加法座位。禁止换 `root` / `sidebar` / `conversation`。
5. **歧义**：店铺平台、API 基址、鉴权方式未知时必须问一句——这会换适配器文件。两种理解都在本包时，选更窄的并写明假设。

路由表见 [qunxing-spec.md](qunxing-spec.md)。未知 slot 先读：

- `deepseek-harness/packages/client/ui-sidebar/src/client/contract/slots.ts`
- `deepseek-harness/packages/client/ui-settings/src/client/contract/slots.ts`
- 在 submodule 里搜 `SlotMap` / 目标 slot 名

只读 `deepseek-harness/`，禁止改它。不要套用官方动态插件 skill（无 TS / 无 JSX / `cordis_define`）。也不要套用 `/kexiaoda` 的「拒绝 Host」。

分析输出（对用户可短，对自己要齐）：落点文件、用的 slot/seam/tool、越界项、测试面。然后立刻实现，不要停在方案里等确认，除非越界或歧义会改错包/错平台。

例子：`把 logo 换成群兴，再加一个查订单的工具`

- Web：侧栏/hero 的官方鱼标与字标 → 已有 `styles.ts` + `skin.ts` + `locales.ts`（本包，立刻做）
- Host：查订单 → `src/commerce/` + `src/index.ts` 注册 tool。平台未点名则先问；点名了立刻做
- Desktop：窗口标题 → `brands/qunxing/brand.json` 的 `windowTitle`（指出路径，除非用户点名 brand 包否则不改）

## 落地

每次有需求时读：

1. [qunxing-spec.md](qunxing-spec.md)
2. [plugin-guide.md](plugin-guide.md) 里与本次落点相关的章节
3. `dsh-plugin-qunxing/` 里**现有**源码和测试（先跟上已有 `BrandPresenter` / `skin.ts` / overlay；电商代码往 `src/commerce/` 长，不要把皮肤拆掉）

实现规则：

- 只改需求涉及的文件。新文案进 `locales.ts`（zh+en），组件用 `t()`。
- 颜色进 `tokens.ts`，经 `--dsw-alias-*` 或 `--qunxing-*` 消费；TSX 不写 hex。
- 盖官方字标/鱼标：只用已有 seam（`[data-slot]` / `[data-phase]` / `skin.ts` 里的 viewBox）。不要猜 class，不要换 occupant。
- 新 slot：`ctx.slots.inject(name, () => ctx.slots.register(...))`；自己的 `id: 'qunxing'`；`ctx.effect` 管 locale/style。
- 电商：千川能力在 `dsh-plugin-qianchuan`。本包不要 `defineTool`、不要 import `dsh-mcp-client`。
- 凭证进 Host `Config`，不写死、不打日志、不进 locale。
- 组件不碰 `ctx`。测试从 `../src/...` 直 import，不加宽 `./client` 导出。
- 除非用户要文档，否则不改 README。

## 完成定义

- 用户说的可见结果已经在本包里出现（或越界部分已说明）。
- 相关测试已更新。
- `yarn workspace dsh-plugin-qunxing check` 通过。

## 硬约束

- 不修改 `deepseek-harness/`。
- 不 import、不 peer-depend `dsh-plugin-desktop`。
- 不替换 `root`、`sidebar`、`conversation`。
- 不占用已有 id（如 `cordis-panel`）。本包 slot id / tool 前缀用 `qunxing`。
- 不把 Fabric RFC 当运行时 API。
- 不猜店铺平台或未提供的 API。
- headless-safe：不为此启动图形界面。
- 产品文案中文，代码注释英文。
