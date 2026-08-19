# 课小搭皮肤插件

[English](README.md)

这是一个普通的 DSH 插件，把课小搭品牌应用到官方 DeepSeek Harness Web UI。

它只占用加法 seat。官方 `sidebar` 与 `conversation` occupant 继续拥有几何、收起动画和子 slot。若替换这两个 single seat，它们声明的 `sidebar.workspaces`、`sidebar.settings`、`conversation.hero.workspace` 等内层 seat 会一并消失。

本插件贡献：

- CSS token 覆盖（青绿主色）
- 只读的 `sidebar.footer.action` 产品标记
- 点击穿透的 `shell.overlay` presenter，发布随语言变化的品牌文案
- 通过文档化的 renderer 接缝（`[data-slot="sidebar"]`、`[data-phase="hero"]`）和官方 wordmark / 鲸鱼 SVG viewBox，覆盖左上角 deepseek HARNESS 与欢迎页「探索未至之境」

按普通 profile 插件安装：

```sh
dsh plugin add dsh-plugin-kexiaoda
```

Desktop brand 也可以把它写进 `brand.json` 的 `plugins`，该版本隔离 profile 会在首次启动时自动加入这个 bundle。
