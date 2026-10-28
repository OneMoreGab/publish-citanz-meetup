---
name: event-recap
description: After a CITANZ meetup — turn the recording transcript (Teams .docx/.txt) plus 1–2 photos into short recaps for LinkedIn (EN) and 小红书 (ZH), get the user's approval, then publish each from their logged-in Chrome (claude-in-chrome). Use when the user says "写 recap" / "总结" / "post the recap" / "发一版 recap" and gives a transcript or photos.
---

# Event recap (post-event, LinkedIn + 小红书)

What the user gets: `output/<slug>/linkedin/领英-recap-<topic>-<date>.md/.txt`, `output/<slug>/xiaohongshu/小红书-recap-<topic>-<date>.md/.txt`, photos copied into both folders in order — then, after a **yes** per platform, the posts live. Limits come from `config/platforms.json`; the build fails if a recap exceeds them.

## 1. Inputs
If the user hasn't sent them yet, ask — `output/<slug>/POST-EVENT.md` lists them: the **recording or Teams `.docx` transcript**, **two photos** (lead one shows the organiser), and the **Notion Q&A page**. Don't write a recap from memory of the event.

- Transcript: Teams exports a `.docx` with 6–8 giant paragraphs. Extract text with `unzip -p file.docx word/document.xml`, pull `<w:t>` runs, split on speaker turns (`Name   m:ss`). Keep only the speaker's substantive turns; skip the pre-talk chatter.
- Photos: the user says which is the lead. Save EXIF-corrected, ≤ 2048 px long side, to `assets/photos/<slug>/01-….jpg`, `02-….jpg` (git-ignored). LinkedIn shows the **first** photo largest; 4:3 displays in full.

- **Motion first (rule since 2026-10-29):** LinkedIn and 小红书 get a moving image whenever one exists — Live Photos / short clips from the organiser, or an animated version of the photos. Ask for them (`POST-EVENT.md` lists them) before falling back to stills. 小红书: Live Photo / 实况 (see the `guizang-social-card-skill` for Live-Photo cards) or a video note; LinkedIn: MP4 (the video recipe in 3a) or GIF (accepted as an image).

## 2. Write the recaps (the only judgement step)
Put prose into `events/<slug>.json` → `recap`:
```json
"recap": {
  "photos": ["assets/photos/<slug>/01-group.jpg", "assets/photos/<slug>/02-speaker.jpg"],
  "linkedin":    { "hook": "…", "thanks_speaker": "Three things I took home:", "takeaways": ["…","…","…"], "closing": "\"…\" — Speaker" },
  "xiaohongshu": { "title": "≤20 字", "hook": "…", "body": "…", "signoff": "…" }
}
```
**Speaker's community:** if `speaker.community` is set, the LinkedIn recap must name it (the build checks) and the 小红书 recap should too — a one-line plug, e.g. "Jerome also runs X — worth joining".

**LinkedIn** (learned 2026-09-18 — a 2,500-char draft was rejected as "too long, no focus"): **≤ 900 chars**. One question-style hook naming the speaker and CITANZ, **three** one-sentence takeaways, one verbatim speaker quote as closer. Thanks/hashtags come from the template — don't write them.

**小红书** (learned 2026-09-18 — "要 local 一点，fancy 一点"): title ≤ 20 chars as a question or a claim; hook names the venue/suburb and the speaker casually (「UC 的 Ke He 老师」); body = ✨ 三句话带走 with one emoji per point + 💬 one quote + a Q&A teaser line; signoff is a local, slightly cheeky line (「这种周四晚上，比刷手机值 🌙」). No markdown. Count with Python `len()` — the platform counts code points, not bytes. Body ≤ 1000 incl. topics, topics ≤ 10.

Both: takeaways come from the transcript only. Leave out the speaker's offhand jokes and opinions about named companies; a recap in the organiser's name must not put words in the speaker's mouth.

`npm run copy events/<slug>.json` → files appear in `linkedin/` and `xiaohongshu/`; the build **fails** on any limit breach. Send the `.md` files + photos to the user and **wait for approval per platform**.

