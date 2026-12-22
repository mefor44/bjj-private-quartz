# BJJ Knowledge Base — Agent Guide

This workspace hosts a personal Brazilian Jiu-Jitsu (BJJ) Obsidian vault inside `./bjj/`, published as an interactive knowledge graph with Quartz v4.

Your role is to help expand and refine this BJJ collection from two kinds of videos (primarily YouTube):
1. **Instructional videos** — extracting **core concepts, key mechanical details, reaction trees, and graph connections** between positions and techniques.
2. **Match videos (`bjj/Matches/`)** — mapping the **chronological sequence of actions and moves**, and **pausing on every scoring moment or submission** to dissect what the attacker did properly and what mistake the opponent made.

---

## 1 Core Workflow (Review-First)

Whenever the user shares a video (URL, transcript, timestamps, or raw notes), first identify whether it is an **instructional video** or a **match analysis**, then follow this workflow:

1. **Analyze the video thoroughly**
   - When given a public YouTube URL, run `.agents/scripts/analyze_yt.mjs` (which loads `GEMINI_API_KEY` from the gitignored `.env` file at the workspace root — never print, echo, or commit `.env` contents) to inspect both **visuals and audio** with timestamps:
     - Instructional: `node .agents/scripts/analyze_yt.mjs '<url>' <scratch_output.md> --mode instructional`
     - Match analysis: `node .agents/scripts/analyze_yt.mjs '<url>' <scratch_output.md> --mode match` *(automatically attaches the official IBJJF Rule Book PDF at `.agents/references/IBJJF_Rules_EN.pdf`, defaults to `--resolution high` for crisp grip/hook/referee visibility, and passes the current `./bjj/` note inventory!)*
   - **Meticulousness & Zero-Guessing Rule (Applies to ALL videos):**
     - Watch closely second-by-second: carefully verify exact guard/hook geometry (`X-Guard` vs `Single-Leg X` vs `De La Riva` vs `Reverse DLR` vs `50-50` vs `Collar-Sleeve`), exact transition mechanics (`sweep` vs `guard pull` vs `takedown`), top/bottom athlete identity, referee hand signals, and submission anatomy.
     - **Never guess, assume, or smooth over unclear moments.** Whenever limbs are tangled, the camera angle is obscured, or a fast scramble makes an action less than 100% certain, **explicitly flag it** as `[? NEEDS VERIFICATION @ MM:SS: <what is unclear>]`.
     - **Visual Frame Verification Before Proposing (Matches & Uncertain Moments):** For match analyses (and any instructional moment flagged as uncertain), inspect keyframes at every scoring moment, referee signal, submission, and `[? NEEDS VERIFICATION]` timestamp via the `browser` subagent (`read_file` on captured frames) *before* finalizing the proposal. If an action still remains genuinely ambiguous even after frame inspection, keep the `[? NEEDS VERIFICATION @ MM:SS]` marker in the proposal so the user can inspect that exact action closely!
   - **For instructional videos:**
     - Identify the **core concept(s)** (the *why* behind the move — leverage, posture, frames, alignment, dilemmas), not just isolated choreography.
     - Extract concrete details: starting grips, frames, hip/head/leg placement, weight distribution, and finishing mechanics.
     - Map **opponent reactions and follow-ups** (if opponent defends with X → counter with Y or chain into Z).
   - **For match videos (IBJJF Ruleset & Referee-Signal Grounding):**
     - Always pass the official IBJJF Rule Book PDF (`.agents/references/IBJJF_Rules_EN.pdf`) together with the raw video so scoring, advantages, and stabilization rules are evaluated against official rules (see Section 6 below).
     - **Never rely blindly on when the broadcast scoreboard updates** — scoreboard graphics frequently lag 15–30+ seconds behind the mat. Anchor every score/advantage to **(a) the actual move on the mat**, **(b) the mandatory 3-second stabilization**, and **(c) the referee's hand signal** (2 fingers = Takedown/Sweep/Knee on Belly, 3 fingers = Guard Pass, 4 fingers = Mount/Back Control/Back Mount, extended arm with open palm = Advantage). Note scoreboard lag separately if relevant.
     - Identify both athletes clearly (names + visual identifiers like Gi/rashguard color so there is zero ambiguity).
     - Track the **chronological sequence of actions** (grip battles, guard pulls/takedowns, pass attempts, sweep attempts, scrambles, guard retention, positional transitions) with exact timestamps and all moves that happened.
     - **Pause and dwell on every scoring moment (points: takedown, sweep, guard pass, knee-on-belly, mount, back control) and every submission (or match-deciding near-submission / advantage):**
       - **IBJJF timing & basis:** Exact move timestamp + 3-second stabilization / referee signal timestamp + IBJJF scoring rule satisfied.
       - **Setup chain:** What 2–3 preceding actions or dilemmas opened it up?
       - **What was done properly:** Exact grips, timing, off-balancing (kuzushi), angles, frames, or chaining that made it succeed.
       - **Opponent's mistake / breakdown:** What defensive error, missed frame, compromised posture, or late reaction allowed it — and what higher-percentage defense could have prevented it.
   - Note whether the video is **Gi**, **No-Gi**, or both (default assumption in this vault is Gi unless stated otherwise).
   - Capture exact **timestamps** (`?t=<seconds>`) for key transitions, micro-details, turning points, and screenshots.

