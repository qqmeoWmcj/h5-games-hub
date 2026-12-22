# ThinkUI — UI references for your coding agent, over MCP

- **原外链**: https://thinkui.xyz/
- **来源类型**: webpage
- **关联书签作者**: @Dionisselamii
- **关联推文**: https://x.com/Dionisselamii/status/2126253798230224990
- **推文摘录**: 5 skills that force AI to design like a human: 1. Anti UI Slop uizze.com 2. ThinkUI thinkui.xyz 3. Taste Skill github.com/Leonxlnx/taste 
- **页面简介**: ThinkUI is an MCP server that gives your coding agent real interface references: screens, flows, ready-made components, fonts and animated icons.
- **抓取时间**: 2026-12-05T23:51:12.571Z

## 提取正文 / README 节选

ThinkUI — UI references for your coding agent, over MCP
Skip to content
Your agent’s UI stops looking vibecoded.
ThinkUI gives Claude Code, Cursor and any MCP client real screens from live products
to build from, with the source attached. Same prompt, a design that doesn’t look generic.
Start 3-day free trial
Try free, no card
See pricing
3-day free trial, cancel before day 3 and pay nothing. Or 12 free calls, no card.
Prompt “Build a SaaS analytics dashboard for a subscription business.”
Without
With ThinkUI
Same prompt. Same agent. With ThinkUI. Left is what the agent builds from guesswork. Right is built from real references.
Works with
Claude Code
Cursor
Claude Desktop
VS Code
Windsurf
Zed
1,565 real screenshots
277 products covered
3,802 ready-made components
1,698 animated icons
1,114 written design references
119 fonts, icon sets and systems
Measured from the library this server serves, not projections. Ask the server for
corpus_stats and it reports the same numbers.
$7.99 /month was $9.99
Monthly. Unlimited tool calls, all five tools, cancel any time.
Start 3-day free trial
Try free, no card
Lifetime: $152 once
&middot;
See all plans
What your agent gets
Ask how a paywall explains its free trial. ThinkUI shows your agent how real products do it.
See example responses
Screens and flows
Real interface examples, recorded flows and the projects they came from.
HTML & CSS components
Markup and styles for buttons, inputs and loaders, with licence details.
Animated SVG icons
Paste the SVG as-is. No JavaScript runtime or icon font needed.
Fonts, icons & systems
Typefaces, icon sets and design systems, with source and maintenance details.
Reference results explain why they matched. Component searches say when nothing fits.
Three steps, once.
Connect it
Paste one block into your agent's MCP config. No keys to rotate daily, no build step, nothing installed into
your project.
Ask in plain language
“Design the onboarding screen for a budgeting app.” The agent reaches for references instead of inventing
them.
Build from something real
You get screens to follow, components to paste and assets to ship, with a trail back to where each came
from.
One block of config.
ThinkUI runs as a hosted MCP server: your agent connects to one URL and sends your key in the
request header. Add it to Claude Code, Claude Desktop, Cursor, VS Code, Windsurf, Zed or any framework
with an MCP client. Nothing to install, nothing to keep running.
Then ask your agent something you would normally answer by opening ten apps.
Full quickstart
mcp.json
Copy
"mcpServers" : {
"thinkui" : {
"url" : "https://thinkui.xyz/mcp" ,
"headers" : { "Authorization" : "Bearer <YOUR_KEY>" }
Replace <YOUR_KEY> with the key from your account page. The server rejects the literal text.
Same prompt, different result.
Every pair is the same app and the same words. The only change is whether the agent had real references.
Prompt “Build a landing page hero for an invoicing app for freelancers.”
Without
With ThinkUI
Landing page
Prompt “Build an account settings page for an invoicing app.”
Without
With ThinkUI
Settings page
Prompt “Build a pricing page with three plans for an invoicing app.”
Without
With ThinkUI
Pricing page
The ones people ask before connecting it.
What is MCP?
The Model Context Protocol is the standard way an AI coding agent connects to an outside tool. You add a
server to your agent's config once, and its tools become available in every conversation you have in that
client.
Which clients does it work with?
Any client that speaks MCP: Claude Code, Claude Desktop, Cursor, VS Code, Windsurf, Zed, and
agent frameworks with an MCP client. The config block is the same everywhere.
Does anything about my project get sent anywhere?
No. Your agent sends ThinkUI a design question and gets an answer from ThinkUI's own reference
library. Your code, files and repository are never sent, and the server cannot reach them.
What happens when it does not know something?
find_ui_elements returns no component and lists the categories that do exist.
find_ui_references returns its nearest match and shows why it matched, so a weak hit is
visible as a weak hit instead of passing for an answer.
Can I use what it returns in commercial work?
Components, icons and materials are MIT and yours to ship. Screenshots are mixed:
428 of 1,565 are permissively licensed and the rest are study-only, marked
do not ship in the result that returns them. Every result names its source and
its licence, so you can tell which is which before you use it.
How do I cancel?
From the billing portal in your account. Cancelling stops the next charge and your
key keeps working until the end of the period you paid for. Partial periods are not
refunded; if the server returns nothing useful in your first week, write to us and we
refund that month.
Stop describing interfaces to your agent. Show it some.
Connect ThinkUI and give it something real to work from.
Start 3-day free trial
Try free, no card
3-day free trial, cancel before day 3 and pay nothing. Or 12 free calls, no card.
