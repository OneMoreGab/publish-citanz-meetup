<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.svg"><img alt="CITANZ Meetup Generator: one event file in. Two posters, seven ready-to-paste posts and one hand-off folder per person out." src="docs/readme/banner-light.svg" width="100%"></picture>

<p align="center">
  <img alt="Licence MIT" src="https://img.shields.io/badge/licence-MIT-008FFF">
  <img alt="Node 20+" src="https://img.shields.io/badge/node-20%2B-008FFF">
  <img alt="Tests 31 passing" src="https://img.shields.io/badge/tests-31%20passing-F24E1E">
  <img alt="Renders offline" src="https://img.shields.io/badge/renders-offline-F24E1E">
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">中文</a> · <a href="docs/ARCHITECTURE.md">Architecture</a> · <a href=".claude/skills/">Skills for AI assistants</a></p>

## 1 · What it is

**For volunteers who run a tech meetup: describe the event once in a JSON file, and get both posters plus every announcement, sorted into one folder per person who will post it.**

Before: every meetup meant an evening in Canva, then copying the same date, venue and speaker bio into LinkedIn, 小红书, meetup.com, three WeChat groups and Teams, each with its own rules. After: one command renders a landscape and a portrait poster, checks that no text overflows or leaves an orphan word, and writes each channel's post in its own voice. Built for [CITANZ](https://www.citanz.org) in Christchurch; any community can swap in its own brand.

<img alt="The landscape poster generated from events/example.json: blue CITANZ background, title 'Why We Need Blockchain, and What It Actually Is', speaker photo in a circle, date, venue, sponsor logos and QR code" src="docs/readme/shot-main.png" width="100%">

<sub>Real output of `npm run example`, no design tool involved: `output/2026-08-26-blockchain/2026-08-26-blockchain.landscape.png` (2400 × 1256, for LinkedIn, meetup.com and Teams).</sub>

## 2 · Architecture

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/architecture-dark.svg"><img alt="Architecture: you write events/event.json and a speaker photo; fixed parts (config/citanz.json, poster templates, copy templates) are filled by the pipeline (1-render-posters.js, 2-validate-posters.js, 3-write-copy.js), which writes the hand-off pack output/event/ and POST-EVENT.md." src="docs/readme/architecture-light.svg" width="100%"></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/flow-dark.svg"><img alt="One meetup in six steps: copy the example, add a photo, fill the facts, npm run build, fix what it names, forward folders." src="docs/readme/flow-light.svg" width="100%"></picture>

## 3 · Screenshots

| Portrait poster, 3:4 for 小红书 | The hand-off pack, one folder per channel |
|---|---|
| <img alt="Portrait poster with the Chinese title, speaker, venue and date, on a 3:4 canvas" src="docs/readme/shot-a.png"> | <img alt="The output folder: linkedin, xiaohongshu, meetup, wechat and teams folders, with the generated LinkedIn post open on the right" src="docs/readme/shot-b.png"> |
| `…portrait.xhs.png`. The same event, written for a Chinese audience: the `zh` block of the event file. | Every file name says the channel, the topic and the date, so a colleague knows what to post without asking. |

<p align="center"><img alt="A frame of the launch video: 'Posters, validated.' with both posters and the validator's checklist" src="docs/readme/shot-c.png" width="420"><br><sub>A frame of the 42-second launch video in <a href="promo/"><code>promo/</code></a>, rendered by <code>node promo/render.mjs --stills 15.8</code>.</sub></p>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/stats-dark.svg"><img alt="24 files in the hand-off pack, 5 channels, 31 tests passing, 4 second warm build. Files per folder: linkedin 5, wechat 4, xiaohongshu 3, meetup 3, teams 2." src="docs/readme/stats-light.svg" width="100%"></picture>

<details><summary><b>What is in each folder, and who gets it</b></summary>

