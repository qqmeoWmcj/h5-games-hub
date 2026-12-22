# GitHub - mrdoob/three.js: JavaScript 3D Library. · GitHub

- **原外链**: https://github.com/mrdoob/three.js
- **来源类型**: github
- **关联书签作者**: 未知
- **关联推文**: https://x.com/double_burger_2/status/2128762823241277481
- **推文摘录**: 
- **页面简介**: JavaScript 3D Library. Contribute to mrdoob/three.js development by creating an account on GitHub.
- **抓取时间**: 2026-12-06T00:07:26.433Z

## 提取正文 / README 节选

GitHub - mrdoob/three.js: JavaScript 3D Library. · GitHub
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
dev
Branches Tags
Go to file
Code Open more actions menu
Latest commit
History
48,796 Commits
48,796 Commits
Folders and files
Name Name Last commit message
Last commit date
.github
.github
build
build
devtools
devtools
docs
docs
editor
editor
examples
examples
files
files
manual
manual
src
src
test
test
tsl
tsl
utils
utils
.editorconfig
.editorconfig
.gitattributes
.gitattributes
.gitignore
.gitignore
AGENTS.md
AGENTS.md
LICENSE
LICENSE
README.md
README.md
SECURITY.md
SECURITY.md
eslint.config.js
eslint.config.js
icon.png
icon.png
llms.txt
llms.txt
package-lock.json
package-lock.json
package.json
package.json
View all files
Repository files navigation
three.js
JavaScript 3D library
The aim of the project is to create an easy-to-use, lightweight, cross-browser, general-purpose 3D library. The current builds only include WebGL and WebGPU renderers but SVG and CSS3D renderers are also available as addons.
Examples —
Docs —
Manual —
Wiki —
Migrating —
Questions —
Forum —
Discord
Usage
This code creates a scene, a camera, and a geometric cube, and it adds the cube to the scene. It then creates a WebGL
renderer for the scene and camera, and it adds that viewport to the document.body
element. Finally, it animates the cube within the scene for the camera.
import * as THREE from 'three' ;
const width = window . innerWidth , height = window . innerHeight ;
// init
const camera = new THREE . PerspectiveCamera ( 70 , width / height , 0.01 , 10 ) ;
camera . position . z = 1 ;
const scene = new THREE . Scene ( ) ;
const geometry = new THREE . BoxGeometry ( 0.2 , 0.2 , 0.2 ) ;
const material = new THREE . MeshNormalMaterial ( ) ;
const mesh = new THREE . Mesh ( geometry , material ) ;
scene . add ( mesh ) ;
const renderer = new THREE . WebGLRenderer ( { antialias : true } ) ;
renderer . setSize ( width , height ) ;
renderer . setAnimationLoop ( animate ) ;
document . body . appendChild ( renderer . domElement ) ;
// animation
function animate ( time ) {
mesh . rotation . x = time / 2000 ;
mesh . rotation . y = time / 1000 ;
renderer . render ( scene , camera ) ;
If everything goes well, you should see this .
Cloning this repository
Cloning the repo with all its history results in a ~2 GB download. If you don't need the whole history you can use the depth
parameter to significantly reduce download size.
git clone --depth=1 https://github.com/mrdoob/three.js.git
Change log
Releases
About
JavaScript 3D Library.
threejs.org/
Topics
3d augmented-reality canvas html5 javascript svg virtual-reality webaudio webgl webgl2 webgpu webxr
Resources
Readme
MIT license
Code of conduct
Code of conduct
Contributing
Contributing
Security policy
Security policy
Activity
Stars
120.4k stars
Watchers
2.5k watching
Forks
37.2k forks
Report repository
Releases
Sponsor this project
Used by
Contributors
Languages
You can’t perform that action at this time.
