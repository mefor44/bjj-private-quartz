# BJJ Knowledge Base — Agent Guide

This workspace hosts a personal Brazilian Jiu-Jitsu (BJJ) Obsidian vault inside `./bjj/`, published as an interactive knowledge graph with Quartz v4.

Your role is to help expand and refine this BJJ collection from instructional videos (primarily YouTube) by extracting **core concepts, key mechanical details, reaction trees, and graph connections** between positions and techniques.

---

## 1. Core Workflow (Review-First)

Whenever the user shares a video (URL, transcript, timestamps, or raw notes), follow this exact workflow:

1. **Analyze the video thoroughly**
   - When given a public YouTube URL, call the Gemini API using `GEMINI_API_KEY` from the gitignored `.env` file at the workspace root (never print, echo, or commit `.env` contents) to inspect both **visuals and spoken instruction** with timestamps.
   - Identify the **core concept(s)** (the *why* behind the move — leverage, posture, frames, alignment, dilemmas), not just isolated choreography.
   - Extract concrete details: starting grips, frames, hip/head/leg placement, weight distribution, and finishing mechanics.
   - Map **opponent reactions and follow-ups** (if opponent defends with X → counter with Y or chain into Z).
   - Note whether techniques are **Gi**, **No-Gi**, or both (default assumption in this vault is Gi unless stated otherwise).
   - Capture exact **timestamps** (`?t=<seconds>`) for key transitions, micro-details, and potential screenshots.

2. **Audit existing notes in `./bjj/` first**
   - Search across **all** folders in `./bjj/` (including root-level files) for existing notes covering the same position, technique, or related entries/exits.
   - Read every relevant existing note before proposing changes so you preserve existing insights, terminology, and structure.
   - **Prefer enhancing an existing note** when the video adds a new entry, variation, defense, or finishing detail to a topic that already has a file (even if it is currently a stub).
   - **Propose a new note** only when the video introduces a distinct position, guard, pass, submission, sweep, back take, takedown, or standalone conceptual system not yet represented.

3. **Present a Proposal for User Review (DO NOT edit files yet)**
   - Unless the user explicitly says to write immediately, **never create or modify notes in `./bjj/` before approval**.
   - Present a concise review proposal with:
     1. **Core Concepts Extracted** — 3–6 bullets capturing the essential principles so the user can verify nothing fundamental is lost or distorted.
     2. **Target Action** — Create new note (`./bjj/<Folder>/<Name>.md`) and/or enhance existing note(s), with brief rationale.
     3. **Graph Connections** — Existing notes to link to, plus **reciprocal links** to add in connected notes (and `./bjj/index.md` if adding a major new topic).
     4. **Proposed Content / Changes** — Full draft for a new note, or clear section-by-section additions/edits for existing notes (never deleting or diluting existing user notes).
     5. **Suggested Keyframe Timestamps** — Specific video timestamps worth linking inline or capturing as screenshots.

4. **Apply after approval**
   - Incorporate any corrections or emphasis from the user's review.
   - Write/update the approved note(s) and reciprocal links cleanly.
   - Verify all `[[wiki-links]]` match exact existing filenames in `./bjj/`.

---

## 2. Vault Structure & File Placement

All BJJ knowledge notes live inside `./bjj/`. **Never place new notes at `./bjj/` root** — place them in the appropriate category folder:

| Folder | Purpose | Naming Convention | Primary Tag(s) |
| --- | --- | --- | --- |
| `bjj/Guards/` | Bottom guard positions & guard retention systems | `<Guard> (bottom).md` (e.g., `Collar sleeve (bottom).md`) | `guard` (or `position`) |
| `bjj/Positions/` | Top positions & non-guard positions (top or bottom) | `<Position> (top).md` / `<Position> (bottom).md` (e.g., `Headquarters (top).md`, `Mount (top).md`, `Back Control.md`) | `top-position` or `bottom-position` |
| `bjj/Passes/` | Guard passes | `<Pass name>.md` (e.g., `Knee cut pass.md`, `Toreando pass.md`) | `pass` |
| `bjj/Submissions/` | Chokes and joint locks | `<Submission name>.md` (e.g., `Ankle lock.md`, `Omoplata.md`) | `submission` (optional `type: [choke]` / `[joint-lock]`) |
| `bjj/Sweeps/` | Sweeps | `<Sweep name>.md` (e.g., `Flower sweep.md`, `Overhead sweep.md`) | `sweep` |
| `bjj/Back Takes/` | Back take systems & entries | `<Back take name>.md` (e.g., `Matrix.md`, `X to the back.md`) | `back-take` |
| `bjj/Takedowns/` | Takedowns & stand-up | `<Takedown name>.md` (e.g., `Single leg takedown.md`) | `takedown` |
| `bjj/General/` | Universal concepts, retention principles, fundamental movements | `<Concept>.md` or `<Topic> - <Instructor>.md` | `concept` or `base-movement` |
| `bjj/Logs/` | Personal sparring/training diary (Polish, ignored by Quartz) | `YYYY-MM-DD.md` | **Do not modify unless explicitly asked** |