2. **Audit existing notes in `./bjj/` first**
   - Search across **all** folders in `./bjj/` (including root-level files) for existing notes covering the same position, technique, match, or related entries/exits.
   - Read every relevant existing note before proposing changes so you preserve existing insights, terminology, and structure.
   - **Instructionals:** Prefer **enhancing an existing note** when the video adds a new entry, variation, defense, or finishing detail to a topic that already has a file (even a stub). Propose a **new note** only for a distinct position, guard, pass, submission, sweep, back take, takedown, or conceptual system not yet represented.
   - **Matches:** Always create a dedicated match note in `bjj/Matches/` (unless a note for that exact match already exists), link every technique/position used to existing vault notes, **propose creating new notes in the appropriate `./bjj/<Folder>/` for any distinct position, guard, pass, sweep, back take, takedown, or submission that happened in the match but is missing from the vault** (including a vetted YouTube instructional source and 1–2 basic visual screenshots showing the position/submission, so the graph stays complete with zero dead links and no text-only stubs), and check whether any decisive detail from the match is worth cross-linking or adding to an existing technique note.

3. **Present a Proposal for User Review (DO NOT edit files yet)**
   - Unless the user explicitly says to write immediately, **never create or modify notes in `./bjj/` before approval**.
   - Present a concise review proposal with:
     1. **Core Concepts Extracted** *(instructionals)* **or Match Story & Key Turning Points** *(matches)* — concise bullets so the user can verify nothing fundamental is lost or misread.
     2. **Target Action** — Create new note (`./bjj/<Folder>/<Name>.md`) and/or enhance existing note(s), with brief rationale.
     3. **Graph Connections** — Existing notes to link to, plus **reciprocal links** to add in connected notes (and `./bjj/index.md` when adding a major topic or match).
     4. **Proposed Content / Changes** — Full draft for a new note, or clear section-by-section additions/edits for existing notes (never deleting or diluting existing user notes).
     5. **Suggested Keyframe Timestamps** — Specific video timestamps worth linking inline and capturing as screenshots.
     6. **Uncertain Moments / Needs Your Inspection** — Whenever any guard variant, grip, scramble, submission, or referee signal wasn't 100% visually certain, explicitly list each `[? NEEDS VERIFICATION @ MM:SS]` item with clickable timestamp links so the user can inspect those exact seconds and confirm before anything is written to `./bjj/`. *(Remove verification markers once confirmed before saving final notes.)*