| Folder in `output/<event>/` | Give it to | Contains |
|---|---|---|
| `linkedin/` | marketing colleague / you | `领英-post-<topic>-<date>.md` + landscape poster; after the event `领英-recap-<topic>-<date>.md` + photos |
| `xiaohongshu/` | marketing colleague | `小红书-post-<topic>-<date>.md` / `.txt` + poster on a 3:4 canvas (`.portrait.xhs.png`, 小红书's recommended ratio) |
| `meetup/` | you | `meetup-post-<topic>-<date>.md` (+ `.txt` to paste) + landscape poster |
| `wechat/` | you | `微信-本地会员群-post-…md` (#接龙), `微信-本地非会员群-post-…md` (#接龙 + $5 line), `微信-CITANZ大群-post-…md` (online-first, no address) + portrait poster |
| `teams/` | you | `Teams-post-<topic>-<date>.md` + landscape poster |
| `report/` | you + marketing | post-event `复盘-post-<topic>-<date>.md` (numbers with provenance, quotes, observations, next actions), after `npm run report` |
| `POST-EVENT.md` | you | checklist of what to send back after the event (recording, photos, Notion Q&A, WeChat counts, check-in) |
| `README.md` | — | who gets which folder |

</details>

<details><summary><b>Rules the validator enforces</b></summary>

These are checked by [`src/steps/2-validate-posters.js`](src/steps/2-validate-posters.js), not left to taste:

| Rule | Why |
|---|---|
| No line narrower than 40 % of the widest line in a wrapped block | one or two orphan words on a line look cheap |
| Auto-fit may shrink text by at most 15 % | beyond that the hierarchy collapses: reword instead |
| Nothing overflows the canvas, no text overlaps another block or the photo | obvious, but easy to miss on a long venue name |
| Speaker photo required, all images must load | a poster with a broken image must not ship |
| Every `{{field}}` must resolve | `[TODO …]` fails the build |

House rules (fee, 18:00 doors / 18:30 start, thank-you line, hashtags) live in [`config/citanz.json`](config/citanz.json) and are stamped into the copy automatically. Platform standards (image sizes, text limits, topic caps, each with source and date) live in [`config/platforms.json`](config/platforms.json).

</details>

## 4 · Install

```bash
git clone https://github.com/GabrielPower1969/citanz-meetup-generator.git
cd citanz-meetup-generator
npm run example          # first run installs dependencies + a headless browser (~100 MB), then builds the example
open output/2026-08-26-blockchain/
```

<img alt="Terminal: npm run example installs 31 packages, writes the landscape poster (2400x1256) and portrait poster (3174x4488) with line measurements, prints OK from the validator and writes the five channel folders" src="docs/readme/terminal.svg" width="100%">

| You need | Version | Why |
|---|---|---|
| Node.js | 20 or newer | Runs the pipeline; `build.js` checks the version and stops with a message if it is older |
| Disk | about 100 MB | Playwright's Chromium, downloaded once on the first run (skipped if you already have it) |
| Nothing else | | Rendering is fully offline: no Canva, no Chrome, no network. Fonts are in the repo |

Docker instead: `docker compose run --rm build events/example.json`. Tests: `npm test` (31 tests, about 11 seconds: template engine, config invariants, an end-to-end build of the example, and proof that an 85-character title and an orphan word are rejected with a *reword* message).

**Make a real event:** copy `events/example.json` to `events/<date>-<topic>-<speaker>.json` (the file name becomes the output folder), drop a square speaker photo in `assets/speakers/`, fill the facts and the prose, then `npm run build events/<that file>.json`. `[TODO field]` in an output means you forgot that field, and the build fails so you cannot ship it by accident. Every field is documented in [`events/schema.json`](events/schema.json).

## 5 · The architecture in plain words

Think of it as **a print shop with a strict proofreader.** You hand over one order form. The shop has the house letterhead, the price list and a template for every kind of flyer already on the shelf. The press prints the posters, the proofreader holds each one up and sends it back if any word hangs off a line, and the packing desk puts each customer's copies in their own envelope.

| Part | In plain words | Where in the code |
|---|---|---|
| The order form | Everything that changes per meetup: title, speaker, date, venue, sponsors, the English and Chinese prose | [`events/example.json`](events/example.json), [`events/schema.json`](events/schema.json) |
| The house rules | Things that never change between meetups: fee wording, 18:00 doors, hashtags, who posts where | [`config/citanz.json`](config/citanz.json) |
| The poster templates | Plain HTML pages, one per poster size, measured from the original Canva design | [`templates/posters/`](templates/posters/), [`design/`](design/) |
| The text fitter | Shrinks a long title a little (at most 15 %) and measures every line | [`templates/posters/fit.js`](templates/posters/fit.js) |
| The press | Opens each template in a hidden browser and saves it as a PNG | [`src/steps/1-render-posters.js`](src/steps/1-render-posters.js) |
| The proofreader | Rejects overflow, overlaps, orphan words, missing photos. A failure names the text to reword | [`src/steps/2-validate-posters.js`](src/steps/2-validate-posters.js) |
| The packing desk | Fills each channel's template and sorts posters and text into one folder per channel | [`src/steps/3-write-copy.js`](src/steps/3-write-copy.js), [`templates/copy/`](templates/copy/) |
| The shop manager | Runs the three steps in order and installs what is missing on the first run | [`src/build.js`](src/build.js) |
| The assistants | Seven AI skills for the judgement work: choosing a topic, writing prose, publishing, recaps, the 复盘 | [`.claude/skills/`](.claude/skills/) |

**Follow one run:** `npm run build events/example.json` starts **the shop manager**. It checks Node, installs Playwright if needed, then calls **the press**, which reads **the order form**, pours it into both **poster templates**, lets **the text fitter** size the title, and saves two PNGs. **The proofreader** opens the measurements and prints `OK` (or stops the run and names the line to reword). **The packing desk** reads **the house rules** and each channel template, writes the LinkedIn, 小红书, meetup.com, three WeChat and Teams posts, and copies the right poster into each folder.

**Why it is built this way:** fixed process is code, judgement is a skill. Rendering and checking are deterministic, so the same event file gives the same posters every time and a bad poster can never ship silently. An AI assistant only writes prose and clicks through publishing; it never re-derives how to install, render or validate.

<details><summary><b>Folder map</b></summary>

```
events/      ← START HERE. One JSON per event. example.json is a complete sample; schema.json documents every field.
config/      Organisation constants (fee wording, bank account, hashtags, house schedule, channel owners, file naming).
assets/      brand/ (locked design elements) · fonts/ (self-hosted) · sponsors/ · speakers/
templates/   posters/  HTML + CSS per poster size, plus fit.js (auto-fit + line measurement)
             copy/     one Markdown template per channel
design/      The measured Canva specs + how they were measured. Change these before touching a template.
src/         build.js (entry) → steps/0-… 1-… 2-… 3-… 4-… (numbered = execution order) → lib/ (shared helpers)
topics/      backlog.json: topic candidates with evidence, ranked by `npm run topics`
promo/       42-second launch video as an HTML animation + render.mjs
scripts/     setup.sh (one-time bootstrap; build.js also self-installs)
docs/        ARCHITECTURE.md (call graph, data model, design decisions), preview images
output/      Generated, git-ignored. One folder per event.
.claude/     skills/: the workflows an AI assistant follows
```

</details>

<details><summary><b>Using it with an AI assistant</b></summary>

Seven skills in [`.claude/skills/`](.claude/skills/) follow the life of one meetup (index and order: [`.claude/skills/README.md`](.claude/skills/README.md)). Claude Code loads them automatically; other agents read the same Markdown.

| # | Skill | Does |
|---|---|---|
| 0 | `topic-radar` | signals + `topics/backlog.json` → `npm run topics` → ranked shortlist with evidence |
| 1 | `meetup-poster` | event facts → two posters; knows the length limits |
| 2 | `meetup-copy` | speaker notes → the posts in the right voice; builds the hand-off pack |
| 3 | `meetup-publish` | click-by-click recipe for meetup.com in a logged-in browser (create, announce, change venue) |
| 4 | `xiaohongshu-publish` | click-by-click recipe for the 小红书 creator platform: 3:4 image, 20-char title, 1000-char body, 10 topics |
| 5 | `event-recap` | transcript + photos → LinkedIn recap (≤ 900 chars) and 小红书 recap, approval, then posts each from your logged-in Chrome |
| 6 | `event-analytics` | post-event 复盘: where to read each number, quotes verbatim, then `npm run report` |

[`CLAUDE.md`](CLAUDE.md) (= [`AGENTS.md`](AGENTS.md)) is the agent's map: commands, invariants, how to verify.

</details>

<details><summary><b>Adapting it for another community</b></summary>

1. Replace `assets/brand/*` and `config/citanz.json`.
2. Measure your poster design into `design/` (method: [`design/how-the-canva-design-was-measured.md`](design/how-the-canva-design-was-measured.md)) and adjust `templates/posters/`.
3. Rewrite the fixed wording in `templates/copy/*.md`.

Everything else stays.

</details>

---

<details><summary><b>中文速览</b></summary>

**一句话：** 一场技术分享会只写一个 JSON 文件，自动出横版、竖版两张海报，以及领英、小红书、meetup.com、三个微信群、Teams 共七份文案，按“谁来发”分好文件夹。

**怎么装：** 装好 Node 20+，`git clone` 后运行 `npm run example`，第一次会自动装依赖和无头浏览器（约 100 MB），输出在 `output/2026-08-26-blockchain/`。完整中文说明见 [README.zh-CN.md](README.zh-CN.md)。

**架构一句话：** 像一家有严格校对员的印刷店：活动 JSON 是订单，`config/citanz.json` 是店规，`1-render-posters.js` 印海报，`2-validate-posters.js` 校对（溢出、重叠、孤字一律退回改字），`3-write-copy.js` 按渠道装袋。固定流程写成代码，需要判断的部分交给 `.claude/skills/` 里的七个技能。

</details>

<sub>MIT for the code (declared in `package.json`). CITANZ and sponsor logos remain the property of their owners. Fonts: Arimo (Apache-2.0), Noto Sans SC (OFL), promo fonts OFL. · © 2026 Gabriel Chen · Christchurch, New Zealand</sub>
