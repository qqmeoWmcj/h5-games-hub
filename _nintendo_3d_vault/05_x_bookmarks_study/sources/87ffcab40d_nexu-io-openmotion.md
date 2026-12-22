# nexu-io/openmotion

- **原外链**: https://github.com/nexu-io/openmotion
- **来源类型**: github
- **关联书签作者**: 未知
- **关联推文**: https://x.com/double_burger_2/status/2127239413810000052
- **推文摘录**: 
- **页面简介**: 无
- **抓取时间**: 2026-12-06T00:09:48.936Z

## 提取正文 / README 节选

### 文件: `README.md`

<p align="center"><img src="docs/readme/openmotion-logo.svg" width="420" alt="OpenMotion"></p>

<p align="center"><strong>The open-source Claude Motion &amp; CapCut alternative</strong></p>

<p align="center">
  <picture>
    <source type="image/webp" srcset="docs/readme/capcut-claude-motion-cover.webp">
    <source media="(max-width: 600px)" srcset="https://releases.open-design.ai/open-motion/media/sha256/730e1d6235820d39ba8adde42810d1165377992136a3b20290ad5d504abb527b.jpg">
    <img src="https://releases.open-design.ai/open-motion/media/sha256/730e1d6235820d39ba8adde42810d1165377992136a3b20290ad5d504abb527b.jpg" width="100%" alt="OpenMotion — the open-source Claude Motion and CapCut alternative. Dan Martell’s original and an OpenMotion remake with Riya appear beside each other above the editable Studio timeline.">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/nexu-io/openmotion"><img src="docs/readme/badges/stars.svg" alt="GitHub Stars · 9.5k (2026-11-09)"></a>
  <a href="package.json"><img src="docs/readme/badges/node.svg" alt="Node.js 22.18+"></a>
  <a href="LICENSE"><img src="docs/readme/badges/license.svg" alt="Apache 2.0 license"></a>
  <a href="https://github.com/nexu-io/open-design"><img src="docs/readme/badges/built-by-opendesign.svg" alt="Built by OpenDesign"></a>
</p>

<p align="center">
  <a href="https://open-design.ai/motion/"><img src="docs/readme/badges/website.svg" alt="OpenMotion website" /></a>
  <a href="https://go.open-design.ai/?utm_source=github&amp;utm_medium=referral&amp;utm_campaign=openmotion&amp;utm_content=readme_en"><img src="docs/readme/badges/opendesign-go.svg" alt="OpenDesign Go model subscriptions" /></a>
  <a href="https://discord.com/invite/M7NnHS9gNa"><img src="docs/readme/badges/discord.svg" alt="Join the OpenMotion Discord" /></a>
  <a href="https://applink.feishu.cn/client/chat/chatter/add_by_link?link_token=b6cs46dc-acb2-48ed-941d-c45642ead841"><img src="docs/readme/badges/feishu.svg" alt="Join the OpenMotion Feishu group" /></a>
  <a href="https://x.com/OpenDesignHQ"><img src="docs/readme/badges/x-opendesignhq.svg" alt="OpenDesign on X (@OpenDesignHQ)" /></a>
  <a href="https://x.com/OpenDesignDevs"><img src="docs/readme/badges/x-opendesigndevs.svg" alt="OpenDesign Developers on X (@OpenDesignDevs)" /></a>
  <a href="https://www.youtube.com/channel/UChtshixMhvtgBWzoD9R_Qfg"><img src="docs/readme/badges/youtube.svg" alt="OpenDesign on YouTube" /></a>
</p>

<p align="center"><a href="#desktop-app">Desktop app</a> · <a href="#quick-start">Install</a> · <a href="#agent-wall">Agents</a> · <a href="#showcase">Use cases &amp; remakes</a> · <a href="#features">Why OpenMotion</a> · <a href="#technical-guide">Setup & architecture</a> · <a href="#community">Community</a></p>

<div align="center">

**English** · [简体中文](docs/README.zh-CN.md) · [日本語](docs/README.ja.md)

</div>

# OpenMotion

OpenMotion is a **full-stack agentic video** studio and an **open-source alternative to Claude Motion and CapCut**. Upload a reference video or paste a social video link to **recreate it with your own brand kit and copy**.

