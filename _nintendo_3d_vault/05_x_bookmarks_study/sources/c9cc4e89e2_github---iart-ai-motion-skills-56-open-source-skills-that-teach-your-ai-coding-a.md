# GitHub - iart-ai/motion-skills: 56 open-source skills that teach your AI coding agent to make motion graphics, animation & video — kinetic typography, data-viz, explainers, TikTok/Reels, WebGL, Manim. 19 installable packs. By iart.ai, the AI motion agent. · GitHub

- **原外链**: https://github.com/iart-ai/motion-skills
- **来源类型**: github
- **关联书签作者**: 未知
- **关联推文**: https://x.com/double_burger_2/status/2127239413810000052
- **推文摘录**: 
- **页面简介**: 56 open-source skills that teach your AI coding agent to make motion graphics, animation & video — kinetic typography, data-viz, explainers, TikTok/Reels, WebGL, Manim. 19 installable packs. By iart.ai, the AI motion agent. - iart-ai/motion-skills
- **抓取时间**: 2026-12-06T00:09:57.378Z

## 提取正文 / README 节选

GitHub - iart-ai/motion-skills: 56 open-source skills that teach your AI coding agent to make motion graphics, animation & video — kinetic typography, data-viz, explainers, TikTok/Reels, WebGL, Manim. 19 installable packs. By iart.ai, the AI motion agent. · GitHub
Skip to content
Search /
Sign in
Sign up Appearance settings
You signed in with another tab or window. Reload to refresh your session.
You signed out in another tab or window. Reload to refresh your session.
You switched accounts on another tab or window. Reload to refresh your session.
Dismiss alert
{{ message }}
Repository navigation
master
Branches Tags
Go to file
Code Open more actions menu
Latest commit
History
11 Commits
11 Commits
Folders and files
Name Name Last commit message
Last commit date
tools
tools
LICENSE
LICENSE
README.md
README.md
iart-showcase.gif
iart-showcase.gif
showcase.gif
showcase.gif
showcase.html
showcase.html
View all files
Repository files navigation
Motion Graphics Skills for AI Coding Agents
56 open-source skills that teach your AI coding agent to make motion graphics, animation, and video — kinetic typography, data-driven charts, explainers, TikTok / Reels, 3D & WebGL, math animation, generative illustration, code-drawn canvas animation, transparent lower thirds, b-roll for talking-head videos, AI presenter films, and web motion. Nineteen installable packs. Install one, and your agent just knows how.
Motion is the hardest thing to get right from a prompt: timing and easing, safe areas, frame-accurate rendering, on-brand type and color, a loop that actually loops. These skills encode that craft as agent-native workflows — each one teaches the agent how a professional would build it , with a deliver-and-verify loop (render a frame → screenshot → check) so it inspects its own output instead of hoping.
They're the open-source craft behind iart.ai , the AI motion agent. Bring them into the agent you already use — or let iart.ai run the whole pipeline for you.
The 19 packs
Each pack is its own repo, aimed at one audience. Install only what you need.
Pack
For
Skills
tiktok-video-skills
TikTok / Reels / Shorts creators
text-message-video-skills
Text-message story creators
youtube-video-skills
Podcasters & YouTubers
ecommerce-video-skills
E-commerce sellers
ad-video-skills
Brand advertisers & marketers
data-animation-skills
Analysts & PMs
explainer-video-skills
Educators & content creators
map-animation-skills
Vox-style editorial maps
web-animation-skills
Frontend developers
motion-design-skills
Motion designers
kinetic-typography-skills
Kinetic type / text animation
freelance-motion-skills
Freelancers & studios
webgl-animation-skills
3D / WebGL / technical
manim-skills
Math / educational animators
generative-illustration-skills
Generative-illustration & creative coders
javascript-animation-skills
Every frame drawn in JavaScript: zero-asset canvas films + code-made music
lower-thirds-skills
Streamers, podcasters & editors: transparent lower thirds for OBS, Premiere, Resolve
b-roll-skills
YouTubers, course creators & editors: b-roll motion graphics for talking-head videos, drawn from what is said
talking-head-skills
Creators & educators: generate talking-head footage from photos and a voice, then combine it with narration and motion graphics
Browse every pack and skill, with install commands, at iart.ai/skills .
Install
Each pack installs on its own:
npx skills add iart-ai/tiktok-video-skills
npx skills add iart-ai/data-animation-skills
# …or any pack above
Or add one as a Claude Code plugin:
/plugin marketplace add iart-ai/web-animation-skills
Once installed, skills are auto-discovered by Claude Code, Cursor, Codex, and 40+ agents — and activate on their own when your prompt matches the work.
Or let iArt run it
Made in iArt with DeepSeek, each from a one-line prompt.
These skills are the craft inside iArt , the strongest DeepSeek animation agent and the cheapest Claude animation agent. On Claude, prebuilt scaffolding, context design and tool design reach the same quality at about 1/5 of the cost of running the model yourself (average of 10,000+ ablation runs on Claude). Made for the latest models: DeepSeek 4.1, Claude Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5 and Gemini 4 Argon. Voiceover, image generation and AI video come out of the same credit. See pricing →
Or call iArt from your agent (MCP)
iArt also runs as a remote MCP server (beta), so the agent you already code with can hand a whole video to iArt: describe it in chat, get back an MP4 and a share link a few minutes later. Pass your logo or screenshots as files, revise it in plain words. Part of the Pro, Ultra and Max plans; create an API key in the app (account menu → API).
# Claude Code
claude mcp add --transport http iart https://app.iart.ai/api/mcp --header " Authorization: Bearer YOUR_API_KEY "
# Codex
export IART_API_KEY=YOUR_API_KEY
codex mcp add iart --url https://app.iart.ai/api/mcp --bearer-token-env-var IART_API_KEY
In the Claude app (claude.ai or desktop) and ChatGPT there is no key: add https://app.iart.ai/api/mcp
as a custom connector (Claude) or a custom MCP server with OAuth (ChatGPT), sign in to iArt, then ask for a video in the chat. Step-by-step with screenshots: Claude · ChatGPT .
Cursor, VS Code and the REST API: iart.ai/docs/mcp .
What's a skill?
A skill is a self-contained folder ( SKILL.md
+ references/
) that teaches an agent one motion-graphics workflow — kinetic typography, beat-synced cuts, frame-accurate data charts, accessible web animation, and so on. No model fine-tuning, no plugin runtime: just the know-how, in a format every major agent already reads.
Skills that produce a visual artifact ship a deliver-and-verify loop plus a small scripts/
toolkit (freeze a frame, tile a contact sheet, probe the encoded MP4), so the agent confirms its own output — web skills render a standalone HTML, video skills render via Remotion or Manim.
Built for every kind of motion
Short-form vertical video • explainer and educational clips • data-driven infographics and charts • product and e-commerce demos • brand and ad creative • kinetic typography and titles • editorial map animation • logo and brand-system motion • GSAP / SVG / Lottie web animation • Three.js / WebGL / shaders • Manim math animation • Remotion programmatic video • zero-asset canvas animation drawn frame by frame in JavaScript • transparent lower thirds and stream overlays (WebM alpha, ProRes 4444) • b-roll for talking-head videos, timed to the words.
License
MIT — use them freely.
Built by iart.ai , the AI motion agent — describe it in a prompt, or point it at a CSV or brand kit, and get editable, on-brand motion graphics with exact text and numbers.
About
56 open-source skills that teach your AI coding agent to make motion graphics, animation & video — kinetic typography, data-viz, explainers, TikTok/Reels, WebGL, Manim. 19 installable packs. By iart.ai, the AI motion agent.
www.iart.ai/skills
Topics
agent-skills ai-agents ai-animation claude-code claude-skills codex cursor data-visualization deepseek explainer-video gsap kinetic-typography manim mcp mcp-server motion-design motion-graphics remotion threejs video-generation
Resources
Readme
MIT license
Activity
Custom properties
Stars
2.7k stars
Watchers
11 watching
Forks
298 forks
Report repository
Releases
Packages
Contributors
Languages
You can’t perform that action at this time.