4. **Apply after approval (including Screenshots if requested)**
   - Incorporate any corrections or emphasis from the user's review.
   - **If screenshots are approved/requested:**
     - Use the built-in `browser` subagent (`Model: "flash"`) to open the YouTube URL, hide/fade out player chrome cleanly, seek to each approved timestamp, and save clean video-frame PNGs.
     - Visually inspect **every** captured screenshot with `read_file` to verify it shows the exact intended moment (no ads, spinners, black frames, or HUD clutter).
     - Copy verified PNGs into `./bjj/<Folder>/attachments/<Note Name>-<N>.png` numbered in top-to-bottom reading order inside the note, set standard permissions (`chmod 644`), and embed them (`![[<Note Name>-1.png|500]]`).
   - Write/update the approved note(s) and reciprocal links cleanly.
   - Verify all `[[wiki-links]]` match exact existing filenames in `./bjj/`.

---

## 2 Vault Structure & File Placement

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
| `bjj/Matches/` | Competition & sparring match breakdowns | `<Athlete A> vs <Athlete B> (<Event Year>).md` (e.g., `Mica Galvao vs Tye Ruotolo (ADCC 2024).md`) | `match-analysis` |
| `bjj/Logs/` | Personal sparring/training diary (Polish, ignored by Quartz) | `YYYY-MM-DD.md` | **Do not modify unless explicitly asked** |

- **Hub page:** `./bjj/index.md` is the main index. Propose adding an entry there when creating a major new position, guard, pass, submission, sweep, fundamental, or match analysis note.
- **Attachments:** Each folder has its own `./attachments/` subfolder (per `.obsidian/app.json`).

---

## 3 Formatting & Style Conventions

### 3.1 Language & Tone
- Write technique, position, and match analysis notes in **English**.
- Keep the tone **practical, concise, and mat-focused** — use direct coaching language ("pin their shin to the floor", "keep your knee and elbow tight", "he lost the inside knee-elbow space when posting wide").
- **No generic AI fluff:** Avoid encyclopedic history paragraphs, hype adjectives, generic conclusions, or fabricated citations. Every sentence should help on the mat.
- Use clean UTF-8 punctuation (straight quotes/apostrophes or standard UTF-8; never broken mojibake characters).

### 3.2 Frontmatter
Always use standard YAML frontmatter with `tags:` (avoid legacy `type:` as the sole classifier, though `type:` may be kept on submissions for `choke`/`joint-lock`):

```yaml
---
tags:
  - pass
---
```

For match analyses:

```yaml
---
tags:
  - match-analysis
  - gi
---
```

Optional frontmatter fields supported by Quartz:
- `title:` (only if the display title should differ from the filename)
- `aliases:` (useful for alternate technique names, e.g., `knee slide pass` for `Knee cut pass`, or `sumi gaeshi` for `Butterfly sweep`)
- Additional context tags when useful: `gi`, `no-gi`

### 3.3 Headings & Obsidian Numbering
- The vault uses the **`number-headings-obsidian`** plugin (`auto: true`), which automatically numbers headings (`# 1 ...`, `## 1.1 ...` or `## 0.1 ...`).
- **For new notes:** Write clean, unnumbered Markdown headings starting at `##` (or `#` for large multi-part systems) and let Obsidian handle numbering automatically.
- **When editing existing notes:** Match the existing heading hierarchy of that file. Be careful not to break existing internal anchor links like `[[#...]]`.

### 3.4 Line Breaks (Quartz `HardLineBreaks` Enabled)
- `quartz.config.ts` enables `Plugin.HardLineBreaks()`, meaning **single line breaks render as `<br>`**.
- Keep each paragraph on a **single unwrapped line** (do not hard-wrap prose at 80 characters). Separate paragraphs and sections with blank lines.

### 3.5 Wiki-Links & Graph Connections
- Quartz resolves links with `markdownLinkResolution: "shortest"`.
- Use shortest-path Obsidian wiki-links matching exact filenames (without `.md`):
  - `[[Knee cut pass]]`
  - `[[Headquarters (top)]]`
  - `[[Collar sleeve (bottom)#De la riva hook]]`
  - `[[Guards/Closed guard (bottom)|Closed Guard]]` (aliases allowed when helpful)
