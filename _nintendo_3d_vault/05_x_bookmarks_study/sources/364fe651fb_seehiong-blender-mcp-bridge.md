# seehiong/blender-mcp-bridge

- **原外链**: https://github.com/seehiong/blender-mcp-bridge
- **来源类型**: github
- **关联书签作者**: 未知
- **关联推文**: https://x.com/likka_ailive/status/2128016465521680804
- **推文摘录**: 
- **页面简介**: 无
- **抓取时间**: 2026-12-06T00:09:18.188Z

## 提取正文 / README 节选

### 文件: `README.md`

# Blender MCP Bridge

Give an AI agent hands-on control of Blender: build geometry, apply materials,
render, and check that a mesh is printable — 98 tools over the Model Context
Protocol.

Works with **Claude Desktop, Claude Code, n8n**, or any MCP client.

```bash
uvx blender-mcp-bridge serve
```

That is the server. It drives a small **addon inside Blender**, which does the
actual work — see [Installation](#installation), a one-time step.

## System Architecture

Two components, deliberately separate:

1.  **Blender MCP Addon**: a plugin installed *inside* Blender. The local
    execution engine — it receives commands and manipulates the 3D scene.
2.  **MCP Bridge Server**: a standalone Python server (`blender_mcp_bridge/`) that acts
    as the gateway. MCP clients connect to the Bridge, which forwards commands on
    to the running Blender addon.

```mermaid
graph LR
    Client[Claude / n8n / any MCP client] -- "MCP (HTTP Streamable)" --> Bridge[MCP Bridge Server]
    Bridge -- "Local TCP socket" --> Addon[Blender MCP Addon]
    Addon -- "Python API" --> Blender[Blender Engine]
```

## Design rules for printable geometry

`data/design-rules.json` carries 3D-printing design rules — overhang limits, wall
minimums, clearances — extracted from video sources by the sibling
[`print-kb`](https://github.com/seehiong/print-kb) project, each citing the
video and second it came from.
It is plain self-contained JSON: no database, no dependency on that project at
runtime.

Three MCP tools read it, and they answer from the file alone — no LLM, no
embedding model, no network call, and no `print-kb` checkout. A lookup returns in
milliseconds:

| Tool | Use it for |
| --- | --- |
| `check_design` | Describe a part in prose; get the rules bearing on it. |
| `get_design_rules` | Filter by keyword, topic or unit. |
| `list_design_topics` | What the knowledge base covers, before asking it. |

These are the *before-modelling* half of the toolset, and an agent will happily
skip them unless told not to, so say so:

> Call `check_design` for a snap-fit enclosure lid in PLA with a 0.4 mm nozzle,
> tell me the clearances it returns, then model to those numbers.

Two things worth knowing when a dimension matters. Each rule carries a
`value_source`: `source` means the number was stated in the cited video,
`default` means it is a conventional FDM value filled in where the source gave
none. Only about a tenth of the rules are attested, so the tools return **only
those** unless you pass `allow_defaults=true`; when they hold rules back they
report a `withheld` count rather than just returning a shorter list. And the
rules are advisory — they do not check your geometry. `check_mesh_for_printing` verifies a
mesh is manifold, which is a different question from whether two parts fit; for
that, measure the mating faces.

`DESIGN_RULES_PATH` overrides the location; otherwise it is
`data/design-rules.json` when a checkout has one, else the copy bundled in the
wheel. The file is re-read when its mtime changes, so a fresh export lands
without restarting the bridge.

See [`docs/design-rules.md`](docs/design-rules.md) for the schema, how to read it,
and the MCP tools worth building on top.

## Reference-Guided Mesh Coloring & Multi-Color 3D Printing

The bridge includes an autonomous texturing and coloring pipeline for preparing multi-color 3D models (Bambu Studio / AMS, Prusa MMU):

- **2-Step Viewport Silhouette Lock**: Captures the exact 3D viewport geometry outline before AI image generation, guaranteeing $1:1$ pixel-to-mesh alignment with zero coordinate guessing.
- **Autonomous Color Quantization (`auto_color_from_reference`)**: Automatically samples 2D reference illustrations, clusters colors via K-Means or target filament palettes, and assigns discrete material slots across organic geometry.
- **Continuous UV Baking (`project_and_bake_texture`)**: Seamlessly bakes camera-projected reference textures into a non-overlapping UV atlas.
- **Direct 3MF Export**: Generates slicer-ready `.3mf` multi-material files with verified $1:1\text{ mm}$ physical dimensions.

See [`docs/reference-guided-coloring.md`](docs/reference-guided-coloring.md) and [`docs/tools.md#texturing--multi-color-painting`](docs/tools.md#texturing--multi-color-painting) for complete workflow details.

## Quick Start

### 1. Install the Blender addon

The addon is what actually touches Blender, so install it first — full steps
under [Installation](#installation). In Blender:
**Edit → Preferences → Add-ons → Install**, pick the zipped `blender_mcp_addon`
folder, enable it, then press **Start MCP Server** in the sidebar
(`N` → *Blender MCP*).

### 2. Run the bridge

```bash
uvx blender-mcp-bridge serve
```

No clone, no virtualenv. It listens on `http://127.0.0.1:8008/mcp/`.

To hack on it instead, clone the repo and use [`uv`](https://docs.astral.sh/uv/):

```bash
uv sync
uv run blender-mcp-bridge serve
```

### 3. Point a client at it

This server speaks **HTTP streamable**, not stdio, so clients connect by URL
rather than by spawning a command.

**Claude Code** — one command:

```bash
claude mcp add --transport http blender http://127.0.0.1:8008/mcp/
```

**Claude Desktop** — in `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "blender": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "http://127.0.0.1:8008/mcp/", "--allow-http"]
    }
  }
}
```

Claude Desktop launches MCP servers as local processes, so it reaches an HTTP
server through [`mcp-remote`](https://www.npmjs.com/package/mcp-remote), a small
stdio-to-HTTP shim. `npx` downloads it on first run, so the tools may take a few
seconds to appear the first time. The shim is required: a direct
`{"type": "streamable-http", "url": "..."}` entry is rejected at startup with
*"Some MCP servers could not be loaded ... were skipped"* (tested on Claude
Desktop for Windows, August 2026).

After editing the file, **quit Claude Desktop completely and reopen it** — it
only reads the config at launch, and closing the window leaves it running in the
tray. If the config has a JSON syntax error, Claude Desktop reports "Could not
load app settings" at startup and runs with *no* MCP servers at all.

> **Not** Settings → Connectors → "Add custom connector". That path sends the URL
> to Anthropic's cloud, which then dials the server itself — so it requires a
> public HTTPS address and rejects `http://127.0.0.1`. Local servers go in
> `claude_desktop_config.json`.

**n8n** — add an *MCP Client* node pointing at the same URL.

Then ask your agent to *"create a 20 mm cube and check whether it is printable"*.
It should appear in the Blender viewport — that is the real check. If you get an
STL file but nothing happens in Blender, the client never reached the bridge and
answered out of its own code instead.

## Configuration

Create a `.env` file in the root directory to customize your setup:

| Variable | Description | Default |
|---|---|---|
| `MCP_BRIDGE_HOST` | Host IP for the MCP Bridge Server | `0.0.0.0` |
| `MCP_BRIDGE_PORT` | Port for the MCP Bridge Server (n8n connects here) | `8008` |
| `BLENDER_ADDON_HOST` | IP where Blender is running (for Bridge to connect to) | `127.0.0.1` |
| `BLENDER_ADDON_PORT` | Port Blender addon is listening on | `8888` |
| `BLENDER_ASSETS_DIR` | Directory to resolve relative textures/HDRIs | (Optional) |

Only needed for the [AI Assistant panel](#ai-assistant-panel-n8n-free-alternative) —
each provider is offered in the UI only if one of its keys is set here (or pasted
into the panel at runtime):

| Variable | Provider |
|---|---|
| `ANTHROPIC_API_KEY` | Anthropic (Claude) |
| `GEMINI_API_KEY` *or* `GOOGLE_API_KEY` | Google (Gemini) |
| `OPENROUTER_API_KEY` | OpenRouter |

## Installation

### Method 1: Zip & Install (Recommended)
1. Zip the `blender_mcp_addon` folder (into `blender_mcp_addon.zip`).
2. Open Blender.
3. **For Blender 4.2+**: Go to **Edit** > **Preferences** > **Get Extensions** > Click the dropdown arrow in the top right > **Install from Disk...** and select the `.zip`.
   **For Blender 4.0 / 4.1**: Go to **Edit** > **Preferences** > **Add-ons** > **Install...** and select the `.zip`.
4. Search for "Blender MCP" and enable the checkbox.

### Method 2: Manual Copy (Developer)
1. Copy the `blender_mcp_addon` folder to your Blender addons directory (substitute
   your actual Blender version for `<version>`, e.g. `4.2` or `5.0`):
   - **Windows**: `%USERPROFILE%\AppData\Roaming\Blender Foundation\Blender\<version>\scripts\addons`
   - **macOS**: `~/Library/Application Support/Blender/<version>/scripts/addons`
2. Restart Blender.
3. Enable "Blender MCP" in Preferences.

> [!NOTE]
> `bl_info` declares a minimum of Blender **4.0**, but STL import/export use the
> `wm.stl_import` / `wm.stl_export` operators introduced in **4.2** — so the
> 3D-print tools need 4.2 or newer. Developed against 5.0.

## Why a folder instead of a single file?
As the addon grows, a single-file addon becomes unmaintainable — it is now ~6,400
lines across 22 modules. We've split the logic into functional packages (`modeling`,
`materials`, `anim`, etc.) to make it professional, readable, and easier to extend.

## Usage

### 1. Start Blender MCP Addon

1. Open the **N Panel** (press `N` in the 3D Viewport).
2. Look for the **Blender MCP** tab.
3. Click **Start MCP Server**.

### 2. Start the MCP Bridge Server

```bash
# Standard mode
uv run blender-mcp-bridge serve

# Recording mode (Save all commands to a file)
uv run blender-mcp-bridge serve --record my_session.json --name "Building My House"
```

The server will start on `http://localhost:8008` with HTTP Streamable endpoint at `/mcp`. It uses detailed logging to show exactly which tools are being called and their results.

## Bridge Sessions (Record & Playback)

The **Bridge Sessions** feature allows you to record yours or an AI's tool calls and replay them later. This is useful for macros, versioning your creations, or setting up complex scenes consistently.

### Recording a Session
To record all tool calls made to the bridge while the server is running:
```bash
uv run blender-mcp-bridge serve --record path/to/session.json --name "My Project" --description "Optional description"
```
Any tool calls made by n8n or other clients will be automatically saved to the JSON file.

### Replaying a Session

To playback a previously recorded session:
```bash
# Default (Stateful - HTTP Streamable) - Recommended for speed
uv run blender-mcp-bridge play path/to/session.json

# Stateless mode (Standard HTTP) - Slower due to handshake overhead
uv run blender-mcp-bridge play path/to/session.json --transport stateless

# Play a single branch (see Session Format below)
uv run blender-mcp-bridge play path/to/session.json --branch sail_rig

# Override session parameters without editing the file (repeatable)
uv run blender-mcp-bridge play path/to/session.json --param box_height=40 --param wall=2.4
```

> [!NOTE]
> If a session defines branches and `--branch` is omitted, the **first branch plays
> automatically** rather than the whole command list. Any parameter not overridden by
