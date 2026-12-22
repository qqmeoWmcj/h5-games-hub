# google-labs-code/design.md (★29551)

- **原外链**: https://github.com/google-labs-code/design.md/blob/main/docs/spec.md
- **来源类型**: github
- **关联书签作者**: 未知
- **关联推文**: https://x.com/67bruh67/status/2128790162385895889
- **推文摘录**: 
- **页面简介**: A format specification for describing a visual identity to coding agents. DESIGN.md gives agents a persistent, structured understanding of a design system.
- **抓取时间**: 2026-12-06T00:00:15.305Z

## 提取正文 / README 节选

### 文件: `docs/spec.md`

<!-- Generated from spec.mdx + spec-config.ts | version: alpha -->
<!-- Do not edit directly. Run `bun run spec:gen` to regenerate. -->

# DESIGN.md Format

DESIGN.md is a self-contained, plain-text representation of a design system. It defines the visual identity of a brand and product, thereby ensuring that these stylistic choices can be followed across design sessions and between different AI agents and tools.  As a human-readable, open-format document, it serves as a living source of truth that both humans and AI can understand and refine.

A DESIGN.md file contains two parts: human-readable markdown prose and machine-readable YAML design tokens. The markdown body sections provide human-readable design rationale and guidance. Prose may use descriptive color names (e.g., "Midnight Forest Green") that correspond to systematic token names (e.g., `primary`). The tokens are the normative values; the prose provides context for how to apply them.

# Design Tokens

