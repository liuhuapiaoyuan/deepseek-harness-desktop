# Desktop brands

One directory is one installable product identity. Build and package read `DSH_DESKTOP_BRAND` (default `default`).

```sh
DSH_DESKTOP_BRAND=example-customer corepack yarn dist:win
DSH_DESKTOP_BRAND=kexiaoda corepack yarn dist:win
DSH_DESKTOP_BRAND=qunxing corepack yarn dist:win
```

## Layout

```text
brands/<id>/
  brand.json
  icons/app-icon.png    # 1024×1024 RGBA16 PNG with an ICC profile
  icons/tray-icon.svg   # square SVG using brand.trayColor as fill
```

`brand.json` fields are defined in `schema.json`. Each customer must use a unique `appId`.

Optional `plugins` lists ordinary DSH bundle package names. Desktop writes those names into that edition's isolated profile the same way `dsh plugin add` would. Each package must publish its own `dsh.bundle.patch` and Web `dsh.client`; do not add customer plugins to `dsh-plugin-desktop/cordis.patch.yml`. Packaged builds still need the package as a `dsh-plugin-desktop` production dependency so Loader can resolve it from the application graph.

Unpackaged `yarn start` / `yarn dev` derive `{productName} Dev`, `{userDataName} Dev`, and `{appId}.dev`. `userDataName` must stay ASCII so AppData paths never contain CJK. Customer and development launches keep Harness sessions under `{userData}/dsh-home` so they never share `~/.dsh` with the official install. Do not add a second brand for development.

Customer editions should set `updatesEnabled` to `false` unless they provide their own update endpoint.

# 桌面品牌

一个目录就是一份可安装的产品身份。构建和打包读取 `DSH_DESKTOP_BRAND`（默认 `default`）。

每个客户必须使用不同的 `appId`。开发态会自动推导 `「{产品名} Dev」` 和 `{userDataName} Dev` 目录。`userDataName` 必须是英文，避免 AppData 路径含中文。客户版和开发态的会话在 `{userData}/dsh-home`，不和官方安装的 `~/.dsh` 混用。不必再为开发单独建品牌。

可选 `plugins` 填写普通 DSH bundle 包名。Desktop 会把这些包写入该版本隔离 profile，效果等同 `dsh plugin add`。每个包必须自带 `dsh.bundle.patch` 和 Web `dsh.client`，不要写进 `dsh-plugin-desktop/cordis.patch.yml`。打包装进安装包时，仍需把该包列为 `dsh-plugin-desktop` 的 production dependency，以便 Loader 从应用依赖图解析。

课小搭客户版：`DSH_DESKTOP_BRAND=kexiaoda`。
群兴电商 Agent 客户版：`DSH_DESKTOP_BRAND=qunxing`。
