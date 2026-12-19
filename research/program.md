# Program

Status: DRAFT
Gate: BLOCKED

This file is human READ ONLY. Agents do not edit it. No experiment runs while Status is DRAFT or Gate is BLOCKED.

The philosophy brief in `research-brief.md` is a locked question list for the wiki. It is not an approved lab objective, and it does not name a metric.

## Required approvals

Each slot stays UNAPPROVED until a human replaces the token with a concrete value. The gate opens only when all six values are filled and the human sets Status to APPROVED and Gate to OPEN.

- objective: UNAPPROVED
- metric: UNAPPROVED
- dataset: UNAPPROVED
- harness: UNAPPROVED
- time: UNAPPROVED
- memory: UNAPPROVED

## While this file is DRAFT or BLOCKED

- Leave `lab/prepare.py` and `lab/train.py` fail-closed. Both exit 2 and print UNCONFIGURED.
- Do not invent a metric, a dataset path, a time budget, or a memory budget.
- Do not append a data row to `lab/results.tsv`.
- Do not download or rewrite sources into `raw/`.

## When a human opens the gate

`lab/train.py` is the only file the agent may change for an experiment. `lab/prepare.py` stays the human-owned harness. Append one row per run to `lab/results.tsv`. That file is untracked. The header is committed nowhere. Columns, tab-separated:

```
commit	metric	memory_gb	status	description
```

`commit` is the short git hash of the experiment. `metric` is the number the approved metric printed. `memory_gb` is peak memory in gigabytes. `status` is the outcome token the approved program names. `description` is one line and contains no tab. Do not edit a row after it is appended. Do not commit `lab/results.tsv`.

## Not yet decided

No objective is declared. No metric is declared. No dataset is declared. No harness beyond the fail-closed stub is declared. No time budget is declared. No memory budget is declared.
