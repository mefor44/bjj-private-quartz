import fs from 'node:fs';
import path from 'node:path';

// Usage:
//   node .agents/scripts/analyze_yt.mjs <youtube_url> <output_md_path> [--mode instructional|match] [--resolution low|medium|high] [--ruleset <pdf_path>] [--no-ruleset] [--notes "optional focus"]

const args = process.argv.slice(2);
let url = '';
let outPath = '';
let mode = 'instructional';
let extraNotes = '';
let rulesetPath = '.agents/references/IBJJF_Rules_EN.pdf';
let useRuleset = true;
let videoResolution = '';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--mode' && args[i + 1]) {
    mode = args[++i];
  } else if (args[i] === '--notes' && args[i + 1]) {
    extraNotes = args[++i];
  } else if (args[i] === '--ruleset' && args[i + 1]) {
    rulesetPath = args[++i];
  } else if (args[i] === '--resolution' && args[i + 1]) {
    videoResolution = args[++i];
  } else if (args[i] === '--no-ruleset') {
    useRuleset = false;
  } else if (!url) {
    url = args[i];
  } else if (!outPath) {
    outPath = args[i];
  }
}

if (!url || !outPath || !['instructional', 'match'].includes(mode)) {
  console.error('Usage: node .agents/scripts/analyze_yt.mjs <youtube_url> <output_md_path> [--mode instructional|match] [--resolution low|medium|high] [--ruleset <pdf_path>] [--no-ruleset] [--notes "..."]');
  process.exit(1);
}

// Default to high resolution for match analysis (wide mat camera + small grips/referee signals)
if (!videoResolution && mode === 'match') {
  videoResolution = 'high';
}

// Load GEMINI_API_KEY from workspace .env without ever printing it
const envPath = path.resolve('.env');
if (!fs.existsSync(envPath)) {
  console.error('Missing .env file in workspace root.');
  process.exit(1);
}
const envText = fs.readFileSync(envPath, 'utf8');
let apiKey = '';
for (const line of envText.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const idx = trimmed.indexOf('=');
  if (idx === -1) continue;
  const k = trimmed.slice(0, idx).trim();
  let v = trimmed.slice(idx + 1).trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    v = v.slice(1, -1);
  }
  if (k === 'GEMINI_API_KEY') {
    apiKey = v;
    break;
  }
}

if (!apiKey) {
  console.error('GEMINI_API_KEY is empty in .env');
  process.exit(1);
}

// Collect existing vault note names (excluding Logs/) to help map existing vs missing moves
function listVaultNotes(dir, baseDir = dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'attachments' || entry.name === 'Logs') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listVaultNotes(full, baseDir));
    } else if (entry.name.endsWith('.md') && entry.name !== 'index.md' && entry.name !== 'Untitled.md') {
      results.push(path.relative(baseDir, full));
    }
  }
  return results.sort();
}

const vaultNotes = listVaultNotes(path.resolve('bjj'));
const vaultListText = vaultNotes.length
  ? `\n\nExisting notes in the user's BJJ vault (./bjj/):\n${vaultNotes.map((f) => `- ${f}`).join('\n')}`
  : '';

const instructionalPrompt = `You are an expert Brazilian Jiu-Jitsu black belt coach analyzing this instructional YouTube video for a personal BJJ Obsidian knowledge graph.
Watch METICULOUSLY — track BOTH the visuals (exact grips, frames, hand/foot/knee/hip/head placements, angles, weight distribution) AND every spoken coaching cue second-by-second.

STRICT METICULOUSNESS & ZERO-GUESSING RULE:
- Pay extreme attention to exact mechanics: distinguish specific guards (e.g., X-Guard vs Single-Leg X vs De La Riva vs Reverse DLR vs Collar-Sleeve vs Lasso vs 50-50), exact grip types (collar vs sleeve vs pant cuff vs ankle vs underhook), and exact left/right limb roles.
- **NEVER guess, extrapolate, or fill in blanks** if a grip, foot hook, angle, or transition is visually obscured, too fast, or ambiguous.
- Whenever you are NOT 100% certain of what you saw, **explicitly mark it inline** with:
  \`[? NEEDS VERIFICATION @ MM:SS: briefly explain what is unclear or what two possibilities could be happening]\`
- Also list every flagged moment in a dedicated **Moments Needing Closer Inspection** section at the end so the user can review those exact timestamps directly.

Provide a thorough, structured, mat-focused breakdown in English with exact MM:SS timestamps:

1. **Metadata**
   - Video title (if visible/stated), instructor / channel, approximate length, Gi vs No-Gi (or both), primary topic/category (Guard / Top Position / Pass / Sweep / Submission / Back Take / Takedown / General Concept).

2. **Core Concepts & Principles (The "Why")**
   - 3-7 fundamental biomechanical principles or strategic rules emphasized in the video. Be crystal clear so no core concept is lost.

3. **Detailed Breakdown (Chronological / By Concept or Variation)**
   - For each position, setup, entry, technique, or variation shown:
     - Exact start-end timestamp (MM:SS)
     - Exact grips (left vs right hand, collar/sleeve/pants/underhook/wrist/etc. — specify what you SEE visually, not just what's vaguely said)
     - Exact body positioning (hips, head, knees, feet, frames, weight distribution)
     - Step-by-step execution & finishing mechanics
     - Critical micro-details ("keep elbow glued", "flare knee outward", "don't put foot on hip before X", etc.)

4. **Opponent Reactions, Common Mistakes & Counters (Decision Tree)**
   - Every mistake warned against and why it fails
   - Every opponent defense/reaction shown: "If opponent does X -> respond with Y / transition to Z" (with timestamps)

5. **Connections to Other BJJ Positions & Techniques**
   - Starting positions/entries (leads from)
   - Follow-up attacks, passes, sweeps, submissions, back takes, or defensive recoveries (leads to)

6. **Best Keyframe Timestamps for Screenshots**
   - 5-10 exact MM:SS timestamps (and total seconds) where the camera shows the clearest visual of a critical grip, frame, alignment, or transition, with a 1-line label of what's shown.

7. **Moments Needing Closer Inspection (Uncertainties)**
   - List every \`[? NEEDS VERIFICATION @ MM:SS: ...]\` flag raised above (or state "None — all grips, hooks, and transitions were clearly visible").${vaultListText}`;

