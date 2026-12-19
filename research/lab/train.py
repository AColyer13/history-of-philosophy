#!/usr/bin/env python3
"""Sole mutable experiment script once research/program.md is APPROVED and OPEN.

This revision is UNCONFIGURED. It does not train, score, or append to
research/lab/results.tsv. Agents do not run experiments while program.md
is DRAFT or BLOCKED.
"""

from __future__ import annotations

import sys


def main() -> int:
    print(
        "UNCONFIGURED: research/program.md is DRAFT/BLOCKED. "
        "research/lab/train.py will not run an experiment or write a metric.",
        file=sys.stderr,
    )
    return 2


if __name__ == "__main__":
    sys.exit(main())
