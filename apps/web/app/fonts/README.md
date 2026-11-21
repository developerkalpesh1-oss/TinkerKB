# Self-hosted fonts

`app/fonts.ts` loads fonts from this directory via `next/font/local` — **the build never hits the public internet for fonts**.

| File | Family | Subset | Weights | License |
| --- | --- | --- | --- | --- |
| `space-grotesk-latin-variable.woff2` | Space Grotesk | latin | 300–700 (variable) | SIL OFL 1.1 (`LICENSE-SpaceGrotesk.txt`) |
| `inter-latin-variable.woff2` | Inter | latin | 100–900 (variable) | SIL OFL 1.1 (`LICENSE-Inter.txt`) |
| `jetbrains-mono-latin-variable.woff2` | JetBrains Mono | latin | 100–800 (variable) | SIL OFL 1.1 (`LICENSE-JetBrainsMono.txt`) |

Body copy uses Space Grotesk; UI lettering and buttons use JetBrains Mono, matching the Chat redesigned reference.

## Maintenance

- Upgrades: re-download the latin-subset woff2 files and replace the same filenames.
- **Do not** switch back to `next/font/google`: that would make Docker builds depend on Google Fonts reachability again (see issue #168).
- CJK glyphs are not in the latin subsets; `app/globals.css` `--font-sans` / `--font-mono` still fall back to system fonts such as PingFang SC.
