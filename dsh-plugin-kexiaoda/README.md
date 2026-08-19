# KeXiaoDa skin plugin

[中文说明](README.zh.md)

A normal DSH plugin that applies the KeXiaoDa brand to the official DeepSeek Harness Web UI.

It stays on additive seats. Official `sidebar` and `conversation` occupants keep their geometry, collapse animation, and child slots. Replacing those single seats would collapse `sidebar.workspaces`, `sidebar.settings`, `conversation.hero.workspace`, and the rest of the shipped inner seats.

What this plugin contributes:

- CSS token overrides (teal primary)
- A read-only `sidebar.footer.action` product mark
- A click-through `shell.overlay` presenter that publishes localized brand strings
- Styles that cover official DeepSeek chrome through documented renderer seams (`[data-slot="sidebar"]`, `[data-phase="hero"]`) and the shipped wordmark/fish SVG viewBoxes

Install it like any other profile plugin:

```sh
dsh plugin add dsh-plugin-kexiaoda
```

A Desktop brand may also list it in `brand.json` `plugins` so that edition's isolated profile receives the bundle on first launch.