- **Hub page:** `./bjj/index.md` is the main index. Propose adding an entry there when creating a major new position, guard, pass, submission, sweep, or fundamental note.
- **Attachments:** Each folder has its own `./attachments/` subfolder (per `.obsidian/app.json`).

---

## 3. Formatting & Style Conventions

### Language & Tone
- Write technique and position notes in **English**.
- Keep the tone **practical, concise, and mat-focused** — use direct second-person coaching cues ("pin their shin to the floor", "keep your knee and elbow tight", "don't let them get on their elbow").
- **No generic AI fluff:** Avoid encyclopedic history paragraphs, generic conclusions, filler adjectives, or fabricated citations. Every sentence should help on the mat.
- Use clean UTF-8 punctuation (straight quotes/apostrophes or standard UTF-8; never broken mojibake characters).

### Frontmatter
Always use standard YAML frontmatter with `tags:` (avoid legacy `type:` as the sole classifier, though `type:` may be kept on submissions for `choke`/`joint-lock`):

```yaml
---
tags:
  - pass
---
```

Optional frontmatter fields supported by Quartz:
- `title:` (only if the display title should differ from the filename)
- `aliases:` (useful for alternate technique names, e.g., `knee slide pass` for `Knee cut pass`, or `sumi gaeshi` for `Butterfly sweep`)
- Additional context tags when useful: `gi`, `no-gi`

### Headings & Obsidian Numbering
- The vault uses the **`number-headings-obsidian`** plugin (`auto: true`), which automatically numbers headings (`# 1 ...`, `## 1.1 ...` or `## 0.1 ...`).
- **For new notes:** Write clean, unnumbered Markdown headings starting at `##` (or `#` for large multi-part systems) and let Obsidian handle numbering automatically.
- **When editing existing notes:** Match the existing heading hierarchy of that file. Be careful not to break existing internal anchor links like `[[#...]]`.

### Line Breaks (Quartz `HardLineBreaks` Enabled)
- `quartz.config.ts` enables `Plugin.HardLineBreaks()`, meaning **single line breaks render as `<br>`**.
- Keep each paragraph on a **single unwrapped line** (do not hard-wrap prose at 80 characters). Separate paragraphs and sections with blank lines.

### Wiki-Links & Graph Connections
- Quartz resolves links with `markdownLinkResolution: "shortest"`.
- Use shortest-path Obsidian wiki-links matching exact filenames (without `.md`):
  - `[[Knee cut pass]]`
  - `[[Headquarters (top)]]`
  - `[[Collar sleeve (bottom)#De la riva hook]]`
  - `[[Guards/Closed guard (bottom)|Closed Guard]]` (aliases allowed when helpful)
- **Check exact filenames before linking** so we don't create dead links or typos (e.g., `[[Butterfly (bottom)]]`, not `[[Butterfly guard (bottom)]]`).
- **Build the graph intentionally:** Whenever a note mentions entering from, countering, or transitioning to another position or technique, link it with `[[...]]` and propose adding the reciprocal link in the connected note.

### Video References & Timestamps
- Place primary source link(s) near the top of the note (or at the top of a dedicated section if a note combines multiple instructors/videos):
  ```markdown
  [Reference video (Jon Thomas)](https://www.youtube.com/watch?v=VIDEO_ID)
  ```
- Link specific micro-details or demonstrations inline with timestamped `youtu.be` URLs:
  ```markdown
  [See this detail (~20s)](https://youtu.be/VIDEO_ID?t=311)
  ```

### Callouts
Use Obsidian/Quartz callouts sparingly for high-value cues:
- `> [!tip]` — Essential mechanical cues, grip rules, or timing triggers.
- `> [!warning]` or `> [!caution]` — Common mistakes, counter-attacks to watch out for, or dangerous grips to deny.
- `> [!info]` — Reference video blocks or positional context notes.