- **Check exact filenames before linking** so we don't create dead links or typos (e.g., `[[Butterfly (bottom)]]`, not `[[Butterfly guard (bottom)]]`).
- **Build the graph intentionally:** Whenever a note mentions entering from, countering, or transitioning to another position or technique — or when a match showcases a vault technique — link it with `[[...]]` and propose reciprocal links where valuable.

### 3.6 Video References & Timestamps
- Place primary source link(s) near the top of the note (or at the top of a dedicated section if a note combines multiple instructors/videos):
  ```markdown
  [Reference video (Jon Thomas)](https://www.youtube.com/watch?v=VIDEO_ID)
  ```
- Link specific micro-details, exchanges, or scoring moments inline with timestamped `youtu.be` URLs:
  ```markdown
  [03:12](https://youtu.be/VIDEO_ID?t=192)
  ```

### 3.7 Callouts
Use Obsidian/Quartz callouts sparingly for high-value cues:
- `> [!tip]` — Essential mechanical cues, grip rules, timing triggers, or high-value mat takeaways.
- `> [!warning]` or `> [!caution]` — Common mistakes, counter-attacks to watch out for, or critical defensive breakdowns in a match.
- `> [!info]` — Reference video blocks or positional/match context notes.

### 3.8 Images & Screenshots
- **Visual baseline for every concept/position/technique note:** Every new position, guard, pass, sweep, back take, takedown, or submission note (including newly created missing notes spun off from a match analysis) should include **at least 1–2 basic screenshots** clearly showing the position or submission mechanics alongside a **vetted YouTube instructional reference** (with clickable timestamps). Look online for clear instructional demonstrations (e.g., Jon Thomas, Lachlan Giles, BJJ Fanatics, Jordan Teaches Jiu-Jitsu, Grapplers Guide) whenever a new concept note doesn't already come from an instructional video.
- Obsidian saves images to `./attachments/` inside the note's folder, named `<Note Name>-<N>.png`.
- Embed format:
  - Single image: `![[Knee cut pass-1.png|400]]` or `![[Back Control-1.png|500]]` or `![[Headquarters (top)-1.png|center|400]]`
  - Side-by-side sequence: `![[Note-1.png|450]]![[Note-2.png|450]]`
- Always crop screenshots cleanly to the video frame (no YouTube chrome, sidebars, or black pillarboxes), visually verify every PNG via `read_file`, and set `chmod 644`. If screenshots are not captured yet during a pre-approval proposal, include clickable timestamps rather than broken embeds like `[image:1]`.

---

## 4 Note Templates by Category

Adapt sections to fit the video—skip empty boilerplate sections rather than leaving meaningless placeholders, or mark planned areas explicitly with `TODO` only when part of an active study outline.

### 4.1 A. Technique Note (`Passes/`, `Submissions/`, `Sweeps/`, `Back Takes/`, `Takedowns/`)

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

### 4.2 B. Position / Guard Note (`Guards/`, `Positions/`)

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

### 4.3 C. Concept / System Note (`General/`)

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

### 4.4 D. Match Analysis Note (`Matches/`)

