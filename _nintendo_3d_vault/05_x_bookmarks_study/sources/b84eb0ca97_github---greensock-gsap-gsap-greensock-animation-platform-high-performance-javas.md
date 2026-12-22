# GitHub - greensock/GSAP: GSAP (GreenSock Animation Platform): high-performance JavaScript animation for anything JavaScript can touch. 100% free, including every plugin. · GitHub

- **原外链**: https://github.com/greensock/GSAP
- **来源类型**: github
- **关联书签作者**: 未知
- **关联推文**: https://x.com/kaijucode/status/2128529556478771672
- **推文摘录**: 
- **页面简介**: GSAP (GreenSock Animation Platform): high-performance JavaScript animation for anything JavaScript can touch. 100% free, including every plugin. - greensock/GSAP
- **抓取时间**: 2026-12-06T00:06:17.246Z

## 提取正文 / README 节选

GitHub - greensock/GSAP: GSAP (GreenSock Animation Platform): high-performance JavaScript animation for anything JavaScript can touch. 100% free, including every plugin. · GitHub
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
189 Commits
189 Commits
Folders and files
Name Name Last commit message
Last commit date
dist
dist
esm
esm
src
src
types
types
.gitignore
.gitignore
README.md
README.md
SECURITY.md
SECURITY.md
package.json
package.json
View all files
Repository files navigation
GSAP (GreenSock Animation Platform)
GSAP is a 100% free framework-agnostic JavaScript animation library that turns developers into animation superheroes. Build high-performance animations that work in every major browser. Animate CSS, SVG, canvas, React, Vue, WebGL, colors, strings, motion paths, generic objects... anything JavaScript can touch! GSAP's ScrollTrigger plugin delivers jaw-dropping scroll-based animations with minimal code. gsap.matchMedia() makes building responsive, accessibility-friendly animations a breeze.
No other library delivers such advanced sequencing, reliability, and tight control while solving real-world problems on over 12 million sites. GSAP works around countless browser inconsistencies; your animations just work . At its core, GSAP is a high-speed property manipulator, updating values over time with extreme accuracy.
GSAP is completely flexible; sprinkle it wherever you want. Zero dependencies.
There are many optional plugins and easing functions for achieving advanced effects easily like scrolling , morphing , text splitting , animating along a motion path or FLIP animations. There's even a handy Observer for normalizing event detection across browsers/devices.
GSAP is FREE!
Thanks to Webflow , GSAP is now 100% FREE including ALL of the bonus plugins like SplitText , MorphSVG , and all the others that were exclusively available to Club GSAP members. That's right - the entire GSAP toolset is FREE, even for commercial use! 🤯 Read more here
Get Started
Docs & Installation
View the full documentation here , including an installation guide .
CDN
< script src =" https://cdn.jsdelivr.net/npm/gsap@3.15/dist/gsap.min.js " > </ script >
See JSDelivr's dedicated GSAP page for quick CDN links to the core files/plugins. There are more installation instructions at gsap.com.
Every major ad network excludes GSAP from file size calculations and most have it on their own CDNs, so contact them for the appropriate URL(s).
NPM
See the guide to using GSAP via NPM here .
npm install gsap
GSAP's core can animate almost anything including CSS and attributes, plus it includes all of the utility methods like interpolate() , mapRange() , most of the eases , and it can do snapping and modifiers.
// typical import
import gsap from "gsap" ;
// get other plugins:
import ScrollTrigger from "gsap/ScrollTrigger" ;
import Flip from "gsap/Flip" ;
import Draggable from "gsap/Draggable" ;
// or all tools are exported from the "all" file:
import { gsap , ScrollTrigger , Draggable , MotionPathPlugin } from "gsap/all" ;
// don't forget to register plugins
gsap . registerPlugin ( ScrollTrigger , Draggable , Flip , MotionPathPlugin ) ;
The NPM files are ES modules, but there's also a /dist/ directory with UMD files for extra compatibility.
ScrollTrigger & ScrollSmoother
If you're looking for scroll-driven animations, GSAP's ScrollTrigger plugin is the standard. There's a companion ScrollSmoother as well.
Using React?
There's a @gsap/react package that exposes a useGSAP()
hook which is a drop-in replacement for useEffect()
/ useLayoutEffect()
, automating cleanup tasks. Please read the React guide for details.
Resources
gsap.com
Getting started guide
Docs
Demos & starter templates
Community forums
Ease Visualizer
Showcase
YouTube Channel
Cheat sheet
Webflow
Need help?
Ask in the friendly GSAP forums . Or share your knowledge and help someone else - it's a great way to sharpen your skills! Report any bugs there too (or file an issue here if you prefer).
License
GreenSock's standard "no charge" license can be viewed at https://gsap.com/standard-license .
Copyright (c) 2008-2026, GreenSock. All rights reserved.
About
GSAP (GreenSock Animation Platform): high-performance JavaScript animation for anything JavaScript can touch. 100% free, including every plugin.
gsap.com
Topics
animation canvas gsap javascript javascript-library react scroll scrolltrigger spring svg web-animations
Resources
Readme
Security policy
Security policy
Activity
Custom properties
Stars
31.9k stars
Watchers
438 watching
Forks
2.5k forks
Report repository
Releases
Packages
Used by
Contributors
Languages
You can’t perform that action at this time.
