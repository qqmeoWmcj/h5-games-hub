# GitHub - dimforge/rapier: 2D and 3D physics engines focused on performance. · GitHub

- **原外链**: https://github.com/dimforge/rapier
- **来源类型**: github
- **关联书签作者**: 未知
- **关联推文**: https://x.com/double_burger_2/status/2128762823241277481
- **推文摘录**: 
- **页面简介**: 2D and 3D physics engines focused on performance. Contribute to dimforge/rapier development by creating an account on GitHub.
- **抓取时间**: 2026-12-06T00:08:04.377Z

## 提取正文 / README 节选

GitHub - dimforge/rapier: 2D and 3D physics engines focused on performance. · GitHub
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
1,389 Commits
1,389 Commits
Folders and files
Name Name Last commit message
Last commit date
.cargo
.cargo
.github
.github
.run
.run
assets
assets
bindings
bindings
crates
crates
examples2d
examples2d
examples3d-f64
examples3d-f64
examples3d
examples3d
src
src
src_testbed
src_testbed
website
website
.gitattributes
.gitattributes
.gitignore
.gitignore
.typos.toml
.typos.toml
ARCHITECTURE.md
ARCHITECTURE.md
CHANGELOG.md
CHANGELOG.md
CODE_OF_CONDUCT.md
CODE_OF_CONDUCT.md
CONTRIBUTING.md
CONTRIBUTING.md
Cargo.toml
Cargo.toml
LICENSE
LICENSE
README.md
README.md
publish.sh
publish.sh
run-ci-checks.sh
run-ci-checks.sh
rustfmt.toml
rustfmt.toml
View all files
Repository files navigation
Website | Documentation
2D and 3D physics engines
for the Rust programming language.
What is Rapier?
Rapier is a set of 2D and 3D physics engines for games, animation, and robotics. These crates
are rapier2d
, rapier3d
, rapier2d-f64
, and rapier3d-f64
. They are written with the Rust
programming language, by the Dimforge organization. It is forever free
and open-source!
Getting started
The easiest way to get started with Rapier is to:
Read the user-guides .
Play with the examples: cargo run --release --bin all_examples2
and cargo run --release --bin all_examples3
The examples of every language and integration are listed below .
Don't hesitate to ask for help on Discord , or by opening an issue on GitHub.
Examples
Variant
Examples
User-guide snippets
Rust
examples2d/
, examples3d/
, examples3d-f64/
2D , 3D
bindings/c/examples/
, testbed scenes in bindings/c/testbed/examples2d/
and bindings/c/testbed/examples3d/
2D , 3D
JavaScript
testbed demos in bindings/typescript/testbed2d/src/demos/
and bindings/typescript/testbed3d/src/demos/
2D , 3D
Python
bindings/python/examples/
, testbed scenes in bindings/python/rapier-testbed/rapier_testbed/examples3/
Bevy plugin
bindings/bevy_rapier/bevy_rapier2d/examples/
and bindings/bevy_rapier/bevy_rapier3d/examples/
2D , 3D
The user-guide snippets are the code shown in the user guide : they are compiled (and, for
C and Python, run) to make sure the guide stays up to date. The bindings and the Bevy plugin live in the
bindings/
directory.
Performance
SIMD-batched constraint solving and contact processing are always on: the
solver processes 4 contact manifolds per instruction, falling back to scalar
code on targets without SIMD support. For performance-sensitive applications,
also enable:
parallel
— multithreading of the whole physics step (broad phase,
narrow phase, solver) through rayon. On CPUs with heterogeneous cores
(Apple silicon, Intel hybrid), also call
PhysicsPipeline::set_dedicated_thread_pool(None)
to run the step on a
pool sized to the performance cores only: the solver's barrier-paced stages
otherwise run at the speed of the slowest (efficiency) core.
rapier3d = { version = " * " , features = [ " parallel " ] }
C and C++ bindings
See bindings/c/README.md
for the C ABI, C++ ownership helpers, native build instructions,
and Unity/Unreal integration guidance. The bindings cover 2D/3D and f32/f64, including soft bodies.
Python bindings
The Python bindings ship as a single package, rapier3d
, wrapping the 3D engine with 32-bit floats (there
are no 2D or f64 Python bindings yet). See bindings/python/README.md
for how to build the bindings,
the docs, and the testbed from a checkout, bindings/python/docs/
for the API documentation, and the
user guide for its Python version.
AI coding disclaimer and policy
AI coding is extensively used for the implementation and maintenance of the following crates: mjcf-rs
rapier3d-mjcf
, as well as the Python bindings ( bindings/python/rapier-py*
), including their tests, examples, and docs.
We actively use AI assistance (with human reviews) for the following tasks:
Documentation generation.
Changelogs generation.
Tests generation.
CI configuration and scripts.
We accept contributions involving AI coding as long as:
They are verified to work properly by a human.
The code quality is up to human-written code standards.
Include non-regression tests whenever applicable (which itself can be AI-generated).
Resources and discussions
Dimforge : See all the open-source projects we are working on! Follow our announcements
on our blog .
User guide : Learn to use Rapier in your project by reading the official User Guides.
Discord : Come chat with us, get help, suggest features, on Discord!
NPM packages : Check out our NPM packages for Rapier, if you need to
use it with JavaScript/Typescript.
Please make sure to familiarize yourself with our Code of Conduct
and our Contribution Guidelines before contributing or participating in
discussions with the community.
About
2D and 3D physics engines focused on performance.
rapier.rs
Resources
Readme
Apache-2.0 license
Code of conduct
Code of conduct
Contributing
Contributing
Activity
Custom properties
Stars
6.2k stars
Watchers
54 watching
Forks
461 forks
Report repository
Releases
Sponsor this project
Packages
Contributors
Languages
You can’t perform that action at this time.
