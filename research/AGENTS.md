# Research schema

This directory is an LLM wiki plus a blocked autoresearch lab for the history-of-philosophy notes. `CLAUDE.md` in this directory is a pointer here. The site under `src/` is out of scope.

## Permissions

| Path | Who writes | Rule |
| --- | --- | --- |
| `raw/` | Human | READ ONLY and immutable. Agents read files a human has already placed. Agents do not add, rename, or edit anything here. |
| `wiki/` | Agent | Read and write. Keep claims, links, the index, and the log consistent. |
| `program.md` | Human | READ ONLY. Agents do not edit it. |
| `lab/prepare.py` | Human | READ ONLY harness. Agents do not edit it. |
| `lab/train.py` | Agent | The only experiment script an agent may edit, and only after `program.md` is APPROVED and OPEN. |
| `lab/results.tsv` | Agent append | Untracked and append-only. Five columns: `commit`, `metric`, `memory_gb`, `status`, `description`. |
| `research-brief.md` | Nobody | Immutable provenance. |
| `findings.tsv` | Nobody | Immutable provenance. Append was the old loop's rule. This migration does not add rows. |
| `findings-log.md` | Nobody | Immutable provenance. |

Do not acquire raw sources. If a page needs a file that is not already in `raw/`, flag it as missing and stop. Do not download the URL.

## Immutable provenance

`research-brief.md`, `findings.tsv`, and `findings-log.md` stay byte-for-byte as they were when the wiki was seeded. Do not reformat them, retarget them, or "sync" them from the wiki. The brief's old instruction to push cycles to `main` is historical. Do not push `main`, do not merge, and do not rewrite shared history.

## Evidence

Wiki links use `[[page-slug]]`, where `page-slug` is the markdown filename without `.md`. Slugs are unique across `wiki/`. Cite an exact primary locator (section, table, page, Bekker, Stephanus, Akademie, or the edition's own marker) with the raw filename once a human has filed it.

Verdicts:

- **KEEP** only for a Tier-1 primary opened in this ingest: the authors' survey table or results section, or a primary text at a named locator, present as a file in `raw/`. A legacy column that already says `kept` or `T1-primary` is not KEEP.
- **CONTESTED** when two opened Tier-1 sources disagree. Record both sides, both locators, and both `[[page-slug]]` links. Do not average them and do not drop either side.
- **DROP** when the opened sources do not support the claim. Leave the text on the page under the DROP verdict so the rejection stays visible.
- **SUPERSEDED** when a later opened source replaces a claim. Keep the old wording on the page and point to the replacement.
- **LEGACY-UNVERIFIED** is the seed verdict. Legacy findings stay LEGACY-UNVERIFIED until the original is filed in `raw/` and reopened. Do not auto-promote them to KEEP, DROP, CONTESTED, or SUPERSEDED.

Memory is not a source. A search snippet, an encyclopedia lead, a modernization, or an unopened URL is not Tier-1. Stanford Encyclopedia of Philosophy and Internet Encyclopedia of Philosophy locate editions. They do not by themselves KEEP a claim. Russell's history and Bennett's modernizations do not KEEP a claim.

## Pages

- `wiki/sources/` — one page per legacy source URL family.
- `wiki/concepts/` — terms the legacy rows actually use.
- `wiki/entities/` — people and works named by the brief and answered by legacy rows.
- `wiki/syntheses/` — one page per brief question.
- `wiki/index.md` — catalog. Sections, in this order: Sources, Concepts, Entities, Syntheses. Entries inside each section are sorted A–Z by slug. One line: `- [[page-slug]] — summary`.
- `wiki/log.md` — append-only. Do not edit an existing entry.

A page records `Verdict: LEGACY-UNVERIFIED` or a later verdict from the list above, the raw filename or `Raw file: missing`, the claim id, the legacy status as provenance, the locator, and the URL. Claim text copied from `findings.tsv` stays verbatim.

## Log line

Only lines that start with a timestamp are entries. Append at the end. Do not rewrite earlier lines.

```
YYYY-MM-DD HH:MM | [INGEST|QUERY|LINT] | target | summary
```

`target` and `summary` contain no `|`.

## Workflows

**Ingest.** A human has already put a new file in `raw/`. Read that file. Update the source page and the concept, entity, and synthesis pages the file changes. Apply KEEP only with a Tier-1 locator in that file. Flag a missing file instead of fetching it. Update `wiki/index.md`. Append one `[INGEST]` line.

**Query.** Read `wiki/index.md` first, then the pages it points to. Answer with `[[page-slug]]` links and locators. File a reusable answer back into `wiki/syntheses/` or the page it updates. Do not promote a legacy row while doing so. Append one `[QUERY]` line.

**Lint.** Check that every wiki page is in the index, every index slug exists, no page is unlinked, KEEP rows cite a raw file and a locator, CONTESTED pages show both sides, SUPERSEDED text is still present, the index sort holds, and the log lines parse. Append one `[LINT]` line. Do not "fix" provenance by editing `findings.tsv`.

## Lab

`program.md` is DRAFT and BLOCKED until a human approves objective, metric, dataset, harness, time, and memory. Until that approval:

- `lab/prepare.py` and `lab/train.py` stay UNCONFIGURED and exit 2.
- Do not invent a metric or a result row.
- Do not run an experiment.

`lab/results.tsv` is gitignored. If the file is absent, create it with only this header, then append:

```
commit	metric	memory_gb	status	description
```

Never commit that file. Never edit a row that is already there.

## Forbidden

- Editing `raw/`, `program.md`, `lab/prepare.py`, or the three provenance files.
- Downloading or rewriting primary sources.
- Promoting legacy rows to KEEP.
- Experiments, invented metrics, or a results row while the program is DRAFT or BLOCKED.
- `git reset --hard`, history rewrites, force-pushes, pushes to `main`, and merges.
- Editing the application under `src/` from a research pass.