```markdown
---
tags:
  - match-analysis
  - gi
---

[Match video (<Event / Channel>)](https://www.youtube.com/watch?v=...)

- **Athletes:** <Athlete A> (<visual identifier, e.g. White Gi>) vs. <Athlete B> (<Blue Gi>)
- **Event / Ruleset:** <Event & Year, Gi / No-Gi, IBJJF / ADCC / etc.>
- **Result:** <Winner> by <Submission / Points (score)>

<2–3 sentences summarizing the tactical story of the match and decisive turning point.>

## Action sequence (play-by-play)

1. **[00:00–00:45](https://youtu.be/VIDEO_ID?t=0) — Stand-up & guard pull:** <Athlete A> pulls [[Collar sleeve (bottom)]]; <Athlete B> strips the sleeve and steps into [[Headquarters (top)]].
2. **[00:45–01:40](https://youtu.be/VIDEO_ID?t=45) — Passing sequence:** <Athlete B> chains [[Toreando pass]] into [[Knee cut pass]]; <Athlete A> retains with knee shield and transitions to [[De la riva (bottom)]].
3. **[01:40–02:15](https://youtu.be/VIDEO_ID?t=100) — Scoring moment (Sweep, 2 pts):** <Brief summary — see pause breakdown below.>
4. **[02:15–03:30](https://youtu.be/VIDEO_ID?t=135) — Finish (Submission):** <Brief summary — see pause breakdown below.>

## Key moments & pauses (scores & submissions)

### [01:55](https://youtu.be/VIDEO_ID?t=115) — <Scoring Move / Submission> (<Points or Finish>)

![[<Match Name>-1.png|500]]

- **Setup chain:** <What 2–3 moves/dilemmas right before created the opening.>
- **What <Attacker> did properly:** <Exact grips, timing, off-balance, angle, pressure, or chaining that made it succeed.>
- **<Opponent>'s mistake:** <Exact defensive breakdown — missed frame, bad posture, wrong grip priority, late reaction — and what higher-percentage defense would have stopped it.>

> [!tip] Takeaway
> <One-sentence lesson to apply in sparring.>

## Moves & positions in this match

- **Guards & positions:** [[Collar sleeve (bottom)]], [[Headquarters (top)]], [[Back Control]]
- **Passes / sweeps / takedowns:** [[Toreando pass]], [[Knee cut pass]]
- **Submissions:** [[Armbar]]

## Key takeaways

- <Concrete habit, grip rule, or chain to adopt>
- <Concrete defensive mistake to avoid>
```

---

## 5 Quality Checklist Before Proposing

- [ ] **Core concepts / turning points preserved:** For instructionals, is the *why* clearly stated? For matches, is the chronological action sequence accurate, are scoring moments grounded in the **IBJJF ruleset (3-second stabilization + referee hand signal)** rather than lagged scoreboard overlays, and does every scoring moment / submission pause to dissect both what succeeded and the opponent's mistake?
- [ ] **Meticulous & honest about uncertainty:** Every guard, sweep, pass, submission, and referee signal was scrutinized closely (and key match moments visually frame-checked); anything not 100% certain is explicitly marked `[? NEEDS VERIFICATION @ MM:SS]` instead of guessed.
- [ ] **No duplication & missing notes flagged:** Checked all folders in `./bjj/` (including root) for existing notes or stubs, and proposed creating new vault notes for any distinct positions/techniques from the video that don't yet have a note.
- [ ] **Accurate links:** Every `[[...]]` matches an existing note filename (or a newly proposed note being created together).
- [ ] **Reciprocal links proposed:** Connected notes are updated so the Quartz graph stays richly linked in both directions.
- [ ] **Clean formatting:** Proper `tags:` frontmatter, unwrapped paragraphs (Quartz `HardLineBreaks`), valid timestamps, no AI filler.
- [ ] **Screenshots verified (when applying):** Every captured PNG visually inspected via `read_file`, saved to `./bjj/<Folder>/attachments/<Note Name>-N.png` with `chmod 644`.
- [ ] **User review gate respected:** Proposal presented first; files written only after confirmation.

---

## 6 Official IBJJF Ruleset Reference (Match Scoring & Vault Gap Guide)

- **Full Official Rule Book PDF:** `.agents/references/IBJJF_Rules_EN.pdf` (Official IBJJF Rules Book, June 2024 edition — automatically attached by `.agents/scripts/analyze_yt.mjs --mode match`).

