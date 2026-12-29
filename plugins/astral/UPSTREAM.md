# Upstream

Source: https://github.com/astral-sh/agent-plugins

Version: 0.1.0

Commit: `5909ea5a409ca1c5cd089c5129fcd0c3467cf67f`

The `uv`, `ruff` and `ty` skills and `.lsp.json` are copied unchanged from `plugins/astral`. `LICENSE` is `LICENSE-MIT`, copied unchanged; Astral also offers Apache 2.0. Agent Nook adds its own plugin manifests, icons and Codex skill display metadata.
This pinned copy does not synchronize automatically. Unofficial packaging, not endorsed by Astral.

In Claude Code, `.lsp.json` runs the ty language server with `uvx ty@latest server`. It needs `uvx`, and it fetches the latest ty, not a pinned one.

## Logo

Letter path: https://github.com/astral-sh/uv/blob/26bb5c78b06c26b55bf29f766eeb5ab703ad0f1d/assets/svg/Astral.svg

Layout and colors: https://astral.sh/static/apple-touch-icon.png

Astral publishes its square icon only as a PNG. The SVG redraws it with the "A" from Astral's own wordmark. Both themes use the same file.
The Astral name and logo belong to Astral. The skills' MIT license does not cover them.
