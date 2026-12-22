# google-labs-code/stitch-skills (★16706)

- **原外链**: https://github.com/google-labs-code/stitch-skills
- **来源类型**: github
- **关联书签作者**: @lxfater
- **关联推文**: https://x.com/lxfater/status/2124133258027728994
- **推文摘录**: 用 AI 写网页，最烦的是不是界面丑得没法看？ 谷歌实验室开源了一套设计技能包，叫 stitch-skills GitHub 已经 1.1 万星，连续 4 天挂在热榜上 Stitch 是谷歌自家的 AI 画界面工具 写几句大白话或者丢张参考图，就能出网页和 App 界面 但
- **页面简介**: A library of Agent Skills designed to work with the Stitch MCP server. Each skill follows the Agent Skills open standard, for compatibility with coding agents such as Antigravity, Gemini CLI, Claude Code, Cursor.
- **抓取时间**: 2026-12-05T23:59:01.585Z

## 提取正文 / README 节选

### 文件: `README.md`

# Stitch Design Skills

A collection of agent skills and plugins for [Google Stitch](https://stitch.withgoogle.com), following the [Agent Skills](https://agentskills.io) open standard. Compatible with coding agents including Antigravity, Claude Code, Codex, Cursor, GitHub Copilot, and OpenCode.

## Prerequisites

These skills require the **Stitch MCP** server (`https://stitch.googleapis.com/mcp`).

1. **Create a Stitch API key** at [stitch.withgoogle.com](https://stitch.withgoogle.com) (**Settings → API Keys**), or see the [Stitch MCP Setup Instructions](https://stitch.withgoogle.com/docs/mcp/setup/) for OAuth / Google Cloud authentication.
2. **Add the `stitch` MCP server** for your agent below *(store API keys in your global/user config or environment variables — never commit keys to git)*:

<details>
<summary><strong>Antigravity</strong> — <code>~/.gemini/config/mcp_config.json</code></summary>

Add to `~/.gemini/config/mcp_config.json` (global), then verify under **Customizations → Installed → MCP Servers** (or `/mcp` in the CLI):

```json
{
  "mcpServers": {
    "stitch": {
      "serverUrl": "https://stitch.googleapis.com/mcp",
      "headers": {
        "X-Goog-Api-Key": "YOUR_STITCH_API_KEY"
      }
    }
  }
}
```

</details>

<details>
<summary><strong>Claude Code</strong> — <code>claude mcp add</code></summary>

```bash
claude mcp add --transport http stitch https://stitch.googleapis.com/mcp \
  --header "X-Goog-Api-Key: YOUR_STITCH_API_KEY" \
  --scope user
```

Verify with `claude mcp list` or `/mcp` inside a session.

</details>

<details>
<summary><strong>Codex</strong> — <code>~/.codex/config.toml</code></summary>

Export `STITCH_API_KEY` in your shell, then add to `~/.codex/config.toml`:

```toml
[mcp_servers.stitch]
url = "https://stitch.googleapis.com/mcp"

[mcp_servers.stitch.env_http_headers]
X-Goog-Api-Key = "STITCH_API_KEY"
```

*(Alternatively, use `[mcp_servers.stitch.http_headers]` with a literal key value.)*

</details>

<details>
<summary><strong>Cursor</strong> — <code>~/.cursor/mcp.json</code></summary>

Add to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (project, using `${env:STITCH_API_KEY}` to avoid committing secrets):

```json
{
  "mcpServers": {
    "stitch": {
      "url": "https://stitch.googleapis.com/mcp",
      "headers": {
        "X-Goog-Api-Key": "${env:STITCH_API_KEY}"
      }
    }
  }
}
```

</details>

<details>
<summary><strong>OpenCode</strong> — <code>opencode.json</code></summary>

Export `STITCH_API_KEY` in your shell, then add to `~/.config/opencode/opencode.json` (global) or project `opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "stitch": {
      "type": "remote",
      "url": "https://stitch.googleapis.com/mcp",
      "enabled": true,
      "oauth": false,
      "headers": {
        "X-Goog-Api-Key": "{env:STITCH_API_KEY}"
      }
    }
  }
}
```

</details>

<details>
<summary><strong>VS Code / GitHub Copilot</strong> — <code>.vscode/mcp.json</code> (or user <code>mcp.json</code>)</summary>

```json
{
  "servers": {
    "stitch": {
      "type": "http",
      "url": "https://stitch.googleapis.com/mcp",
      "headers": {
        "X-Goog-Api-Key": "${input:stitch_api_key}"
      }
    }
  },
  "inputs": [
    {
      "type": "promptString",
      "id": "stitch_api_key",
      "description": "Google Stitch API Key",
      "password": true
    }
  ]
}
```

</details>

> **Docs navigation:** If a link on [stitch.withgoogle.com/docs](https://stitch.withgoogle.com/docs/) redirects incorrectly, open the target path under the same host (e.g. `https://stitch.withgoogle.com/docs/learn/device-types/`).

## Quick Start

### 1. Ask Your Agent to Install (Easiest)

Paste this prompt into your coding agent (Antigravity, Claude Code, Codex, Cursor, GitHub Copilot, OpenCode, etc.):

```text
Install all Stitch Design Skills from https://github.com/google-labs-code/stitch-skills for this coding agent (globally). Read the repository's README.md and use the recommended installation method for my platform, then check whether the Stitch MCP server is configured and guide me if any setup is still needed.
```

> [!TIP]
> Swap `(globally)` for `(in this workspace only)` if you want project-scoped installation, or ask for a specific plugin bundle (`stitch-design`, `stitch-build`, or `stitch-utilities`).

### 2. Install via CLI

This repository packages 16 skills into 3 skill-only plugins (`stitch-design`, `stitch-build`, `stitch-utilities`). Choose whichever cross-platform installer fits your agent:

**Option A — Install skills (`npx skills`, broadest platform support)**  
Works across Antigravity, Claude Code, Codex, Cursor, GitHub Copilot, and other Agent Skills–compatible clients:

```bash
# Install all 16 Stitch skills (auto-detects your installed agents)
npx skills add google-labs-code/stitch-skills --skill '*'

# Target a specific agent globally (-g) or for the current workspace (omit -g)
npx skills add google-labs-code/stitch-skills --skill '*' -a <agent> -g

# Or install skills selectively via an interactive prompt
npx skills add google-labs-code/stitch-skills
```

**Option B — Install plugin bundles (`npx plugins`, user scope)**  
Installs `stitch-design`, `stitch-build`, and `stitch-utilities` as plugins for `claude-code`, `cursor`, `codex`, `github-copilot`, `vscode`, `grok`, and `kimi`:

```bash
# Auto-detect installed targets (installs to user scope)
npx plugins add google-labs-code/stitch-skills

# Or target a specific client explicitly
npx plugins add google-labs-code/stitch-skills --target claude-code
npx plugins add google-labs-code/stitch-skills --target cursor
npx plugins add google-labs-code/stitch-skills --target codex
```

> [!IMPORTANT]
> Stitch Design Skills often have inter-dependencies (for example, `stitch::code-to-design` chains `stitch::extract-static-html`, `stitch::extract-design-md`, and `stitch::upload-to-stitch`). If you install selectively, include all required dependencies.

| Platform | Skills CLI (`npx skills -a`) | Plugins CLI (`npx plugins -t`) | Native / Manual Option |
| :--- | :--- | :--- | :--- |
| **Antigravity** | `antigravity` / `antigravity-cli` | — | Local `agy plugin install` / `plugins/` |
| **Claude Code** | `claude-code` | `claude-code` | — |
| **Codex** | `codex` | `codex` | Codex Plugin Marketplace (CLI or UI) |
| **Cursor** | `cursor` | `cursor` | — |
| **GitHub Copilot / VS Code** | `github-copilot` | `github-copilot` / `vscode` | — |
| **OpenCode** | `opencode` *(see naming note)* | — | Copy into `.opencode/skills/` + `opencode.json` |

### 3. Platform-Specific & Manual Setup

Expand your platform below for native plugin/skill commands or platform-specific caveats:

<details>
<summary><strong>Antigravity</strong> — toggleable plugin bundles (<code>agy plugin</code> or manual)</summary>

> [!NOTE]
> `npx plugins` does not support Antigravity yet. Use `npx skills add google-labs-code/stitch-skills --skill '*' -a antigravity -g` (or `-a antigravity-cli` for the CLI) above for a one-command install, or install the three plugin bundles below so you can toggle them under **Customizations → Installed**.

Clone the repository and install each plugin directory via the Antigravity CLI (syncs automatically with the Antigravity App):

```bash
git clone https://github.com/google-labs-code/stitch-skills.git

agy plugin install ./stitch-skills/plugins/stitch-design
agy plugin install ./stitch-skills/plugins/stitch-build
agy plugin install ./stitch-skills/plugins/stitch-utilities
```

Or copy (or symlink) the plugin directories into `~/.gemini/config/plugins/` (global) or `<your-project>/.agents/plugins/` (workspace):

```bash
mkdir -p ~/.gemini/config/plugins
cp -R stitch-skills/plugins/stitch-design \
      stitch-skills/plugins/stitch-build \
      stitch-skills/plugins/stitch-utilities \
      ~/.gemini/config/plugins/
```

Alternatively, register the cloned `plugins/` directory without copying by adding it to `~/.gemini/config/plugins.json` (global) or `.agents/plugins.json` (workspace):

```json
{
  "entries": [
    { "path": "/absolute/path/to/stitch-skills/plugins" }
  ]
}
```

Skills load automatically on the next turn. See the [Antigravity Plugins docs](https://antigravity.google/docs/plugins) for details.

</details>

<details>
<summary><strong>Codex</strong> — native plugin marketplace (CLI or UI)</summary>

In addition to `npx plugins add google-labs-code/stitch-skills --target codex`, you can register the Stitch Skills marketplace directly in Codex and install any combination of **`stitch-design`**, **`stitch-build`**, and **`stitch-utilities`**.

**Via CLI:**

```bash
codex plugin marketplace add google-labs-code/stitch-skills --ref main \
  --sparse .agents/plugins \
  --sparse plugins/stitch-design \
  --sparse plugins/stitch-build \
  --sparse plugins/stitch-utilities
```

> [!TIP]
> The `--sparse` flags are optional — they limit the checkout to only the listed paths for a faster clone. Omit them to pull the entire repository.

**Via the Codex UI:**

Navigate to **Settings → Plugin Marketplaces → Add** and fill in:

| Field | Value |
| :--- | :--- |
| **Source** | `https://github.com/google-labs-code/stitch-skills` |
| **Git ref** | `main` |