const matchPrompt = `You are an expert Brazilian Jiu-Jitsu black belt coach, certified IBJJF referee, and competition analyst breaking down this BJJ match video for a personal BJJ Obsidian knowledge graph.
The official IBJJF Rule Book PDF is attached alongside the match video — use its EXACT scoring definitions, 3-second stabilization criteria, advantage/penalty rules, and referee hand signals!

STRICT METICULOUSNESS & ZERO-GUESSING RULE:
- Watch EVERY SECOND of the mat action closely. Double-check:
  - **Athlete identity & top/bottom role** at every transition (never confuse Gi/rashguard colors or swap who is on top vs bottom).
  - **Exact guard & hook geometry** — carefully distinguish X-Guard (both hooks controlling hip/thigh underneath standing leg) vs Single-Leg X (outside foot on hip, inside hook) vs De La Riva vs Reverse DLR vs 50-50 vs Collar-Sleeve vs Lasso vs Butterfly vs Closed/Half Guard.
  - **Exact transition mechanics** — carefully distinguish a **sweep** (bottom guard player elevates/wrestles up to top) vs a **guard pull / takedown** (both standing, one pulls into pant grip), and **Back Control** (chest-to-back, hooks inside thighs) vs **Mount** (straddling torso facing opponent).
  - **Exact submission mechanics** — verify limb placement (e.g., Bow-and-Arrow / Sliding Collar Choke vs Rear Naked Choke vs Mounted Triangle vs Armbar vs Kneebar).
- **NEVER guess, hallucinate, or smooth over unclear moments!** If the camera is far away, the referee blocks the view, limbs are tangled, or a fast scramble makes the exact guard, grip, submission, or referee hand signal less than 100% certain:
  - **Explicitly mark it inline** with:
    \`[? NEEDS VERIFICATION @ MM:SS: clearly state what is uncertain, e.g., "X-Guard vs SLX hook placement obscured" or "referee hand signal blocked by camera angle"]\`
  - List EVERY uncertain moment in Section 7 (**Moments Needing Closer Inspection**) with exact MM:SS timestamps so the user can inspect those exact seconds in detail!

CRITICAL TIMING & REFEREE-SIGNAL RULE:
- **NEVER rely blindly on when the broadcast TV/stream scoreboard graphic updates!** Scoreboard operators frequently lag 15–35 seconds behind the mat.
- For EVERY scoring moment and advantage, watch the **actual mat action** AND the **referee's hand signals** (e.g., 2 fingers raised = Takedown/Sweep/Knee on Belly; 3 fingers = Guard Pass; 4 fingers = Mount/Back Control/Back Mount; arm extended laterally with open palm / thumb = Advantage; referee pointing to athlete's colored wrist band!).
- Record THREE distinct timestamps for every score/advantage whenever visible:
  1. **Move Execution timestamp** (when the sweep/pass/takedown/back take/mount/knee-on-belly actually occurs on the mat)
  2. **Stabilization & Referee Signal timestamp** (after the mandatory 3 seconds of stabilization, when the referee raises the hand signal)
  3. **Scoreboard Update timestamp** (if lagged on the overlay, note it separately so there is zero confusion!)

Provide a thorough, structured, mat-focused match breakdown in English with exact MM:SS timestamps:

1. **Match Metadata**
   - **Athletes:** Full names (if shown/stated) AND clear visual identifiers for each (e.g., Blue Gi vs White Gi, referee's wristband side if visible) so there is zero ambiguity.
   - **Event / Year / Ruleset:** Gi or No-Gi, IBJJF / ADCC / etc.
   - **Match Duration & Final Outcome:** Final score, advantages, penalties, submission type (if any), and winner.
   - **High-Level Tactical Story:** 2-4 sentences summarizing the overarching match narrative.

2. **Chronological Sequence of Actions (Play-by-Play Flow)**
   - Break the match into clear sequential phases from start to finish with exact MM:SS timestamps (and total seconds).
   - For EVERY exchange, describe:
     - Starting grips & position
     - Every concrete move, guard transition, pass attempt, sweep attempt, scramble, defensive retention, or submission attempt
     - Exact IBJJF scoring events right where they actually happen on the mat (noting both the move, the 3-second stabilization, and the referee's signal!).

3. **Deep-Dive Pauses: Scoring Moments, Advantages & Submissions (IBJJF Rulebook Applied)**
   - For EACH scoring moment (2 pts Takedown/Sweep/Knee on Belly, 3 pts Guard Pass, 4 pts Mount/Back Control/Back Mount), significant Advantage, and Submission:
     - **Move Timestamp / 3s Stabilization & Ref Signal Timestamp / Scoreboard Timestamp**
     - **IBJJF Rule Basis:** Exact IBJJF criterion satisfied (e.g. Article 4 — Sweep from guard with 3s stabilization; Guard Pass past legs into chest-to-chest/side control for 3s; Back Control with both heels inside thighs for 3s; Advantage for near-pass/near-sub/etc.).
     - **Preceding Setup Chain:** The 2–3 preceding actions/dilemmas that created the opening.
     - **What the Attacker Did Properly:** Concrete mechanical & tactical details (grips, timing, off-balancing/kuzushi, angles, frames, pressure, chaining).
     - **Opponent's Mistake / Breakdown:** Exact defensive error, missed frame, compromised posture, wrong grip priority, or late reaction — and what higher-percentage defense would have stopped it.

4. **Vault Coverage Audit: Techniques & Positions Used (Existing vs. Missing)**
   - Cross-reference every technique, guard, position, pass, sweep, back take, takedown, and submission that appeared in this match against the user's existing vault list below:
     - **Already in vault:** exact matching filename.
     - **MISSING from vault (should be created):** list every distinct movement/position used in this match that has no note yet, with its recommended folder (Guards/, Positions/, Passes/, Sweeps/, Submissions/, Back Takes/, Takedowns/).

5. **Key Tactical Takeaways**
   - 3–6 concrete, mat-applicable lessons (habits/chains to adopt + mistakes to avoid).

6. **Best Keyframe Timestamps for Screenshots**
   - 6–10 exact MM:SS timestamps (and total seconds) capturing the clearest camera angles of the **actual move execution, referee signals, turning points, opponent mistakes, and submission finish**, each with a 1-line label.

7. **Moments Needing Closer Inspection (Uncertainties)**
   - List every \`[? NEEDS VERIFICATION @ MM:SS: ...]\` moment where a guard variant, grip, transition, submission, or referee hand signal was not 100% visually certain, with exact timestamps and what specifically needs human/frame verification (or state "None — all actions and referee signals were 100% visually clear").${vaultListText}`;