- 🎬 **Full-stack video recreation.** Code video with HTML. Your agent breaks down the reference, rebuilds its shots and transitions, and generates missing assets. Edit the timing in Studio and render an MP4 from the same project.
- 🔑 **BYOA — Bring Your Own Agent. BYOK — Bring Your Own Keys.** OpenMotion is free and open source. Recreate videos in [your local agent](#agent-wall) with your own API keys. Supported agents include Claude Code, Codex, and WorkBuddy.
- 🧩 OpenMotion introduces **Motion.md**, a Markdown format for shot order, timing and transitions. Use it to share how a brand film works, shot by shot.
- 🎛️ **Images, video, music and voice.** Create artwork with GPT Image 2.6, add a shot with Seedance 2.5, score it with Suno and narrate it with Eleven v4. [Explore the models and providers](#model-wall).

<a id="desktop-app"></a>

### Download the Desktop App (macOS & Windows)

Use OpenMotion Studio in a native cloud-first desktop client (`OpenDesign`) with signed and notarized macOS installers, Windows installers, built-in local Agent MCP auto-connection, and automatic updates.

| Platform | Installer | Notes |
| --- | --- | --- |
| **macOS (Apple Silicon · Intel)** | `OpenDesign-<version>-mac-arm64.dmg` / `OpenDesign-<version>-mac-x64.dmg` | Signed & notarized |
| **Windows (x64)** | `OpenDesign-Setup-<version>-win-x64.exe` / `OpenDesign-Portable-<version>-win-x64.exe` | Installer (auto-updates) & Portable |

**[Download from GitHub Releases (`desktop-v*`) →](https://github.com/nexu-io/openmotion/releases)**

Stable desktop releases are published under independent `desktop-v<version>` tags alongside `SHA256SUMS.txt` (decoupled from npm `v*` releases). Want to run or package the desktop shell from source? See [desktop/](desktop/).

<a id="快速开始"></a> <a id="quick-start"></a>

### Install from ChatGPT Marketplace

**One-click installation. No manual configuration required.** Once installed, create motion videos from scratch, recreate reference videos, or start from a template—all in your conversation.

**[Install OpenMotion in ChatGPT →](https://chatgpt.com/plugins/plugins_6a742d13e88481919b42002864b1bb26)**

<a id="start-in-codex"></a>

### Install in your agent

Install the main Skill with the [Skills CLI](https://github.com/vercel-labs/skills):

```sh
npx skills add nexu-io/openmotion --skill openmotion
```

Then ask your agent: **Use OpenMotion to connect Cloud MCP, then help me make a video.** The Skill connects directly to the hosted Streamable HTTP `/mcp` endpoint via OAuth 2.1 without installing a local runtime, and reuses an existing working connection. Installing the Skill alone copies instructions; it does not yet connect MCP.

Copy this instruction into your agent to connect OpenMotion Cloud MCP:

```text
Read https://github.com/nexu-io/openmotion/blob/main/docs/install.md and follow the instructions to connect OpenMotion in the current agent.
```

After OAuth authorization, the agent opens the cloud template library and shows the localized welcome followed by three curated project-preview cards via a native MCP App, self-contained HTML document, DSH card, or text fallback. Each onboarding samples three distinct entries from the curated pool of four without waiting for native MCP tool reload or fetching remote reference films for inline previews. Preview a card, choose **Recreate template**, then send your brief to start creating. [Cloud MCP connection guide](docs/install.md) · [Onboarding reply rules](docs/install.md#installation-success-reply)

### Legacy local source & npm installation (optional)

Cloud MCP setup above is the default Agent connection path. For self-hosted deployments see [deploy/README.md](deploy/README.md). Legacy local source/stdio setup and published npm application recipes remain archived for explicit local use:

```text
Read https://releases.open-design.ai/motion and follow the instructions to install and connect the published npm application in the current agent.
```

[Archived legacy local source & npm guide](docs/templates/legacy-npm-install.md) · [npm installation and diagnostics](docs/npm-installation.md). Published npm versions can lag behind this checkout.

### Run the repository locally

Use Git, npm and Node.js 26.11.1:

```sh
git -c filter.lfs.process= -c filter.lfs.smudge= -c filter.lfs.required=false clone --depth 1 --single-branch --branch main https://github.com/nexu-io/openmotion.git
cd openmotion
npm ci
npm run build:studio
npm start
```

Open the actual `studioUrl` or `previewUrl` printed at startup, then choose **Template library**. Studio and MCP read the templates in this checkout. To connect your agent to this same copy, follow [source setup and MCP configuration](#agent-setup). [Clone size and optional media](docs/repository-storage.md)


### Start from an existing project

Import a **HyperFrames project ZIP** into OpenMotion to continue editing its composition and local assets. Compress the project folder, open **All projects → Import projects**, then select the imported copy to edit in Studio or with your Agent. Import creates an independent copy and requires a supported native project structure.

[Step-by-step import guide, required files and compatibility](docs/project-archives.md#import-from-hyperframes)

<a id="agent-wall"></a>

**22 local agents** · [Choose your agent](#choose-agent)

<p align="center"><a href="#choose-agent"><picture><source media="(max-width: 600px)" srcset="docs/readme/agents/local-agents.mobile.png"><img src="docs/readme/agents/local-agents.png" width="100%" alt="WorkBuddy, Codex CLI, Claude Code, OpenCode, Hermes, Antigravity, Gemini CLI, Grok Build, Kimi CLI, Cursor Agent, Qwen Code, Qoder CLI, GitHub Copilot, Pi, Kiro CLI, Kilo, Mistral Vibe, DeepSeek TUI, Reasonix, Aider, Devin, Trae CLI"></picture></a></p>

<a id="showcase"></a> <a id="brand-before-after"></a> <a id="what-can-you-make"></a>
<a id="use-cases-and-remake-examples"></a>

## 🎞️ Use cases and remake examples

Explore product demos, brand films, talking-head videos and more. The previews below show reference videos.

**[Browse the full template library →](https://open-design.ai/templates/)** — Find more templates, full videos, Motion.md and recreation instructions.

### AI recuts & revisions

<table width="100%">
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/live-templates/many-possible-futures.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/f4a30a4a3b2dbc5c43df68837bebb284d204a1408394e248d7df339154914917.gif" width="480" alt="Build a story from multiple scenes"></picture><br>
<strong>OpenAI · Build a story from multiple scenes</strong><br>
Connect different scenes around one narrative idea, then expand into a broader montage.<br>
<a href="https://open-design.ai/templates/many-possible-futures-motion-design/">View template</a>
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/live-templates/making-of-window-collage.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/dae76ee380e75eb257be035bda3697981c5cce42b53a0f61da34c46687b52e1d.gif" width="480" alt="Recut a making-of collage"></picture><br>
<strong>Anthropic · Recut a making-of collage</strong><br>
Layer clips and screenshots in sequence, keeping the main title readable above them.<br>
<a href="https://open-design.ai/templates/making-of-window-collage-motion-design/">View template</a>
</td>
</tr>
</table>

### Product launches & demos

<table width="100%">
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/live-templates/notion-custom-agents.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/b62ffb99195f35396b6ec0b5f8f0abb8552ffd2493a5e982e5e10fd640c44a0f.gif" width="480" alt="Show a problem, then the solution"></picture><br>
<strong>Notion · Show a problem, then the solution</strong><br>
Move from crowded tasks to coordinated agents; adapt the sequence to your own product.<br>
<a href="https://open-design.ai/templates/notion-custom-agents-motion-design/">View template</a>
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="https://releases.open-design.ai/open-motion/media/sha256/66bc3f14f916a58800562af5b2c8412b2f554f36a435da950faa39ef4b82da96.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/ecbb5b36bf9997451a02fbf6db8ef9083b93326eb81b5bd1c29b7ca988d008cd.gif" width="480" alt="Turn demand into a product reveal"></picture><br>
<strong>OpenAI · Turn demand into a product reveal</strong><br>
Build momentum with overlapping requests, then reveal the app in one clear beat.<br>
<a href="https://open-design.ai/templates/demand-becomes-a-desktop-release-motion-design/">View template</a>
</td>
</tr>
</table>

### Brand films & motion

<table width="100%">
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/live-templates/a-world-connected-by-computational-fragments.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/d94806d916b9b7d9325db6901cc36b890ee0e4ff7503bfbd888b2d258b985925.gif" width="480" alt="Connect worlds through motion"></picture><br>
<strong>Kimi · Connect worlds through motion</strong><br>
Use code strips, offset slices and transitions to connect a series of brand scenes.<br>
<a href="https://open-design.ai/templates/a-world-connected-by-computational-fragments-motion-design/">View template</a>
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/live-templates/slack-slack.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/e5f730483a177dad8cebd3f19728d04a590a075691ca2c48544c05c73490a505.gif" width="480" alt="Rebuild a brand mark"></picture><br>
<strong>Slack · Rebuild a brand mark</strong><br>
Break a mark into simple shapes and reassemble it with your own colors and name.<br>
<a href="https://open-design.ai/templates/slack-slack-motion-design/">View template</a>
</td>
</tr>
</table>

### Explainers & tutorials

<table width="100%">
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="https://releases.open-design.ai/open-motion/media/sha256/79e74122a92470f1cfe4ce39552b1eacad81bf316514605fef8d64f0c62eea4b.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/f6372a94259356a96f71ab0be2414f2c793d4fc823a45bfba70ca53dba595f04.gif" width="480" alt="Explain a connected workflow"></picture><br>
<strong>Anthropic · Explain a connected workflow</strong><br>
Follow one question through data, actions and slides, keeping the context visible.<br>
<a href="https://open-design.ai/templates/connected-tools-evidence-chain-motion-design/">View template</a>
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/live-templates/an-agent-payment-with-human-approval.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/caf3c5ba8c42668634ed37bfb7bf70b08aff3897eef89cc5b62980c1402532e4.gif" width="480" alt="Show an approval step by step"></picture><br>
<strong>Stripe · Show an approval step by step</strong><br>
Carry the same request from a conversation to phone confirmation with clear visual continuity.<br>
<a href="https://open-design.ai/templates/an-agent-payment-with-human-approval-motion-design/">View template</a>
</td>
</tr>
</table>

### Data stories & charts

<table width="100%">
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/live-templates/mathematics-as-evolving-geometry.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/a1044ff2c0fadb69adc1eb9274e40665d7b4f87cd95e951d5dcb0e0d1cbedf1b.gif" width="480" alt="Turn complex ideas into diagrams"></picture><br>
<strong>OpenAI · Turn complex ideas into diagrams</strong><br>
Transform one geometric diagram into the next using shared points and connecting lines.<br>
<a href="https://open-design.ai/templates/mathematics-as-evolving-geometry-motion-design/">View template</a>
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="https://releases.open-design.ai/open-motion/media/sha256/be5fc241ac81b90d7e7ded0bf1c90040d2823e6c659420d636722b5935c6e452.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/86184ef3b1da142db2dde7cfda80b69635e5adb9c2f6d0c0b87dc9c3e0bc7cb5.gif" width="480" alt="Make results progressively visible"></picture><br>
<strong>Anthropic · Make results progressively visible</strong><br>
Move from an overview to individual findings, then show the action taken for each result.<br>
<a href="https://open-design.ai/templates/scan-to-suggested-fix-motion-design/">View template</a>
</td>
</tr>
</table>

### Music & art visuals

<table width="100%">
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/live-templates/controllable-song-composition.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/5e5f90231e7f456d70f002694eae9f3b1605bc06240e98224f719c8e1dcbbfa0.gif" width="480" alt="Visualize a song taking shape"></picture><br>
<strong>ElevenLabs · Visualize a song taking shape</strong><br>
Connect the prompt, sections and tempo to a waveform and the finished piece.<br>
<a href="https://open-design.ai/templates/controllable-song-composition-motion-design/">View template</a>
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/live-templates/living-waveform-poster.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/1c892636aac9911c05b6aa44667d1e18c7b8813a47d55d408ba21595020cb121.gif" width="480" alt="Animate a music poster"></picture><br>
<strong>Deezer · Animate a music poster</strong><br>
Keep the headline steady while flowing waves add rhythm around it.<br>
<a href="https://open-design.ai/templates/living-waveform-poster-motion-design/">View template</a>
</td>
</tr>
</table>

<a id="creator-video-gallery"></a> <a id="presenter-motion"></a>

### AI talking-head edits

Build a clear story around a speaker, with readable captions, screen inserts and animated keywords. Use these references to find a style for your own recording.

<table width="100%">
<tr><th colspan="3" align="left">🎓 Teach & explain</th></tr>
<tr>
<td width="33%" valign="top" align="center">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/people/careerwithriya.jpg"><img src="https://releases.open-design.ai/open-motion/media/sha256/7716c7166bf9f098f67845d55872e08f5765eaeb1439eb5760db785fa6d2d41e.gif" width="216" alt="Presenter video reference: 6 essential skills to transform your career"></picture><br>
