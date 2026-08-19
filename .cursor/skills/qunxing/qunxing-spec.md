# 群兴电商 Agent：产品边界与完善清单

给 `/qunxing` 分析需求和落地时用。先路由，再改对应文件。空调用不要按表全量施工。

`dsh-plugin-qunxing` 把群兴品牌接到**官方** DeepSeek Harness Web UI 上。千川投流 MCP 在独立包 `dsh-plugin-qianchuan`（peer 必装 `@deepseek-ai/dsh-mcp-client`）。Desktop 壳、托盘、安装器品牌在 `brands/qunxing/brand.json` 与 `dsh-plugin-desktop`，不在本包。

## 身份

| 项 | 值 |
|---|---|
| 包名 | `dsh-plugin-qunxing` |
| Cordis `name` / slot id / locale NS | `qunxing` |
| 产品名 | 群兴电商Agent / Qunxing Agent |
| 页脚短标记 | 兴 / Q |
| 欢迎/hero 副标 | 电商版 / Commerce |
| 品牌色 | cyan `#00B9F2`，deep `#008EC0`，navy `#0A3A4D` |
| Client 平台 | `web` |
| 已占加法座位 | `sidebar.footer.action`（BrandMark）、`shell.overlay`（BrandPresenter，无自绘 chrome） |
| Host | 空 `apply` 挂载行已在；千川能力不在本包 |

Desktop brand 的 `plugins` 列出本包即可：本包装上 `dsh-plugin-qianchuan` 与 `@deepseek-ai/dsh-mcp-client`，patch 会把它们挂进 composition。这不让本包依赖 Desktop API。

## 现在有什么 / 还缺什么

已落地（皮肤，不要重写）：

- `--dsw-alias-state-business-*` 主色群兴 cyan
- `sidebar.footer.action` 只读 QX 标记，尊重 `wide`
- `shell.overlay` 上的 BrandPresenter：把 locale 字符串发布到 document
- 用文档化 seam 盖 DeepSeek 字标/鱼标
- 中英 locale；`dsh plugin add dsh-plugin-qunxing` 可装

还缺（皮肤范围外，点名后再做）：

- 千川 MCP / 多店铺 / `api-key=test` → `dsh-plugin-qianchuan`，不要在本包 Host 再长一套

没有点名平台或 API 时，不要发明淘宝/京东/自建 ERP。问一句再写代码。

## 需求路由

| 用户大概在说 | 落点 | 不要当成 |
|---|---|---|
| 主色、主题色、按钮青、更饱和 | `src/client/tokens.ts` + `styles.ts` | `brands/qunxing` 的 `trayColor`（除非点名托盘） |
| 页脚、侧栏底部标记、小徽章 | `BrandMark.tsx` + `locales.ts` + `client/index.ts` | 换掉整个 `sidebar` |
| 产品名、电商版、短标记「兴」 | `locales.ts`；若封面官方 chrome，还要 `BrandPresenter` / `skin.ts` | 窗口标题（那是 brand.json `windowTitle`） |
| 侧栏 DeepSeek 字标、鱼 logo、欢迎页标题 | `styles.ts` 的 `[data-slot]`/`[data-phase]` + `skin.ts` viewBox | 替换 `sidebar` / `conversation` occupant |
| 新的一小块 UI（设置旁按钮、toast） | 查官方 slot，加法注册，id `qunxing` | `root` / `sidebar` / `conversation` |
| 接某家店、某套开放平台、自建后台 | **千川** → `dsh-plugin-qianchuan`。其它平台未点名先问 | 在 Client 里发 HTTP / 把 key 写进皮肤；写进本包 Host |
| 千川投流、MCP、多店铺、api-key=test | **`dsh-plugin-qianchuan`** | 本包 `src/commerce/` 或 `defineTool` |
| 查商品、下单、订单、库存、售后 | 非千川且未点名平台则先问；千川报表走 `dsh-plugin-qianchuan` | 斜杠命令（除非用户明确只要人来点的 `/command`） |
| 店铺连接、API Key、环境切换 | 千川 → `dsh-plugin-qianchuan` Host `Config` | 塞进本包皮肤常量 |
| 窗口标题、托盘、安装包名、app icon | **本包不做**。指向 `brands/qunxing/` | 当成本插件需求实现 |
| 只要 `/qunxing` 审计/完善 | 按下方清单只修本包边界内、且已被现有测试覆盖的漂移 | 重写皮肤或补 Desktop 功能 |

一句需求拆成两包时：本包能做的立刻做，Desktop/brand 部分只指出路径，不擅自改 `dsh-plugin-desktop`，除非用户同时点名。

## 电商落点约定

千川投流 / MCP / 多店铺 / `api-key=test` 落在 `dsh-plugin-qianchuan`，不在本包。本包 Host `apply` 保持空挂载行。

## 目标

做：

- 保持现有皮肤加法座位与 seam
- 中英 locale
- `dsh plugin add dsh-plugin-qunxing` 可装；无 Desktop 时 Host 仍能加载

不做：

- import `dsh-plugin-desktop`
- 替换官方会话、侧栏、root
- 改 Electron 窗口标题、托盘、安装器
- 动态 `cordis_define` 插件
- 用猜测的 class / DOM 层级盖 UI
- 把千川 MCP 再写进本包 Host（那是 `dsh-plugin-qianchuan`）

## 源码地图

```
dsh-plugin-qunxing/
  src/index.ts                 Host：name + 空 apply（千川在 dsh-plugin-qianchuan）
  src/client/index.ts          Client：locale、styles、footer mark、overlay presenter
  src/client/BrandMark.tsx     sidebar.footer.action
  src/client/BrandPresenter.tsx  shell.overlay；publishQunxingSkin
  src/client/skin.ts           官方 viewBox + CSS 变量发布/回收
  src/client/styles.ts         data-plugin=dsh-plugin-qunxing
  src/client/tokens.ts         编译期品牌色
  src/client/locales.ts        zh/en
  cordis.patch.yml             insert qunxing 行
  tests/client-index.spec.ts   inject 与 slot 注册
  tests/styles.spec.ts         stylesheet
  tests/skin.spec.ts           文案发布
  tests/host.spec.ts           无 desktop import；电商落地后加 tool/Config 断言
```

## 落地时校对（按改动面勾）

改了哪面就核哪面，不要每次全表重做。

- Manifest：`dsh.bundle` / `dsh.client.platform=web` / patch 包名 / 无 desktop 依赖
- Client `inject` 与 `apply` 一致；现有座位保持 `sidebar.footer.action` + `shell.overlay`，除非需求要增删
- 不注册 `root` / `sidebar` / `conversation`
- locale 包在 `ctx.effect`；stylesheet 有 `data-plugin` 和 disposer
- 组件不碰 `ctx`；TSX 无 hex
- 测试从 `src/` 直 import
- `yarn workspace dsh-plugin-qunxing check`

## 权威查阅（只读 submodule）

| 需要知道 | 读 |
|---|---|
| 新 slot 合同 | `packages/client/ui-sidebar/src/client/contract/slots.ts`、`packages/client/ui-settings/src/client/contract/slots.ts` 或搜 `SlotMap` |
| 工具 | `docs/user/develop/basic/tool.md`、`docs/cookbook/adding-a-tool.md` |
| Config | `docs/user/develop/basic/config.md` |
| 样式 token | `docs/web-styling.md`、`packages/client/ui-theme` |
| Client 包规则 | `packages/client/AGENTS.md` |
| bundle / `dsh plugin add` | `docs/user/develop/basic/publish.md` |