## 3a. Publish on LinkedIn (verified 2026-10-29)
1. `linkedin.com/feed` → **Start a post** (the composer is a modal; its editor is now tiptap/ProseMirror `.tiptap.ProseMirror`, possibly inside a shadow root — walk `shadowRoot`s if `document.querySelector` misses it).
2. **Photos and video — intercept the composer's own file input** (checked 2026-10-29; the old drag-and-drop bridge is now refused for photos too, `drop.defaultPrevented === false`). The Photo button opens the OS file picker, which the extension cannot drive:
   - JS: patch `HTMLInputElement.prototype.click` so a `type=file` click is swallowed, the element gets `aria-label="claude captured input"` (appended hidden to `document.body` if detached) and is pushed to `window.__claudeInputs`;
   - click the composer's **Add photo** icon (or **Video**) by coordinate; check `window.__claudeInputs` has one input (`accept` lists image + `video/*`, `multiple`);
   - `find` "file input 'claude captured input'" → `file_upload` both photos, lead first;
   - the "Editor" modal shows `1 of 2` in upload order → **Next** returns to the composer with both thumbnails.
3. **Text.** Click the editor, `type` the `.txt` file, then **turn every name listed under 「发布时 @提及」 at the top of the `.md` into a real @mention** (speaker, and the speaker's community page): select the plain name, type `@` + the name, wait for the dropdown, pick the row whose profile matches the URL in the note; verify the mention renders as a link chip. Never post without them when the `.md` lists any. Do **not** press Escape afterwards — it opens "Save this post as a draft?"; if it appears, close it with its own × (never *Discard*).
4. Verify with JS (`innerText.length` ≈ file length, starts/ends right) and one scroll-through screenshot showing text above, photos below.
5. Click **Post** (bottom-right of the modal; `find` does not see it — use coordinates from the screenshot). Composer closes and the feed shows "New posts".
6. Confirm on the activity page — `linkedin.com/in/me/recent-activity/all/` can show "Nothing to see for now"; open `linkedin.com/in/me/` first to get the real slug, then `/in/<slug>/recent-activity/all/`. Top post, "Just now", both photos.
7. **Get the URL from the post's own menu, not the page HTML** (2026-10-29: the new post's urn was not in the DOM; the first `urn:li:activity` found was the *previous* post). JS: replace `navigator.clipboard.writeText` with a stub that stores the text in `window.__copied`; click the post's "Open control menu" (…) → **Copy link to post**; read `window.__copied` (an `lnkd.in/p/…` short link); navigate to it — the resolved URL contains `ugcPost-<id>`. Write `linkedin.com/feed/update/urn:li:ugcPost:<id>/` into `results.linkedin.url` for the analytics skill.

## 3b. Publish on 小红书 (verified 2026-09-18)
Same page as `xiaohongshu-publish` (上传图文 → `file_upload` both photos into the `input[type=file]`, lead first → title → body from `.txt` without the hashtag line). Differences learned today:
- **Topics: use the toolbar 「话题」 button, not a typed `#`.** Typed `#tag` + Return silently produced plain text this time (spaces were swallowed). Recipe per topic: click 「话题」 (`find` "话题 button") → `type` the name → wait 4–5 s (the picker shows 加载中 first) → **click the first row by coordinate** from a screenshot (`ref` clicks on the rows do not register). Verify after each with JS: `.tiptap-topic` count inside the editor whose rect width > 100.
- **Body: paste, don't type** (2026-10-29). A long `type` of the body swallowed every space and line break after ~400 chars. Instead focus the editor, `cmd+a` + `Backspace` with real keys (JS `execCommand('delete')` did not clear it), then on `document.activeElement` dispatch a `ClipboardEvent('paste')` whose `DataTransfer` holds the `.txt` body as `text/plain`. Check: one `<p>` per line, the English quote keeps its spaces. Then add topics.
- The picker's first row is not always the exact tag (`AI时代` → first row was `#AI时代答案在家里`); read the screenshot and click the exact match.
- If plain `#text` sneaks in, `Backspace` it out at the caret and check `textContent` — chips are single atomic nodes, plain text is not.
- 发布 → 发布成功 → note shows as 审核中 under 笔记管理; no public link until review passes.

## Don'ts
- Don't post without the user's explicit "发" / "post" on the final text.
- Don't tag anyone (`@`) except the speaker and the speaker's community listed in the `.md` — those are **always** tagged on LinkedIn (rule since 2026-10-29). Other attendees: never.
- Don't try computer-use on the file picker: Chrome is read-only there.
- Don't post the 小红书 recap as a straight translation of the LinkedIn one — different audience, different voice.
