# GitHub - phaserjs/phaser: Phaser is a fun, free and fast 2D game framework for making HTML5 games for desktop and mobile web browsers, supporting Canvas and WebGL rendering. · GitHub

- **原外链**: https://github.com/phaserjs/phaser
- **来源类型**: github
- **关联书签作者**: 未知
- **关联推文**: https://x.com/double_burger_2/status/2128762823241277481
- **推文摘录**: 
- **页面简介**: Phaser is a fun, free and fast 2D game framework for making HTML5 games for desktop and mobile web browsers, supporting Canvas and WebGL rendering. - phaserjs/phaser
- **抓取时间**: 2026-12-06T00:07:47.539Z

## 提取正文 / README 节选

GitHub - phaserjs/phaser: Phaser is a fun, free and fast 2D game framework for making HTML5 games for desktop and mobile web browsers, supporting Canvas and WebGL rendering. · GitHub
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
21,311 Commits
21,311 Commits
Folders and files
Name Name Last commit message
Last commit date
.github
.github
changelog
changelog
config
config
dist
dist
docs
docs
scripts
scripts
skills
skills
src
src
tests
tests
types
types
.editorconfig
.editorconfig
.gitattributes
.gitattributes
.gitignore
.gitignore
.npmignore
.npmignore
.nvmrc
.nvmrc
.travis.yml
.travis.yml
CHANGELOG.md
CHANGELOG.md
CITATION.cff
CITATION.cff
LICENSE.md
LICENSE.md
README.md
README.md
eslint.config.mjs
eslint.config.mjs
package-lock.json
package-lock.json
package.json
package.json
vitest.config.js
vitest.config.js
View all files
Repository files navigation
Phaser - HTML5 Game Framework
Phaser is a fast, free, and fun open source HTML5 game framework that offers WebGL and Canvas rendering across desktop and mobile web browsers and has been actively developed for over 13 years.
Games can be built for the web, or as YouTube Playables, Discord Activities, Reddit games, Twitch Overlays or compiled to iOS, Android, Steam and native apps using 3rd party tools. You can use JavaScript or TypeScript for development. Phaser supports over 40 different front-end frameworks including React and Vue.
Phaser is commercially developed and maintained by Phaser Studio Inc along with our fantastic open source community. As a result of rapid support, and a developer friendly API, Phaser is currently one of the most starred game frameworks on GitHub.
Interested in learning more? Click the image below to watch our intro video.
Installing Phaser from NPM
Install via npm :
npm install phaser
Then import it in your project:
import Phaser from 'phaser' ;
Using Phaser from a CDN
Phaser is on jsDelivr which is a "super-fast CDN for developers". Include either of the following in your html:
< script src =" //cdn.jsdelivr.net/npm/phaser@4.2.1/dist/phaser.js " > </ script >
< script src =" //cdn.jsdelivr.net/npm/phaser@4.2.1/dist/phaser.min.js " > </ script >
It is also available from Cloudflare's cdnjs :
< script src =" https://cdnjs.cloudflare.com/ajax/libs/phaser/4.2.1/phaser.js " > </ script >
< script src =" https://cdnjs.cloudflare.com/ajax/libs/phaser/4.2.1/phaser.min.js " > </ script >
Create Phaser Game App
The easiest way to get started quickly with Phaser is our create-phaser-game
app. This CLI tool presents an interactive selection of official project templates and demo games. Issue the command, answer some questions and the app will download and configure the right package for you.
npm create @phaserjs/game@latest
npx @phaserjs/create-game@latest
yarn create @phaserjs/game
pnpm create @phaserjs/game@latest
bun create @phaserjs/game@latest
We support Vue.js, React, Angular, Next.js, SolidJS, Svelte and Remix with Vite, Rollup, Parcel, Webpack, ESBuild, Import Map and Bun. Most come in both JavaScript and TypeScript versions.
View the create game app tutorial .
How Big is Phaser?
Don't be alarmed if you look at phaser.js
and see a file over 8 MB. Over 84% of that is inline documentation - JSDoc comments, type annotations, and detailed method descriptions that power the TypeScript definitions and API docs. It's there for your IDE, not for your players.
The minified build, phaser.min.js
, strips all of that out and comes in at 345 KB with standard gzip web server compression. This is the full version, with every feature included, but is still smaller than most texture images. You can reduce it further still by tweaking the build settings to exclude features your game doesn't need.
Build
Raw Size
Compressed (gzip)
phaser.js
(with docs)
8.23 MB
phaser.min.js
(full)
1.29 MB
345 KB
phaser-arcade.min.js
1.18 MB
313 KB
Why Phaser?
Battle-tested - Over a decade of active development. Tens of thousands of games shipped. A huge community of developers who've seen it all.
Truly cross-platform - One codebase runs on desktop browsers, mobile browsers, and can be wrapped for native app stores, Steam, YouTube Playables, Discord Activities, and more.
Developer-friendly API - Scene-based architecture, a comprehensive loader, built-in physics (Arcade and Matter.js), animation system, input handling, cameras, tilemaps, particles, tweens, and much more - all with clear, consistent APIs.
Framework agnostic - Works with React, Vue, Angular, Svelte, or plain JavaScript and TypeScript. Use whatever tools you prefer.
Massive ecosystem - Over 2,000 code examples. Extensive API documentation. Active Discord and forums. First-class TypeScript definitions.
AI-ready - Phaser's API is well understood by every major frontier LLM. This repository includes a comprehensive set of AI agent skills that give coding agents deep knowledge of every Phaser subsystem, making it the ideal framework for AI-assisted game development.
What's New in Phaser 4
Phaser 4 is a major release built on a brand-new WebGL renderer. The entire rendering pipeline from v3 has been replaced with a modern, node-based architecture that manages WebGL state properly, handles context loss gracefully, and is significantly faster. If you've built games with Phaser 3, the public API is mostly familiar - but under the hood, everything has changed for the better.
Here are the headline features. For the full picture, see the v4.0 Changelog and Migration Guide .
New Render Node Architecture
The v3 pipeline system has been replaced with a clean, node-based renderer. Each render node handles a single task, WebGL state is fully managed, and context restoration is built in. The result is a renderer that's faster, more reliable, and much easier to extend with custom rendering logic. Quads now use index buffers, reducing vertex upload costs by a third. Multi-texture batching is smarter, avoiding unnecessary batch breaks on mobile. And the whole system uses just-in-time rendering - nothing hits the GPU until it absolutely has to.
Unified Filter System
FX and Masks from v3 have been unified into a single, powerful Filter system. Filters can be applied to any game object or camera - no more restrictions on which objects support effects. Every filter takes an input image and produces an output, usually via a single shader, so they're all mutually compatible.
v4 ships with a huge library of built-in filters: Blur, Glow, Shadow, Pixelate, ColorMatrix, Bloom, Vignette, Wipe, and many more. New additions include ImageLight for realistic image-based lighting, Blocky for pixel-art-friendly pixelation, GradientMap for palette-swap effects, Quantize for retro dithered palettes, Key for chroma keying, NormalTools for normal map manipulation, and Blend which brings all 27 Canvas blend modes to WebGL.
Masks are now a filter too, more powerful than ever. A Container
full of filtered, masked objects can itself be used as a mask source.
SpriteGPULayer - Render a Million Sprites
SpriteGPULayer
is a new game object designed to render massive numbers of sprites. Where standard Phaser rendering handles tens of thousands of sprites comfortably, SpriteGPULayer handles a million or more , up to 100x faster.
It works by storing all member data in a static GPU buffer and rendering everything in a single draw call, skipping the per-frame CPU-to-GPU upload that's normally the main bottleneck. Members aren't just static, either - each one supports GPU-driven animations on position, rotation, scale, alpha, tint, and frame, with a full set of easing functions. Per-member scroll factors enable parallax backgrounds, and non-looping mode supports one-off particle effects. It's perfect for bringing complex, animated backgrounds to life without touching your frame budget.
TilemapGPULayer - Render Millions of Tiles
TilemapGPULayer
renders an entire tilemap layer as a single quad. The shader cost is per-pixel, not per-tile, so it can display up to 4096 x 4096 tiles with no performance penalty for tile count. It also produces perfect texture filtering across tile boundaries - no seams, no bleeding. If you need large maps on screen at once, especially on mobile, this is the way to go.
Overhauled Tint System
Tint has been reworked with color and mode as separate concerns. Six tint modes are available: MULTIPLY
, FILL
, ADD
, SCREEN
, OVERLAY
, and HARD_LIGHT
. The new setTintMode()
method gives you explicit control, and BitmapText tinting finally works correctly.
New Game Objects
Gradient - Render linear, radial, conic, and bilinear color gradients with dithering support, powered by the new ColorBand
and ColorRamp
classes.
Noise, NoiseCell (2D/3D/4D), NoiseSimplex (2D/3D) - Generate and animate cellular noise, simplex noise, and random static on the GPU, with normal map output for use in lighting and effects.
CaptureFrame - Snapshot the current framebuffer mid-render for post-processing tricks.
Stamp - Render a camera-independent quad, useful for DynamicTexture operations.
Improved Lighting
Lighting is now as simple as sprite.setLighting(true)
- no pipeline juggling required. Objects can cast self-shadows based on their own texture, lights have an explicit z
height value, and lighting works across most game objects including BitmapText, Particles, TileSprite, and both tilemap layer types.
Shader and TileSprite Improvements
The Shader
game object has been rewritten with a cleaner config-based API ( ShaderQuadConfig
), and GLSL loading now uses standard #pragma
directives that work with syntax checkers. TileSprite
has been rebuilt with a new shader that supports texture atlas frames and tile rotation - no more whole-texture-only limitation.
AI-Assisted Game Development
Phaser has been part of the training data for every major frontier LLM. Models from Anthropic, OpenAI, Google, and others understand the Phaser API deeply and can generate game code, debug rendering issues, set up physics, and build scene structures out of the box. Tools like Claude Code, Cursor, Codex, Antigravity, and GitHub Copilot can scaffold entire Phaser games and implement features from natural language descriptions.
AI Agent Skills
This repository includes a comprehensive set of AI agent skills covering every major Phaser subsystem - scenes, physics, input, animations, tilemaps, tweens, particles, cameras, and much more. Point your AI coding agent at the skills/
folder and it will understand Phaser 4's architecture, APIs, patterns, and gotchas in depth. Tell it to create a game and it will know the right way to structure scenes, load assets, set up physics, and handle input - all using idiomatic Phaser 4 code.
The skills ship in the npm package, so once Phaser is installed they're in node_modules/phaser/skills/
. Start with the phaser4-core skill, which routes your agent to the right skill for each task. The skills index lists them all and says how to install them in Claude Code. Each skill is checked against the version of Phaser it ships with.
Phaser TypeScript Definitions
Full TypeScript definitions can be found inside the types folder . They are also referenced in the types
entry in package.json
, meaning modern editors such as VSCode will detect them automatically.
Depending on your project, you may need to add the following to your tsconfig.json
file:
"lib" : [ " es6 " , " dom " , " dom.iterable " , " scripthost " ],
"typeRoots" : [ " ./node_modules/phaser/types " ],
"types" : [ " Phaser " ]
API Documentation
Read our full API Documentation at https://docs.phaser.io/ . Use the links at the top of the page to navigate the namespaces, classes, events and Game Objects and al
