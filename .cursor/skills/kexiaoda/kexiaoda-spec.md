# 课小搭皮肤：产品边界与完善清单

给 `/kexiaoda` 分析需求和落地时用。先路由，再改对应文件。空调用不要按表全量施工。

`dsh-plugin-kexiaoda` 把课小搭品牌接到**官方** DeepSeek Harness Web UI 上。Desktop 壳、托盘、安装器品牌在 `brands/kexiaoda/brand.json` 与 `dsh-plugin-desktop`，不在本包。

## 身份

| 项 | 值 |
|---|---|
| 包名 | `dsh-plugin-kexiaoda` |
| Cordis `name` / slot id / locale NS | `kexiaoda` |
| 产品名 | 课小搭 / KeXiaoDa |
| 页脚短标记 | 搭 / K |
| 欢迎/hero 副标 | 教育版 / Education |
| 品牌色 | teal `#00BFA5`，blue `#288DFF`，orange `#FF9D3D` |
| Client 平台 | `web` |
| 已占加法座位 | `sidebar.footer.action`（BrandMark）、`shell.overlay`（BrandPresenter，无自绘 chrome） |

Desktop brand 的 `plugins` 可以列出本包。这不让本包依赖 Desktop API。

## 需求路由

| 用户大概在说 | 落点 | 不要当成 |
|---|---|---|
| 主色、主题色、按钮绿、更饱和 | `src/client/tokens.ts` + `styles.ts` | `brands/kexiaoda` 的 `trayColor`（除非点名托盘） |
| 页脚、侧栏底部标记、小徽章 | `BrandMark.tsx` + `locales.ts` + `client/index.ts` | 换掉整个 `sidebar` |
| 产品名、教育版、短标记「搭」 | `locales.ts`；若封面官方 chrome，还要 `BrandPresenter` / `skin.ts` | 窗口标题（那是 brand.json `windowTitle`） |
| 侧栏 DeepSeek 字标、鱼 logo、欢迎页标题 | `styles.ts` 的 `[data-slot]`/`[data-phase]` + `skin.ts` viewBox | 替换 `sidebar` / `conversation` occupant |
| 新的一小块 UI（设置旁按钮、toast） | 查官方 slot，加法注册，id `kexiaoda` | `root` / `sidebar` / `conversation` |
| 窗口标题、托盘、安装包名、app icon | **本包不做**。指向 `brands/kexiaoda/` | 当成本皮肤需求实现 |
| 工具、斜杠命令、Host service、RPC | **拒绝** | 扩 Host `apply` |
| 设置页 | 默认拒绝；用户明确要可调项才用 `settings.section`，仍不换官方 occupant | 塞进 `settings.general.item` 当整页 |
| 只要 `/kexiaoda` 审计/完善 | 按下方清单只修皮肤边界内、且已被现有测试覆盖的漂移 | 重写插件或补 Desktop 功能 |

一句需求拆成两包时：本包能做的立刻做，Desktop/brand 部分只指出路径，不擅自改 `dsh-plugin-desktop`，除非用户同时点名。

## 目标

做：

- 覆盖 `--dsw-alias-state-business-*`（主色课小搭 teal）
- `sidebar.footer.action` 只读品牌标记，尊重 `wide`
- `shell.overlay` 上的 BrandPresenter：把 locale 字符串发布到 document，供 stylesheet 替换官方 chrome
- 用文档化 seam 盖 DeepSeek 字标/鱼标：`[data-slot="sidebar"]`、`[data-phase="hero"]`、`skin.ts` 的官方 viewBox
- 中英 locale
- `dsh plugin add dsh-plugin-kexiaoda` 可装；Host 空行存在

不做：

- import `dsh-plugin-desktop`
- 替换官方会话、侧栏、root
- 注册工具、命令、Host service、RPC
- 改 Electron 窗口标题、托盘、安装器
- 动态 `cordis_define` 插件
- 用猜测的 class / DOM 层级盖 UI（只用 `data-slot` / `data-phase` / 已记录的 viewBox）

## 源码地图

```
dsh-plugin-kexiaoda/
  src/index.ts                 Host：name + 空 apply
  src/client/index.ts          Client：locale、styles、footer mark、overlay presenter
  src/client/BrandMark.tsx     sidebar.footer.action
  src/client/BrandPresenter.tsx  shell.overlay；publishKexiaodaSkin
  src/client/skin.ts           官方 viewBox + CSS 变量发布/回收
  src/client/styles.ts         data-plugin=dsh-plugin-kexiaoda
  src/client/tokens.ts         编译期品牌色
  src/client/locales.ts        zh/en
  cordis.patch.yml             insert kexiaoda 行
  tests/client-index.spec.ts   inject 与 slot 注册
  tests/styles.spec.ts         stylesheet
  tests/skin.spec.ts           文案发布
  tests/host.spec.ts           无 desktop import
```

## 落地时校对（按改动面勾）

改了哪面就核哪面，不要每次全表重做。

- Manifest：`dsh.bundle` / `dsh.client.platform=web` / patch 包名 / 无 desktop 依赖
- Client `inject` 与 `apply` 一致；现有座位保持 `sidebar.footer.action` + `shell.overlay`，除非需求要增删
- 不注册 `root` / `sidebar` / `conversation`
- locale 包在 `ctx.effect`；stylesheet 有 `data-plugin` 和 disposer
- 组件不碰 `ctx`；TSX 无 hex
- 测试从 `src/` 直 import
- `yarn workspace dsh-plugin-kexiaoda check`

## 权威查阅（只读 submodule）

| 需要知道 | 读 |
|---|---|
| 新 slot 合同 | `packages/client/ui-sidebar/src/client/contract/slots.ts` 或搜 `SlotMap` |
| 样式 token | `docs/web-styling.md`、`packages/client/ui-theme` |
| Client 包规则 | `packages/client/AGENTS.md` |
| bundle / `dsh plugin add` | `docs/user/develop/basic/publish.md` |