### 6.1 Scoring & Stabilization Quick Reference
- **Mandatory 3-second stabilization:** Points for Takedowns, Sweeps, Guard Passes, Knee on Belly, Mount, Back Control, and Back Mount are awarded **only after 3 seconds of continuous stabilization** — watch for the **referee's hand signal** right after those 3 seconds, not the delayed TV scoreboard graphic.
- **2 Points (referee raises 2 fingers):**
  - **Takedown:** Taking a standing opponent to their back, side, or seated position and stabilizing top control for 3 seconds (also covers when top attacks a takedown and bottom pulls guard, if top stabilizes 3s; double-guard pull → first to come up and stabilize for 3s gets an Advantage, not 2 pts).
  - **Sweep:** Starting from **bottom guard** (legs entangled/controlling opponent), inverting the position to end on **top** and stabilizing for 3 seconds. *(Note: Reversals from bottom side control, mount, or turtle without guard do NOT score 2 sweep points under IBJJF rules!)*
  - **Knee on Belly:** Placing the knee/shin closest to the opponent's hips across their belly/chest/ribs while the other leg is posted (foot on mat, knee off mat) with upright control for 3 seconds.
- **3 Points (referee raises 3 fingers):**
  - **Guard Pass:** Moving past the opponent's legs (guard) and establishing perpendicular or longitudinal top control (side control, north-south, knee on belly, mount) with their back/shoulders controlled for 3 seconds. *(Turning to turtle/four-points prevents guard-pass points — typically yields an Advantage if the passer came close.)*
- **4 Points (referee raises 4 fingers):**
  - **Mount / Back Mount:** Sitting astride the opponent's torso (facing them for Mount; chest-to-back with them belly-down for Back Mount) with knees/feet on the mat (up to one arm trapped is allowed, not both arms trapped inside legs) for 3 seconds.
  - **Back Control:** Controlling the opponent's back with **both heels placed inside the thighs** (crossed ankles / body triangle alone does NOT score 4 points until heels are inside the thighs, though transitioning from hooks to body triangle maintains control) and trapping at most one arm for 3 seconds.
- **Advantages (referee extends arm laterally, open palm facing down/side):** Awarded for near-scoring positions that fail to reach 3 seconds, near guard passes where the opponent turtles, or genuine submission attempts that force the opponent into real defensive danger.
- **Penalties (referee makes fist/gesture per foul):** Stalling/fleeing, false guard pull without grip, fleeing out of bounds (fleeing a locked submission = DQ or 2 pts to attacker depending on severity), illegal grips (fingers inside sleeve/pant cuff), reaping/illegal submissions per belt level.

### 6.2 Core IBJJF Positions & Moves to Track in Vault Coverage
Use the IBJJF Rulebook's scoring & legal/illegal technique taxonomy to spot missing notes in `./bjj/` whenever they appear in a match or instructional:
- **Scoring Positions:** `Side control (top/bottom)`, `North South (top/bottom)`, `Knee on belly (top/bottom)`, `Mount (top/bottom)`, `Back Control`, `Back Mount`, `Turtle (top/bottom)`
- **Guards:** `Closed guard`, `Half guard`, `Deep half guard`, `De la riva`, `Reverse de la riva`, `X guard`, `Single leg X`, `50-50`, `Butterfly`, `Collar sleeve`, `Spider guard`, `Lasso`, `Lapel / Worm guard`
- **Takedowns:** `Single leg takedown`, `Double leg takedown`, `Ankle pick`, `Foot sweep`, `Judo throws (Seoi nage, Uchi mata, Ouchi gari, etc.)`
- **Submissions:** `Rear naked choke`, `Collar choke`, `Bow & Arrow choke`, `Cross collar choke`, `Loop choke`, `Ezekiel choke`, `Guillotine`, `Arm triangle / Head & Arm choke`, `Triangle choke`, `Armbar`, `Kimura`, `Americana`, `Omoplata`, `Wrist lock`, `Ankle lock`, `Kneebar`, `Toe hold`, `Calf slicer`, `Bicep slicer`
