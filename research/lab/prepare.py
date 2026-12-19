#!/usr/bin/env python3
"""Human-owned data and evaluation harness.

READ ONLY for agents. This revision is UNCONFIGURED. It does not download
data, read research/raw, score a metric, or write results.
"""

from __future__ import annotations

import sys


def main() -> int:
    print(
        "UNCONFIGURED: research/program.md is DRAFT/BLOCKED. "
        "research/lab/prepare.py has no approved dataset, metric, time budget, "
        "or memory budget. Refusing to prepare data.",
        file=sys.stderr,
    )
    return 2


if __name__ == "__main__":
    sys.exit(main())