const basePrompt = mode === 'match' ? matchPrompt : instructionalPrompt;
const finalPrompt = extraNotes ? `${basePrompt}\n\nAdditional user focus:\n${extraNotes}` : basePrompt;

const inputParts = [{ type: 'text', text: finalPrompt }];

if (mode === 'match' && useRuleset) {
  const absRuleset = path.resolve(rulesetPath);
  if (fs.existsSync(absRuleset)) {
    const pdfBase64 = fs.readFileSync(absRuleset, { encoding: 'base64' });
    inputParts.push({
      type: 'document',
      data: pdfBase64,
      mime_type: 'application/pdf',
    });
    console.log('Attached IBJJF ruleset PDF:', rulesetPath);
  } else {
    console.warn('Warning: ruleset PDF not found at', absRuleset);
  }
}

const videoPart = { type: 'video', uri: url };
if (videoResolution) {
  videoPart.resolution = videoResolution;
  console.log('Video resolution:', videoResolution);
}
inputParts.push(videoPart);

const body = {
  model: 'gemini-4-hydrogen',
  input: inputParts,
};

const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-goog-api-key': apiKey,
  },
  body: JSON.stringify(body),
});

const text = await res.text();
if (!res.ok) {
  console.error(`API error ${res.status}: ${text.slice(0, 1000)}`);
  process.exit(1);
}

const data = JSON.parse(text);
fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
const rawPath = outPath.replace(/\.md$/, '.json');
fs.writeFileSync(rawPath, JSON.stringify(data, null, 2));

let outputText = data.output_text || '';
if (!outputText && Array.isArray(data.outputs)) {
  outputText = data.outputs
    .filter((o) => o.type === 'text' && o.text)
    .map((o) => o.text)
    .join('\n\n');
}
if (!outputText && Array.isArray(data.steps)) {
  outputText = data.steps
    .filter((s) => s.type === 'model_output' && Array.isArray(s.content))
    .flatMap((s) => s.content)
    .filter((c) => c.type === 'text' && c.text)
    .map((c) => c.text)
    .join('\n\n');
}

fs.writeFileSync(outPath, outputText);
console.log('Mode:', mode);
console.log('Saved analysis to:', outPath);
console.log('Status:', data.status);
if (data.usage) {
  console.log('Usage:', JSON.stringify(data.usage));
}
console.log('Output length (chars):', outputText.length);
