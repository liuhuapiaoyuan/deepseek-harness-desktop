---
name: kexiaoda
description: >-
  Analyzes a user requirement after /kexiaoda, routes it to the KeXiaoDa Web
  skin (dsh-plugin-kexiaoda) or refuses out-of-scope work, then implements
  it with tests. Use when the user invokes /kexiaoda and describes a change
  to the KeXiaoDa skin, brand chrome, slots, tokens, or locales.
disable-model-invocation: true
---

# /kexiaoda

`/kexiaoda` 后面的文字就是任务。先分析再改代码。不要先写文档。

课小搭皮肤是普通 DSH bundle：在**官方** Web UI 上做加法（token、页脚标记、overlay 发布文案、用文档化 seam 盖 DeepSeek 字标）。不是 Desktop 壳，也不是 `cordis_define` 动态插件。

## 调用方式

| 用户输入 | 做 |
|---|---|
| `/kexiaoda` + 需求 | 分析 → 路由 → 落地 → `check` |
| 只有 `/kexiaoda` | 不改代码。三句话说明当前皮肤做什么，问下一步 |
| 需求越界或部分越界 | 越界部分拦住并指出正确位置；能做的部分照做 |

## 分析（写代码前必须做）

把需求拆成可落地的原子，每条都标落点：

1. **可见结果**：一句话说用户会看到什么。
2. **拆包**：Web 皮肤 / Desktop 壳（窗口标题、托盘、安装器、app icon）/ Host 能力（工具、命令、RPC）是否混在一句里。
3. **选面**：几乎都是 Client。Host 只在装载行需要时才动 `src/index.ts`（保持空 `apply`）。
4. **选落点**：优先现有文件；新 UI 先查官方 slot，用最窄的加法座位。禁止换 `root` / `sidebar` / `conversation`。
5. **歧义**：只有落点会因此换包或换文件时才问一句。两种理解都在本包时，选更窄的并写明假设。

路由表见 [kexiaoda-spec.md](kexiaoda-spec.md)。未知 slot 先读：

- `deepseek-harness/packages/client/ui-sidebar/src/client/contract/slots.ts`
- 在 submodule 里搜 `SlotMap` / 目标 slot 名

只读 `deepseek-harness/`，禁止改它。不要套用官方动态插件 skill（无 TS / 无 JSX / `cordis_define`）。

分析输出（对用户可短，对自己要齐）：落点文件、用的 slot/seam、越界项、测试面。然后立刻实现，不要停在方案里等确认，除非越界或歧义会改错包。

例子：`把 logo 换成课小搭，窗口标题也改成课小搭`

- Web：侧栏/hero 的官方鱼标与字标 → `styles.ts` + `skin.ts` + `locales.ts`（本包，立刻做）
- Desktop：窗口标题 → `brands/kexiaoda/brand.json` 的 `windowTitle`（指出路径，除非用户点名 brand 包否则不改）

## 落地

每次有需求时读：

1. [kexiaoda-spec.md](kexiaoda-spec.md)
2. [plugin-guide.md](plugin-guide.md) 里与本次落点相关的章节
3. `dsh-plugin-kexiaoda/` 里**现有**源码和测试（先跟上已有 `BrandPresenter` / `skin.ts` / overlay，不要按旧最小形状删掉）

实现规则：

- 只改需求涉及的文件。新文案进 `locales.ts`（zh+en），组件用 `t()`。
- 颜色进 `tokens.ts`，经 `--dsw-alias-*` 或 `--kexiaoda-*` 消费；TSX 不写 hex。
- 盖官方字标/鱼标：只用已有 seam（`[data-slot]` / `[data-phase]` / `skin.ts` 里的 viewBox）。不要猜 class，不要换 occupant。
- 新 slot：`ctx.slots.inject(name, () => ctx.slots.register(...))`；自己的 `id: 'kexiaoda'`；`ctx.effect` 管 locale/style。
- 组件不碰 `ctx`。测试从 `../src/...` 直 import，不加宽 `./client` 导出。
- 除非用户要文档，否则不改 README。

## 完成定义

- 用户说的可见结果已经在本包里出现（或越界部分已说明）。
- 相关测试已更新。
- `yarn workspace dsh-plugin-kexiaoda check` 通过。

## 硬约束

- 不修改 `deepseek-harness/`。
- 不 import、不 peer-depend `dsh-plugin-desktop`。
- 不替换 `root`、`sidebar`、`conversation`。
- 不占用已有 id（如 `cordis-panel`）。本包 slot id 用 `kexiaoda`。
- 不把 Fabric RFC 当运行时 API。
- headless-safe：不为此启动图形界面。
- 产品文案中文，代码注释英文。
