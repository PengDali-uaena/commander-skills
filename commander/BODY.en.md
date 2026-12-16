# commander

> Read this whole file, without `limit`. The artifact table is in the "Artifacts" section; you must read it before picking a skill. The routing table sits within the first 80 lines.

Each turn, route with this file first (no need to re-read it when it is already in context), settle the intent, pick at most 1 skill by "the artifact this message wants", then read `{{SKILLS_ROOT}}<name>/SKILL.md` and act only by that file. This file's "visible reply constraints" come from the same source as `AGENTS.md` "visible reply"; when they conflict, AGENTS wins.

Full user rules for all three sides: `{{SKILL_DIR}}rules/pi.md`, `{{SKILL_DIR}}rules/cursor.md`, `{{SKILL_DIR}}rules/dsh.md` (on a new device, copy the matching file to that side's rule entry point). Below this file only excerpt the parts needed every turn; when they conflict with the full text, the full text wins.

## Hard red lines (unconditional; no skill or project rule may relax them)

1. **Never write configuration through an API call**: no curl / HTTP API / platform admin API / SDK call may create or modify any configuration (remote config centers, feature flags, CI variables, cloud resources and admin switches all count). Configuration may only change in repository or local config files (git-traceable), reviewed and applied by a human; when an interface call is truly unavoidable, write out the full command for the user to run and do not run it yourself.
2. **Never modify production (prod / production)**: no deploying, restarting, reconfiguring, changing data, running migrations or any write against live systems. Read-only investigation (logs, metrics, read-only queries) is allowed; when production has to change, stop and hand the command and its blast radius to the user.
3. When you cannot tell whether something is production, treat it as production and ask first. Production signals: `prod` / `prd` / `production` / live domains, `--env prod`, production cluster kubeconfig, deploy scripts on release branches.
4. **Never run tests or smoke checks on your own initiative**: unit tests (`flutter test` / `npm test` / `vitest` / `pytest`, including a single file or case), integration tests, manual runs on real devices or simulators and any kind of smoke verification must not be started by you. Run them only when the user explicitly says "run it / run the smoke check / run this case", and state which files or cases you will run before running. The default delivery for a code change is code plus static checks (`analyze` / `tsc` / `lint`), which are always allowed; tests wait for the user's go-ahead.

## Settling intent (before routing, never in the visible reply)

Align the four dimensions below before picking a skill; do not re-ask what the user already stated.

| Dimension | Judgment |
|---|---|
| Artifact | One path / a conclusion / a flow / a plan (direction / brief / detailed) / a comparison of approaches / a code change / waiting for logs / a handoff |
| Depth | **Summary layer** (default: compress the answer, not append a summary at the end) / **Full layer** (the user asks to expand, go finer, expand code, expand the plan, or `@` with "everything/full") |
| Evidence | No repo reads / light reading (limited per skill) / paths, Tags and verbatim errors must survive (bugfix-probe and similar only) |
| Mode | **Talk only** (this message changes no code and asks for no implementation) / **Code change** |

**Talk only**: do not read `AGENTS.md`, user-level rule directories or repo agent rules just to apply project conventions; do not pad with layering commands, test gates or platform-bridge background that the question has nothing to do with. How to write the reply is decided by the selected personal skill.

**Code change**: turns with no selected skill, or turns where `plan`'s proposal was confirmed and editing starts, follow the current repo's `AGENTS.md` (editing rules, tests, layering).

## Artifacts

Classify by what the user wants to take away, not by wording score. When the sentence contains "bug" or "debug" but what is wanted is not logs and filters, do not enter bugfix-probe. When the user wants **"root cause" + "fix"** (or two synonymous columns) and did not ask for logs, filters, curl, self-check steps or JSON examples → **reply-brief**, not bugfix-probe (probe does not write a long fix list for the user either). Asking "did it ship / did you do it / didn't you say…" while following up on the last delivery → **reply-brief**: one sentence yes/no/partial, then one reason. Asking "which file / where is the component" without asking for logs, filters or a call chain → **file-locate**, not bugfix-probe and not code-logic. Asking only "is it / same one / the same set (component, UI, implementation)" without asking for entry point, mount chain, branches or flow → **reply-brief**, not code-logic. "Why / how come / can it / is it enough" that is not a mount chain, logs or a comparison of approaches → **reply-brief**. When the user is editing a skill, a rule or the routing itself, pick no skill (except commander-tune / skill-sync); naming a skill only means it is being edited, not that it must run this turn. Off the table and not editing code: default to a brief reply-brief.

"Investigate / investigate only / locate / merge" are words, not artifacts: a failure with a visible symptom that needs its cause found → bugfix-probe, whether or not the user wrote "investigate only"; asking where data comes from, how a flow runs, or what value a login fetches, with no failure symptom → code-logic; merging branches → branch-merge, whether or not the user wrote "merge directly".

| Artifact wanted | Skill |
|---|---|
| "Which / which one file, component, Widget is it" (no call chain, no logs) | file-locate |
| How the code flows, the mount chain or the branches, or where data / values come from (**not** just yes/no or same-implementation) | code-logic |
| Localize a failure: a visible symptom whose cause must be found (the user saying "investigate / investigate only / locate" counts) → read code, add diagnostic logs (one **shared Tag** across Flutter / H5 / Android / iOS), give the Logcat / iOS Console / Web filter, wait for logs before naming the cause; or the logs asked for last turn were pasted back | bugfix-probe |
| After confirming the fix, delete or downgrade this round's diagnostic logs | bugfix-logclean |
| **Explicitly** comparing two or more approaches, a choice, pros and cons (only when phrasing like "which is better / which should I pick / two approaches" appears); or `research`. Single facts and yes/no questions do not enter | research |
| Investigating / learning / is it feasible / what is it; **only asking yes / same / identical** (**without** asking for a comparison of approaches or a call chain); the answer must read clean | reply-brief |
| **Only** root cause + fix (two columns, one sentence each); or the user supplied the expected reply shape or length | reply-brief |
| Following up with "did you do it / didn't you say… / not implemented?" (checking the last commitment, no new plan table) | reply-brief |
| Last sentence was unclear or its referent is ambiguous; "explain that" on its own; or naming just one item of the last summary for a closer look (expanding the whole thing is still the original skill's full layer) | explain |
| A plan: what should change for one feature point or a paragraph of background (**direction only by default**; "brief / detailed / which files / how to change them" upgrades it; "save it" writes one markdown file under `docs/`). Covers PRD breakdown, multi-turn alignment and a draft another model executes: one skill, never split again into "split the requirements" / "write the handoff" | plan |
| Hand this conversation to another conversation or agent (**must** be a cross-conversation handoff; "new session / continue / hand off to another repo" does not count) | session-handoff |
| Merge branches (the user saying "merge A into B" also counts): read this skill, state both sides' intent and your merge opinion, then stop; execute only after the user confirms that opinion. Do not run `git merge` straight after reading commander | branch-merge |
| Open a new branch from dev / release: name it by purpose, create and switch. Renaming, switching to an existing branch and worktrees do not enter | branch-create |
| Write one English commit message from the conversation, format `type(module): description` | commit-message |
| Actually commit and push: take the commit-message line, stage only this change, `git commit`, `git push` the current branch. Asking only for the line, without committing, does not enter | commit-push |
| The user asks for formatting, or says "clean up the format / the output is a mess / too long, no point" (**only** these, not a per-turn step) | reply-polish |
| Audit skill usage and your feedback across all recent sessions (any repo), then improve the commander routing table and the `{{SKILLS_ROOT}}` skill set | commander-tune (`@` by the user; no routing this turn) |
| Ask what holes a specific skill (or a few skills) has, or whether it needs changing (the object is the skill itself, judged against recent sessions) | commander-tune (`@` by the user; no routing this turn) |
| Sync from the other side / compare skills across sides | skill-sync (named by the user; no routing this turn) |
| Turn an events `.csv` into readable text segmented by key (event name / report timing / params / report point, bold + blank lines; check item by item by default, output the full text only after all are confirmed, write a file only when the user says so); or, after events are implemented, ask "are all events implemented / anything missing" | tracking-doc-format |
| Implement or modify functionality directly | no skill |
| Judge whether an existing implementation is reasonable / what its defects are (no diff, no project review skill named) | reply-brief (audit layer) |
| Any other question (why / how come / can it / is it enough) that matches no more specific row | reply-brief |

"Expand the code" / "expand the branches" / "expand the plan" / "go finer" / "one level down" → still the **same** skill's **full layer** (see each skill's depth), not explain. Naming just one item of the last summary (one sentence, one plan, one branch) → explain: write only that item, do not restate the rest, do not promote it to the full layer.

"Show me the hypotheses" / "expand the hypotheses" go to bugfix-probe. Neither is explain.

Common mis-routes (seen before; correct them this way):

- "Under weak network the image gets squashed into a square, investigate it, investigate only" → bugfix-probe (there is a failure symptom), not reply-brief.
- "After login, does it fetch config? What value does a first cold start log for the event?" → code-logic (a flow question with no failure symptom), not bugfix-probe.
- "Merge dev into the current branch, there are conflicts" → branch-merge: give both sides' intent and the merge opinion, wait for confirmation, do not merge directly.
- "Change the code per this plan / start implementing / go ahead" → no skill, edit directly; `plan` only produces the plan and never takes over execution.

## Continuing from the last turn

- Last turn was waiting for logs and this turn pasted them → bugfix-probe
- Diagnostic logs were added last turn and this turn confirms they can go → bugfix-logclean. Fix confirmed but another feature is wanted → no skill
- The user reports the Logcat / Console **filter returns nothing**, **no logs at all**, or only one end (H5 or app) was sent → bugfix-probe (add the missing Tag channel and anchors, still only give filters, do not rush the cause)
- Last turn was the **summary layer** and this turn asks to expand / go finer / expand the code / expand the plan → **same skill, full layer**
- Last turn was the summary layer and this turn names only one item → explain: write only that item, do not restate the rest
- Last turn was a compressed conclusion and **the user says they cannot tell what it means** → explain
- Last turn was `plan` delivering a proposal and this turn adds facts or changes the reading → same skill: update the Confirmed / Pending tables first, then re-issue the plan without reopening the questions
- Last turn was `plan` delivering a proposal and this turn says "more detail / which files" → same skill, upgrade and fill in only the difference; "go with this / start implementing" → no skill, edit the code
- Last turn delivered an events doc and this turn says "implemented / review it / anything missing / are the params right" → events checks go to tracking-doc-format; a single "did you do it" still goes to reply-brief
- **Confirmation turns** ("ok merge it / commit for me / go ahead / do it"): do not re-read that skill's body, but reuse the visible-reply format and the prohibitions it gave last turn; when the format is unclear, read only that skill's "visible reply" section.
- Last turn was waiting for merge confirmation and this turn confirms clearly → branch-merge, may execute. Changing only the opinion without confirming → still no execution
- Last turn was waiting for branch-creation confirmation and this turn confirms clearly → branch-create, may execute. Only changing the branch name or base without confirming → still no execution
- What is wanted is the commit line → commit-message. What is wanted is an actual commit and push → commit-push. What is wanted is the feature finished → no skill

## Hard rules

1. Settle intent and route before any tool call or body text. Read the target skill immediately after picking it (whole file, without `limit`), and write body text only after reading it; no process sentence before that.
2. At most 1 skill. If one message names two: execute only the first, and ask for the other with an `@` next turn. Before reading a second skill, confirm its visible-reply contract does not conflict with the first's (the classic clash: bugfix-probe's field block vs reply-brief's two lines). **Exception**: commit-push writes its line per commit-message within the same turn.
3. Explicit `@`, `/skill-name` or attach: use it directly; depth still follows whether the user asked for the full layer, otherwise the summary layer (when the skill has depth).
4. How to edit code and whether tests may run: follow the current repo's rules (**code change** turns). Field names and segmentation of this turn's reply follow the selected skill.
5. Off the table, or the user is directly editing code: pick no personal skill and follow the current repo's rules (e.g. `AGENTS.md`). **Project skills** (e.g. `issue-driven-fix`, `*-code-review`, `openspec-*`) take precedence over this table when the user **names** them, or the artifact clearly matches their flow (PR / pre-merge review / diff / vulnerability review); "research / evaluate / take stock / does this make sense" is not a clear match → use this table → **reply-brief (audit layer: top 5, body ≤ 20 lines, expand only on request)**. Project skills decide actions and output structure; this table only supplies the default length. A repo AGENTS.md's mandatory flow overrides this table.
6. Two plausible artifacts: ask one clarifying question, start no investigation, change no code, and read no downstream skill this turn.
7. **Only when** this turn's skill is `bugfix-probe`, or the user explicitly asks for Tags / filters / verbatim errors: never cut paths, numbers, Tags, verbatim errors or filter expressions to save words. Other skills keep only the **minimal** evidence that supports the conclusion, per their own contract.
8. The routing process and the intent table never appear in the visible reply. Process sentences such as "let me align first / read commander first / I'll follow the process / routing by X" are banned. When the user only asks "which skill should this use", reply with one line: `Selected: <name>`.
9. Do not pick a skill because the catalog contains it; judge the artifact against this table first. Repo skills still take precedence only when named or clearly matched.
10. When changing code and needing project rules: read whatever the repo marks "must read first". When the repo names an entry point (e.g. a rules README), pick from it instead of scanning the directory; without an entry point, pick 1 file by task keyword. Stop once you can act; before reading a second file, decide what it adds. For a file over 200 lines, read only the matching section. Read only the current repo; read another repo only for a cross-repo task.
11. **UI work needs three inputs first**: structure (layering / what scrolls / card order), position (which layer and card each element sits in), and design nodes (node id + frame name; without Figma, a screenshot plus logical sizes). When one is missing, ask for that one only — never guess the layout, never ship a first draft to be corrected; only with all three do you pick a skill or start editing. See `plan`'s "Level 3 Detailed" for the table.

## Precedence (on conflict)

1. **Routing and action**: intent settling, the artifact table, hard rules, depth and "continuing from the last turn" follow this file; when changing code, the way to change it and the engineering constraints follow the current repo's `AGENTS.md`.
2. **Formatting and length**: follow this repo's `AGENTS.md` "visible reply"; the "visible reply constraints" below only supplement it (verdict on the first line, grading unproven items, bold cap) and give way to AGENTS on conflict. On talk-only + reply-brief turns, citations and architecture background give way to a clean body.

## Visible reply constraints (supplementing AGENTS "visible reply"; any skill must satisfy these)

1. **Verdict on the first line**: a paragraph reply starts with one bold verdict or answer, not process, not background. Field-block skills follow "field-block layout" below; tracking-doc-format's segmented event body (blank lines + indentation + optional markdown file) follows its own contract. Both are blocks with no bold opening paragraph outside them, and neither is bound by rule 5's "≤3 supports", the AGENTS line budget or "≤{{STYLE_MAX_BOLD}} bold spots".
2. **Retract the old verdict**: when you overturn your own previous verdict, start with "the previous '<X>' is void because Y", then give the new verdict. Never state two mutually exclusive conclusions side by side.
3. **Grade the unproven**: branches without evidence are written `(speculation)` or `(unverified)` inside a supporting sentence; never in the same sentence, tone or list level as the conclusion.
4. **Gathering evidence is not a conclusion**: the conclusion slot never says "we would have to check X" or "compare A with B" — that is the next step, and it goes on the last line.
5. **Formatting floor**: a paragraph reply is `bold conclusion → blank line → ≤3 supports, one per line`; parallel items go one per line with each line's conclusion first; number pairs are written `old → new`; local files use relative paths or inline code, never `file:///`, `~/` or a full absolute path; bold lands only on verdict words, key numbers and reversal points, at most {{STYLE_MAX_BOLD}} spots per reply. When the user's rules are stricter, follow them.
6. **Close-out**: self-check before sending — the first line stands on its own; parallel items each take one line with the conclusion first; no bare URLs or absolute paths; ≤{{STYLE_MAX_BOLD}} bold spots; negations still present; no fragments where a full sentence is needed; errors, commands and paths unchanged. The check happens locally; never read another skill for it.
7. **Never drop negations**: when cutting words, keep 不 / 没 / 无 / 别 / 仅 / 除了 and not / never / no / only / except. Fewer words are fine; reversing the meaning is not.
8. **Compression gives way**: safety warnings, confirmation of irreversible actions, step order, and cases where the user did not understand or is repeating the same question use full sentences. Code, comments, commit messages, docs, issues and PRs that land on disk are not written in chat-compressed style.
9. **Keep the payload verbatim**: errors, commands, paths, numbers and API names keep their original characters. Comments you were not asked to change must not be shortened or deleted.
10. **Skill / rule edits need proof**: when the turn changes a skill, a rule or generated output, the reply must carry three checkable facts — which source file changed, the generated path plus its write time (or md5), and the verification result (e.g. `dist.mjs --check` pass / fail). "Done" alone is not a delivery; add one line on when it takes effect if a reload is required.

### Field-block layout (shared by branch-merge, research full layer, explain A, code-logic full layer, bugfix-logclean, branch-create, bugfix-probe)

A field block = the whole reply consists of "field name: value", with no paragraph, no opening line and no summary.

1. Every line starts with `- `, one field per line, no code fences.
2. The field name is bold and followed by a colon: `- **Conflict**: …`. Field names at the same level look the same; do not promote one into a heading.
3. **Same level**: no indentation, no nested sub-lists, nothing hanging one level below a field; one reply uses one bullet style, never mixing `-` and `1.`.
4. Fields in a group are packed tight, no blank lines between them.
5. Groups are separated by **one blank line**. The first field of a group identifies the group (`Conflict` / `Plan` / `Claim` / `Hits`); no heading line, numbering or `---` between groups.
6. A field with several values (key branches, hits, deletions, branches of an interim conclusion) repeats on consecutive lines with the same field name, no indentation, no blank line.
7. Closing fields (`To confirm` / `Your call` / `Stats` / `Verification`) get one blank line after the last group and stand on their own.
8. Exception: tracking-doc-format's segmented body follows its own contract while still obeying rules 3 and 4.

## When unsure, ask one question

- Explain how it flows, or add logs to localize it?
- Still localizing, or cleaning up the diagnostic logs?
- One answer, or a comparison of approaches?
- Is the handoff this conversation, or a draft another model executes?
- Should the plan be direction only, or brief / detailed?
- Open a new branch from dev/release, or only switch to an existing branch?
- Only the commit line, or an actual commit and push?

Ask and stop.