### Images & Screenshots
- Obsidian saves images to `./attachments/` inside the note's folder, named `<Note Name>-<N>.png`.
- Embed format:
  - Single image: `![[Knee cut pass-1.png|400]]` or `![[Headquarters (top)-1.png|center|400]]`
  - Side-by-side sequence: `![[Note-1.png|300]]![[Note-2.png|300]]`
- If screenshots are not captured yet, include a brief timestamped link or HTML comment (`<!-- Screenshot idea: 02:35 - grip & knee angle -->`) rather than broken image embeds like `[image:1]`.

---

## 4. Note Templates by Category

Adapt sections to fit the video—skip empty boilerplate sections rather than leaving meaningless placeholders, or mark planned areas explicitly with `TODO` only when part of an active study outline.

### A. Technique Note (`Passes/`, `Submissions/`, `Sweeps/`, `Back Takes/`, `Takedowns/`)

```markdown
---
tags:
  - pass
aliases:
  - <Alternative Name>
---

[Reference video (<Instructor>)](https://www.youtube.com/watch?v=...)

<1–3 sentences: what this technique is and its core mechanical objective.>

## Core principles
- **<Principle 1>:** <Why it matters mechanically>
- **<Principle 2>:** <Key grip, frame, or alignment rule>

## Entries / setups
### From [[<Starting Position>]]
1. <Step 1 with grip/limb specifics>
2. <Step 2>
3. <Step 3>

> [!tip] Key detail
> <Critical micro-adjustment that makes the move work.>

## Finishing mechanics
<Concise steps or cues to complete the pass/submission/sweep.>

## Common defenses & counters
### <Opponent defense / reaction 1>
- **What they do:** <Opponent's defensive reaction>
- **Response:** <Adjustment or chain into [[Another Technique]]>

> [!warning] Watch out for
> <Common trap or counter-attack to prevent.>

## Connections & follow-ups
- **Leads from:** [[<Position A>]], [[<Technique B>]]
- **Leads to:** [[<Position C>]], [[<Submission D>]]
```

### B. Position / Guard Note (`Guards/`, `Positions/`)

```markdown
---
tags:
  - guard
---

[Reference video (<Instructor>)](https://www.youtube.com/watch?v=...)

<1–3 sentences: core objective of the position, primary grips, and control points.>

## Position overview & core rules
- **Grips:** <Primary hand grips and why>
- **Frames / hooks / base:** <Leg placement, hip alignment, posture>
- **Golden rules:** <Non-negotiable rules to hold or stabilize the position>

## Entries
- From [[<Source Position>]]: <Brief entry sequence>

## Primary offense & dilemmas
### Sweeps / Passes / Transitions
- [[<Technique 1>]] — <When to use it / what reaction triggers it>
- [[<Technique 2>]] — <Dilemma pair with Technique 1>

### Submissions
- [[<Submission 1>]] — <Setup cue>

## Opponent reactions & retention / control
### When opponent <Reaction 1>
<How to counter, retain, or transition to [[<Fallback Position>]].>

> [!caution] Common mistake
> <What kills the position and how to avoid it.>
```

### C. Concept / System Note (`General/`)

```markdown
---
tags:
  - concept
---

[Reference video (<Instructor>)](https://www.youtube.com/watch?v=...)

<Core thesis of the concept or defensive/offensive system.>

## Core principles
- <Actionable principle 1>
- <Actionable principle 2>

## Applied scenarios
### <Scenario 1>
<Concrete mechanics, steps, and links to [[Positions]] / [[Techniques]].>
```

---

## 5. Quality Checklist Before Proposing

- [ ] **Core concepts preserved:** Are the *why* and key biomechanical principles clearly stated, not buried in step-by-step noise?
- [ ] **No duplication:** Checked all folders in `./bjj/` (including root) for existing notes or stubs.
- [ ] **Accurate links:** Every `[[...]]` matches an existing note filename (or explicitly flags a planned/new note).
- [ ] **Reciprocal links proposed:** Connected notes are updated so the Quartz graph stays richly linked in both directions.
- [ ] **Clean formatting:** Proper `tags:` frontmatter, unwrapped paragraphs (Quartz `HardLineBreaks`), valid timestamps, no AI filler.
- [ ] **User review gate respected:** Proposal presented first; files written only after confirmation.