DESIGN.md may embed design tokens in a structured format. The system that we use to describe design tokens is inspired by the
[Design Token JSON spec](https://www.designtokens.org/tr/2025.10/format/#abstract). Specifically, we adopt the concept of typed token groups (colors, typography, spacing) and the `{path.to.token}` reference syntax for cross-referencing values.

These tokens are easily converted from or to `tokens.json`, Figma variables, and Tailwind theme configs.

Design tokens may be embedded into `DESIGN.md` in two ways:

1. **YAML Front Matter:** Placed at the beginning of the file. The front matter block must begin with a line containing exactly `---` and end with a line containing exactly `---`.
2. **Interleaved YAML Code Blocks:** Distributed throughout the document as fenced ` ```yaml ` code blocks placed within the relevant markdown section.

Both approaches may be used together in the same document, for example, placing document metadata like `name` and `description` in the front matter, while placing section tokens like `colors` and `typography` in fenced code blocks inside their respective sections. When multiple YAML blocks are present, all blocks are parsed and merged into a single design token tree. Each top-level schema key may be defined at most once across the entire document; defining the same top-level key in multiple blocks is an error.

Front Matter Example:

```yaml
---
version: alpha
name: Daylight Prestige
colors:
  primary: "#1A1C1E"
  secondary: "#6C7278"
  tertiary: "#B8422E"
typography:
  h1:
    fontFamily: Public Sans
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.02em
---
```

Interleaved YAML Code Block Example:

````markdown
---
version: alpha
name: Daylight Prestige
description: Editorial design system with high-contrast neutrals.
---

## Colors

The palette is rooted in high-contrast neutrals and a single accent color.

```yaml
colors:
  primary: "#1A1C1E"
  secondary: "#6C7278"
  tertiary: "#B8422E"
```

## Typography

The typography strategy leverages Public Sans for headlines and narrative.

```yaml
typography:
  h1:
    fontFamily: Public Sans
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.02em
```
````

## Schema

Below is the schema for the design tokens:

```yaml
version: <string>          # optional, current version: "alpha"
name: <string>
description: <string>      # optional
omitted: <string[]|OmittedSection[]> # optional
colors:
  <token-name>: <Color>
  <group-name>:            # optional nested group
    <token-name>: <Color>
typography:
  <token-name>: <Typography>
  <group-name>:            # optional nested group
    <token-name>: <Typography>
rounded:
  <scale-level>: <Dimension>
  <group-name>:            # optional nested group
    <scale-level>: <Dimension>
spacing:
  <scale-level>: <Dimension | number>
  <group-name>:            # optional nested group
    <scale-level>: <Dimension | number>
motion:
  <token-name>: <Motion>
components:
  <component-name>:
    <token-name>: <string|token reference>
```

The `<scale-level>` placeholder represents a named level in a sizing or spacing scale. Common level names include `xs`, `sm`, `md`, `lg`, `xl`, and `full`. Any descriptive string key is valid.

**Color**: A color value is any valid CSS color string. Supported formats include:

- Hex: `#RGB`, `#RGBA`, `#RRGGBB`, `#RRGGBBAA`
- Named colors: `red`, `cornflowerblue`, `transparent`
- Functional: `rgb()`, `rgba()`, `hsl()`, `hsla()`, `hwb()`
- Wide-gamut: `oklch()`, `oklab()`, `lch()`, `lab()`
- Mixing: `color-mix(in srgb, ...)`

All color values are internally converted to sRGB for WCAG contrast checking. The original format is preserved for display and export.

Hex notation (`#RRGGBB`) remains the recommended default for simplicity and broad tooling support.

- `fontFamily` (string)
- `fontSize` (Dimension)
- `fontWeight` (number) - A numeric font weight value (e.g., `400`, `700`). In YAML, this may be expressed as either a bare number or a quoted string; both are equivalent.
- `lineHeight` (Dimension | number) - Accepts either a Dimension (e.g., `24px`, `1.5rem`) or a unitless number (e.g., `1.6`). A unitless number represents a multiplier of the element's `fontSize`, which is the recommended CSS practice.
- `letterSpacing` (Dimension)
- `fontFeature` (string) - configures
  [`font-feature-settings`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-feature-settings).
- `fontVariation` (string) - configures
  [`font-variation-settings`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variation-settings).

**Dimension**: A dimension value is a string with a unit suffix. Valid units are: px, em, rem.

**Duration**: A duration value is a string with a `ms` unit suffix (e.g., `100ms`, `250ms`).

**Motion**: A motion token is an object that maps a purpose-driven motion name to its timing properties:

- `duration` (Duration) - The length of time a transition takes to complete (e.g., `100ms`, `250ms`).
- `delay` (Duration) - The time to wait before a transition starts (e.g., `0ms`, `50ms`).
- `timingFunction` (string) - A CSS easing function such as `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, `steps(...)`, or `cubic-bezier(...)`.

**Omitted**: An array of sections that are intentionally omitted from the design system. This suppresses linter warnings for missing sections (e.g. colors, typography, spacing, rounded, motion, components). Each entry can be:

* A string representing the section name (e.g., `spacing`)
* An object of the form `{ section: string, reason?: string }` mapping a section to a documented reason for its omission:
  ```yaml
  omitted:
    - spacing
    - section: rounded
      reason: "No rounded corners defined in brand book"
  ```

**Grouped Tokens**: Top-level token categories (`colors`, `typography`, `rounded`, and `spacing`) accept optional nested YAML sub-maps to organize tokens into logical groups. Groups are organizational and carry no behavior. Names such as `light`, `dark`, `sm`, and `lg` are examples, not reserved words. Grouped tokens are flattened internally to dot-separated paths (e.g., `<category>.<group-name>.<token-name>`) and can be nested up to 20 levels deep. Mixing flat hyphenated keys (e.g., `colors.primary-light`) and nested grouped keys (e.g., `colors.primary.light`) that produce identical flattened CSS custom property names (`--color-primary-light`) is rejected as an error by the linter, as are duplicate token paths.

**Token References**: A token reference must be wrapped in curly braces, and contain a dot-separated object path to another value in the YAML tree. For most token groups, the reference must point to a primitive value (e.g., `colors.primary-60` or `colors.light.surface`), not a group (e.g., `colors` or `colors.light`). Within the `components` section, references to composite values (e.g., `{typography.label-md}` or `{typography.sm.headline-lg}`) are permitted.

# External References

An external reference in `DESIGN.md` prose is an inline code span whose entire content matches `@<path>[#<fragment>]`. `<path>` uses `/` separators, contains no whitespace, and ends in a file extension. Anything else is ordinary code or prose.

| Text | Reference? |
|---|---|
| `@components/button.html` | Yes |
| `@tokens.json` | Yes |
| `@media`, `@font-face` | No: no file extension |
| `@scope/package` | No: no file extension |
| @components/button.html with no code span | No: avoids trailing punctuation and user mentions |

`#<fragment>` names one part of the target file. A fragment is an opaque name with no whitespace whose meaning depends on the target's file type:

* **Markdown (`.md`, `.markdown`):** A heading, matched by its slug (for example, `@guides/color.md#contrast`).
* **HTML (`.html`, `.htm`):** An element `id`, or a `<!-- COMPONENT: name -->` marker (for example, `@components/button.html#button-primary`).
* **Fallback:** A consumer that does not understand a fragment for a given file type ignores the fragment, uses the whole file, and must not treat the reference as broken.

Key paths in data files, exported names in source files, and named rules in stylesheets are reserved for future versions using the same syntax.

Every reference, both in `DESIGN.md` and in any file it references, resolves from the directory containing `DESIGN.md`, never relative to the file the reference appears in:

```text
DESIGN.md
guides/color.md          contains `@components/card.html`
components/card.html     <- resolves here, not guides/components/card.html
```

The same string names the same file everywhere, keeping the reference graph stable regardless of which file an agent reads from. A leading `/` or any path that resolves outside the `DESIGN.md` directory is an error.

The `broken-ref` rule validates external `@`-references alongside token references:

* A leading `/` or a path that resolves outside the `DESIGN.md` directory is an `error`.
* A missing target file or a missing Markdown or HTML fragment anchor is a `warning`.
* A fragment on any other file type is noted (`info`) without warning.

# Sections

Every `DESIGN.md` follows the same structure. Sections can be omitted if they're not relevant to your project, but those present should appear in the sequence listed below. All sections use `<h2>` (`##`) headings. An optional `<h1>` heading may appear for document titling purposes but is not parsed as a section.

### Section Order

1. **Overview** (also: "Brand & Style")
2. **Colors**
3. **Typography**
4. **Layout** (also: "Layout & Spacing")
5. **Elevation & Depth** (also: "Elevation")
6. **Shapes**
7. **Motion & Micro-interaction** (also: "Motion & Micro-interactions", "Motion")
8. **Voice & Content Strategy**
9. **Components**
10. **Do's and Don'ts**

### Prose and Tokens

## Overview

Also known as "Brand & Style".

This section is a holistic description of a product's look and feel. It defines the brand personality, target audience, and the emotional response the UI should evoke, such as whether it should feel playful or professional, dense or spacious. It serves as foundational context for guiding the agent's high-level stylistic decisions when a specific rule or token isn't explicitly defined.

## Colors

This section defines the color palettes for the design system.

At least the `primary` color palette must be defined (at the top level or within a group), and additional color palettes may be defined as needed.

When there are multiple color palettes, the design system may assign a semantic role for each palette. A common convention is to name the palettes in this order: `primary`, `secondary`, `tertiary`, and `neutral`.

Example:

```markdown
## Colors

The palette is rooted in high-contrast neutrals and a single, evocative accent color.

- **Primary (#1A1C1E):** A deep ink used for headlines and core text to provide
  maximum readability and a sense of permanence.
- **Secondary (#6C7278):** A sophisticated slate used primarily for utilitarian
  elements like borders, captions, and metadata.
- **Tertiary (#B8422E):** A vibrant earthy red as the sole driver for
  interaction, used exclusively for primary actions and critical highlights.
- **Neutral (#F7F5F2):** A warm limestone that serves as the foundation for all
  pages, providing a softer, more organic feel than pure white.
```

### Design Tokens

The `colors` section defines all color design tokens. The color tokens should be derived from the key color palettes defined in the markdown prose. The exact mapping from color palettes to color tokens may follow any consistent naming convention.

It is a
map\<string, Color> (with optional nested group sub-maps), that maps the name or dot-separated group path of the color token to its value.

```yaml
colors:
  primary: "#1A1C1E"
  secondary: "#6C7278"
  tertiary: "#B8422E"
  neutral: "#F7F5F2"
```


---

### 文件: `README.md`

# DESIGN.md

A format specification for describing a visual identity to coding agents. DESIGN.md gives agents a persistent, structured understanding of a design system.

## The Format

A DESIGN.md file combines machine-readable design tokens (YAML front matter or interleaved YAML code blocks) with human-readable design rationale (markdown prose). Tokens give agents exact values. Prose tells them *why* those values exist and how to apply them.

```md
---
name: Heritage
colors:
  primary: "#1A1C1E"
  secondary: "#6C7278"
  tertiary: "#B8422E"
  neutral: "#F7F5F2"
typography:
  h1:
    fontFamily: Public Sans
    fontSize: 3rem
  body-md:
    fontFamily: Public Sans
    fontSize: 1rem
  label-caps:
    fontFamily: Space Grotesk
    fontSize: 0.75rem
rounded:
  sm: 4px
  md: 8px
spacing:
  sm: 8px
  md: 16px
---

## Overview

Architectural Minimalism meets Journalistic Gravitas. The UI evokes a
premium matte finish — a high-end broadsheet or contemporary gallery.

## Colors

The palette is rooted in high-contrast neutrals and a single accent color.

- **Primary (#1A1C1E):** Deep ink for headlines and core text.
- **Secondary (#6C7278):** Sophisticated slate for borders, captions, metadata.
- **Tertiary (#B8422E):** "Boston Clay" — the sole driver for interaction.
- **Neutral (#F7F5F2):** Warm limestone foundation, softer than pure white.
```

An agent that reads this file will produce a UI with deep ink headlines in Public Sans, a warm limestone background, and Boston Clay call-to-action buttons.

## Getting Started

Validate a DESIGN.md against the spec, catch broken token references, check WCAG contrast ratios, and surface structural findings — all as structured JSON that agents can act on.

```bash
npx @google/design.md lint DESIGN.md
```

```json
{
  "findings": [
    {
      "severity": "warning",
      "path": "components.button-primary",
      "message": "textColor (#ffffff) on backgroundColor (#1A1C1E) has contrast ratio 15.42:1 — passes WCAG AA."
    }
  ],
  "summary": { "errors": 0, "warnings": 1, "infos": 1 }
}
```

Compare two versions of a design system to detect token-level and prose regressions:

```bash
npx @google/design.md diff DESIGN.md DESIGN-v2.md
```

```json
{
  "tokens": {
    "colors": { "added": ["accent"], "removed": [], "modified": ["tertiary"] },
    "typography": { "added": [], "removed": [], "modified": [] },
    "rounded": { "added": [], "removed": [], "modified": [] },
    "spacing": { "added": [], "removed": [], "modified": [] },
    "components": { "added": [], "removed": [], "modified": [] }
  },
  "findings": {
    "before": { "errors": 0, "warnings": 1, "infos": 1 },
    "after": { "errors": 0, "warnings": 1, "infos": 1 },
    "delta": { "errors": 0, "warnings": 0 }
  },
  "regression": false
}
```

## The Specification

The full DESIGN.md spec lives at [`docs/spec.md`](docs/spec.md). What follows is a condensed reference.

### File Structure

A DESIGN.md file has two layers:

1. **YAML Design tokens** — Machine-readable design tokens, delimited by `---` fences at the top of the file or interleaved as fenced ` ```yaml ` code blocks within each `##` section.
2. **Markdown body** — Human-readable design rationale organized into `##` sections.

The tokens are the normative values. The prose provides context for how to apply them.

### Token Schema

```yaml
version: <string>          # optional, current: "alpha"
name: <string>
description: <string>      # optional
omitted: <string[] | OmittedSection[]> # optional, list of sections to intentionally omit
colors:
  <token-name>: <Color>
  <group-name>:            # optional nested group
    <token-name>: <Color>
typography:
  <token-name>: <Typography>
  <group-name>:            # optional nested group
    <token-name>: <Typography>
rounded:
  <scale-level>: <Dimension>
  <group-name>:            # optional nested group
    <scale-level>: <Dimension>
spacing:
  <scale-level>: <Dimension | number>
  <group-name>:            # optional nested group
    <scale-level>: <Dimension | number>
motion:
  <token-name>: <Motion>
components:
  <component-name>:
    <token-name>: <string | token reference>
```

### Token Types

| Type | Format | Example |
|:-----|:-------|:--------|
| Color | Any CSS color (hex, `rgb()`, `oklch()`, named, etc.) | `"#1A1C1E"`, `"oklch(62% 0.18 250)"` |
| Dimension | number + unit (`px`, `em`, `rem`) | `48px`, `-0.02em` |
| Duration | number + `ms` | `100ms`, `250ms` |
| Token Reference | `{path.to.token}` | `{colors.primary}`, `{colors.light.surface}`, `{typography.sm.headline-lg}` |
| Typography | object with `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, `fontFeature`, `fontVariation` | See example above |
| Motion | object with `duration`, `delay`, `timingFunction` | `duration: 100ms`, `timingFunction: ease-out` |

### Section Order

Sections use `##` headings. They can be omitted, but those present must appear in this order:

| # | Section | Aliases |
|:--|:--------|:--------|
| 1 | Overview | Brand & Style |
| 2 | Colors | |
| 3 | Typography | |
| 4 | Layout | Layout & Spacing |
| 5 | Elevation & Depth | Elevation |
| 6 | Shapes | |
| 7 | Motion & Micro-interaction | Motion & Micro-interactions, Motion |
| 8 | Voice & Content Strategy | |
| 9 | Components | |
| 10 | Do's and Don'ts | |

### Component Tokens

Components map a name to a group of sub-token properties:

```yaml
components:
  button-primary:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-tertiary}"
    rounded: "{rounded.sm}"
    padding: 12px
  button-primary-hover:
    backgroundColor: "{colors.tertiary-container}"
```

Valid component properties: `backgroundColor`, `textColor`, `typography`, `rounded`, `padding`, `size`, `height`, `width`.

Variants (hover, active, pressed) are expressed as separate component entries with a related key name.

The components section may use external references (`@<path>[#<fragment>]` in inline code spans) to point to further elaboration of the component kit, such as component templates in HTML or component source code in JSX:

```markdown
## Components

- **Buttons** → `@components/button.html` — `button-primary`, `button-secondary`, `button-tertiary`, `button-icon`
- **Cards** → `@components/card.html` — `card-elevated`, `card-outlined`
```

### Consumer Behavior for Unknown Content

| Scenario | Behavior |
|:---------|:---------|
| Unknown section heading | Preserve; do not error |
| Unknown color token name | Accept if value is valid |
| Unknown typography token name | Accept as valid typography |
| Unknown motion token name | Accept as valid motion |
| Grouped token sub-map | Flatten to dot-separated token path |
| Flat and grouped token name collision | Error; reject the conflicting token |
| Unknown component property | Accept with warning |
| External `@`-reference in prose | Preserve; resolve referenced file on demand |
| External `@`-reference fragment for unsupported file type | Ignore fragment and use whole file; do not treat as broken |
| Duplicate section heading | Error; reject the file |
| Duplicate top-level YAML key | Error; reject the file |

## CLI Reference

### Installation

```bash
npm install @google/design.md
```

On **Windows**, quote the package name if your shell treats `@` specially (PowerShell, some terminals):

```bash
npm install "@google/design.md"
```

Or run directly (always resolves from the public npm registry):

```bash
npx @google/design.md lint DESIGN.md
```

On **Windows/PowerShell**, this direct form can produce no output (or open
`DESIGN.md` in your Markdown editor) because the `.md` suffix in the `design.md`
bin name collides with the Windows Markdown file association during command
resolution. Run the dot-free `designmd` alias instead — point `npx` at the
package with `-p`, then invoke `designmd`:

```bash
npx -p @google/design.md designmd lint DESIGN.md
```

The `designmd` shim resolves to the same entrypoint and works identically across
all platforms.

#### `npm error ENOVERSIONS` (“No versions available for @google/design.md”)

The CLI is published as [`@google/design.md` on npm](https://www.npmjs.com/package/@google/design.md). `ENOVERSIONS` almost always means npm is not querying the public registry (custom `registry=` in `.npmrc`, a corporate mirror that has not synced this package, or a misconfigured `@google:registry` for the `@google` scope).

Check your effective registry:

```bash
npm config get registry
```

For a normal install from the internet it should be `https://registry.npmjs.org/`. After fixing config, retry with `npm cache clean --force` if a stale 404 was cached.

All commands accept a file path or `-` for stdin. Output defaults to JSON.

> **Windows tip**: when invoking the CLI directly from a `package.json` script
> (rather than through `npx`), use the `designmd` alias instead of `design.md`.
