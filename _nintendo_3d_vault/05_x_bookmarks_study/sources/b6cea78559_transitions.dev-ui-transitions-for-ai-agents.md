# Transitions.dev: UI transitions for AI agents

- **原外链**: https://transitions.dev/
- **来源类型**: webpage
- **关联书签作者**: 未知
- **关联推文**: https://x.com/double_burger_2/status/2127239413810000052
- **推文摘录**: 
- **页面简介**: Collection of the most essential UI transitions for web apps. Copy and paste them, or use them with your coding agent via the skill.
- **抓取时间**: 2026-12-06T00:10:04.880Z

## 提取正文 / README 节选

Transitions.dev: UI transitions for AI agents
Skip to content
Search
Get Pro
Sign in
Appearance
System
Feedback
Support
Feedback
Send feedback
Appearance
Light
Dark
System
Used by designers and engineers at
Library includes 48+ crafted transitions, ready to drop into your project.
All
Essential
AI Agents
Effects
Texts
Pro
Browse all
Animate
Card resize
Smooth card resize transition
Remix
6 5 . 7 8
Animate
Number pop-in
Digits swap on a 3D drum with a bounce
Remix
Animate
Notification badge
Diagonal slide with spring pop-in
Remix
Transaction processing...
Animate
Text states swap
Text swap transition with blur
Remix
Toggle menu
Menu dropdown
Origin-aware open / close transition
Remix
Animate
Confetti burst
Physics confetti lands on the button
Pro only
Toggle modal
Modal open/close
Modal transition with scale
Remix
Toggle panel
Panel reveal
Panel open / close transition
Remix
Gooey plus menu
Liquid split into a fan of actions
Pro only
Ethereum
ETH
Avalanche
AVAX
BNB
BNB
$10
25%
50%
Max
$66.11 available
Page side-by-side
Forward / back page transition
Remix
Animate
Icon swap
Scale and blur icon swap
Remix
Animate
Success check
Succes check with blur and rotate
Remix
Avatar group hover
Distance-falloff lift with bouncy return
Remix
Card stack hover
Stack fans out with a spring on hover
Pro only
Please enter a valid email.
Animate
Error state shake
Cubic-bezier shake on error
Remix
How do transitions work?
Search
Reset text
Input clear with dissolve
Clear with per-word dissolve
Remix
Jane Cooper
[email&#160;protected]
Animate
Skeleton loader and reveal
Pulse to content cross-fade
Remix
Pull request opened
Review requested from 3 teammates
Animate
Texts reveal
Two lines rise with offset stagger
Remix
Plan
Debug
Ask
Tabs sliding
Pill indicator follows the active tab
Remix
Drag & drop
it here
Drag & drop with physics
Zone morphs into the image
Pro only
Planning next moves
Play
Shimmer text
Masked gradient sweep across text
Remix
Play
Organic shimmer
Wavy shimmer with edge glow
Pro only
Copy
Share
More
Tooltip open/close
Delayed in, travels, instant out
Remix
Credit
VISA
John Smith
4111 - 1111 - 1111 - 1111
3D tilt
3D pointer tilt with cursor glare
Remix
Dropdown menu morph
Button morphs into a menu surface
Remix
Appearance
Accordion
Grid-rows height with chevron morph
Remix
Toggle
Toast open/close
Rises in with fade, blur and scale
Remix
Like
Like button
Heart fills and bursts particles
Remix
Image open tilt
Zoom with 3D tilt and bend
Pro only
Learn more
Learn more hover
Chevron shifts and opens on hover
Remix
Notify me
Checkbox check
Check draws on with a stroke path
Remix
Build demo page
8 subtasks
Animate
Spinner to check morph
Spinner pops into a drawn check
Pro only
Animate
Spinning counter
Digits roll on a 3D drum to the value
Remix
1,284
Animate
Number subtle change
Changed digits cross-fade in place
Remix
Toggle
Thumb slides with a double bounce
Remix
Pro
Pro gradient text
Colour washes orbit the letters
Pro only
Delete with smoky dissolve
Image shreds and falls into smoke
Pro only
Setting up a workplace Setting up a workplace
Play
Thinking states
Status line shimmers, then swaps to the next
Remix
Two things could explain the lag: the blur is re-running every frame, or the mask is forcing a repaint. Worth separating them before picking a fix.
Animating mask-position never composites — it repaints the element. And the element being repainted sits inside a displacement chain, so the whole filter re-executes on the CPU each frame. That compounds: it isn't one cost, it's the repaint feeding the filter.
So the fix isn't tuning the blur radius. The animated property has to leave the paint path entirely. If the field is painted statically and covered by a same-coloured curtain, translating the curtain is visually identical to masking — and transform composites.
One trade-off: the waves travel with the band instead of rippling through noise fixed in space. In motion, near-indistinguishable.
Play
Reasoning stream
Agent reasoning scrolls by two lines
Remix
Animating mask-position never composites — it repaints the element. And the element being repainted sits inside a displacement chain, so the whole filter re-executes on the CPU each frame. That compounds: it isn't one cost, it's the repaint feeding the filter.
Animate
Streaming text
Words resolve through a soft cross-blur
Remix
Matrix dot loader
16-dot matrix pulses in four patterns
Remix
Add banner
Banner stacking
Banners stack like toasts, three deep
Remix
Play
Image generation placeholder
Dot noise wakes, then resolves into the image
Pro only
Get Pro
Get Pro button
Pro gradient glows in from the pill&rsquo;s rim
Pro only
To-do reorder
Drag a row and the list opens a slot
Remix
3 Medium
Magnetic slider
Release and the thumb flies to the nearest stop
Remix
Icon morph
Ghost button whose icon morphs on click
Pro only
Community components people build with the Builder.
See more
Transitions Motion Agent scans your codebase, scores its motion and fixes it as pull requests.
Learn more
A motion score for every codebase
One command scores your motion 0 to 100, every finding mapped to the recipe that fixes it. Local and deterministic: no AI, no account.
$ npx transitions-agent
Scanning 142 files in ./src
Motion score 64 / 100 (needs work)
Modal.tsx:24 modal pops in with no transition
recipe: modal open/close
Tooltip.tsx:41 tooltip appears with no transition
recipe: tooltip open/close
nav.css:118 hover snaps, no transition on base
recipe: learn more hover
app.css:203 transition: all animates layout
fix: name the properties
Toast.tsx:12 hardcoded 0.3s, no motion token
fix: --duration-quick
global.css:9 no prefers-reduced-motion guard
fix: reduced-motion guard
6 findings, 2 major. Run fix to see the diffs.
Fixes as diffs, then a pull request
Polish keeps diffs small. Revamp rewrites motion with the real recipe. Nothing lands without your yes.
src/components/Modal.tsx
.modal {
- transition: all 0.3s;
+ transition:
+ opacity var(--duration-quick) var(--ease-out),
+ transform var(--duration-quick) var(--ease-out);
+@media (prefers-reduced-motion: reduce) {
+ .modal { transition: none; }
Apply 3 fixes? (y/n)
A score gate on every pull request
The Action scores every pull request and can block merges when motion quality drops.
transitions-agent
bot
commented 2 minutes ago
Motion score 64 &rarr; 91
&#10003; Passes min-score: "75"
3 elements fixed, 0 ship without transitions
Sponsors
For UI animation craft, I highly recommend Emil Kowalski&rsquo;s course .
Jakub Antalik, creator of Transitions.dev
Take the course
You can tell when an interface feels right. Invisible Details is about the small decisions behind that.
Learn more
Interested in sponsorship or partnership? Get in touch.
Created by Jakub Antalik
Add a skill
Name
Instructions
Upload .md
0 / 20,000
Delete
Cancel
Save skill
Libraries
Preinstalled from libraries.dev, free tier. Import them in React components; the ones you add are explained to the agent.
CSS
React
