# plan

Take one feature point or one paragraph of background and produce a plan the user can read directly and hand to another model to execute.

**Direction by default**: upgrade only when the user explicitly asks for "brief" or "detailed" (or says "which files / how to change them"). The user reads the plan, then hands it to another model or implements it in this session.

## Boundaries

- Plan only: no business code, no repo files touched, no branch, no build.
- Code reading is capped per level: none at the direction level; at most 3 target files at the brief level; at the detailed level only the files to change plus their direct callers.
- Write to disk only when the user says "save it / write it to a doc": one file at `docs/{{DOC_PREFIX}}plan-<date>-<slug>.md`. Otherwise the plan stays in the reply.
- No state matrix, no event table, no task document, no acceptance checklist, no implementation step list.
- One feature point at a time: if the user gives several, ask which one first instead of producing several plans side by side.
- If the user says "change it this way / start implementing" in this session, stop planning and edit code by the current repo's `AGENTS.md`.

## Three levels

| Level | Trigger | Code reading | Output |
|---|---|---|---|
| Direction (default) | the user gives a feature point or background | none | one sentence on what changes + one on why, 3 lines max |
| Brief | the user says "brief / be specific / include the Figma link / say how it works" | at most 3 target files | direction + concrete description + 2–4 landing points |
| Detailed | the user says "detailed / which files / how to change them" | the files to change plus direct callers | direction + which files + how each file changes |

- Upgrading fills in only the missing part; the direction sentence is not repeated.
- Downgrading happens only when the user says "just the direction / not so detailed": produce a fresh version with none of the finer detail.
- Unsure which level: take the lower one, deliver the direction, add detail when asked.

## Context log

Two tables live in context and are maintained even when nothing is written to disk:

- `Confirmed`: PRD items, conventions, Figma links and endpoint names the user supplied up front, plus reuse points verified by reading code (`file:symbol`).
- `Pending`: facts without which the plan or the implementation cannot be settled (copy, field sources, permissions, design file), each marked `blocks development` or `not blocking`.

Rules:

- When the user front-loads everything, all of it goes into `Confirmed` and the plan uses it directly; do not ask again.
- Do not print the tables by default; when one item is added or overturned, print one line `New pending: …` or `Overturned: …`. Print the whole table only when the user asks for the list.
- When information is overturned, update the table first, then the plan, and open with "Last turn's X is withdrawn, because Y".

## Level 1 Direction

- Three lines max: the first says what changes and whether it reuses an existing implementation or adds one; the second says what breaks without it.
- No file paths, no endpoint names, no implementation, no steps.
- Example: compute store-list status in WIB instead of local time; the card layout stays as is.

## Level 2 Brief

- The first line is still the verdict: one sentence on what is reused and what is added.
- Then 2–4 `-` lines, each a landing point plus the change: `- add <thing> at <place> in <page / module>, reusing <existing implementation> (file:symbol)`.
- Figma links, endpoint names and conventions the user supplied are carried verbatim: no rewording, no abbreviation.
- Call out ambiguity: interpret a PRD term by what the code does today, then add one line "say so if you meant the other reading".
- No code, no implementation order, no state table.

## Level 3 Detailed

- The first line is the same verdict as the brief level, then two blocks.
- `Files`: one `- file:symbol → add / modify` per line, only files actually read; new files get their full path.
- `How`: one action per line, verb first, with an observable result; reuse existing components, functions and state mappings and say "reuse X" instead of adding an abstraction.
- Endpoint paths, field names and event keys stay as named in code; write `pending` when no source exists.
- When UI work needs this level, read the existing code for structure and reuse points first; never ask when copying/reusing an existing component or when structure is already fixed in code. Ask only for the single missing item (structure / position / Figma node) for a new unknown layout.

## Written file

- Trigger: the user says "save it / write it to a doc / keep a copy".
- Path `docs/{{DOC_PREFIX}}plan-<date>-<slug>.md`; the slug is a short English name for the feature point. If the name exists, append `-2`; never overwrite.
- Only these sections: `# <feature point>`, `Level: …`, `## Plan` (the current level's text verbatim), `## Change points` (detailed level only), `## Confirmed`, `## Pending`.
- After writing, reply with one line: path + level + pending count. Do not paste the file; the document and the reply carry the same plan, never a second version.

## What to ask

- Ask only what changes the level, the change itself or the reuse point; read the code instead of asking what it can answer.
- At most 3 questions per turn, then stop; do not preview later questions.
- One question plus one default: `server time or device time for the status? If unanswered, use WIB.`
- Record missing facts as `pending`; never turn them into conclusions with "as usual / like the existing page".

## Visible reply

- The first line is one verdict in bold, not process, not a paraphrase of the user.
- Then 1–4 `-` lines by level, one per line, no sub-headings, no numbering.
- No "I understand you want…", no summary paragraph, no verification checklist, no naming or comment notes.
- When the user asks for the list, print only the two tables, one line per item.
- Close with one line: ask for brief / detailed to upgrade, or say save to write the file.
