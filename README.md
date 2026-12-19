# History of Philosophy

A zero-dependency static site for the history of philosophy: chronological thinkers, works, arguments, and where the profession stands today, including the 2009 and 2020 PhilPapers surveys.

The pages are rendered from the research wiki in `research/wiki/`. Each entry keeps the verdict, locator, and claim identifiers recorded there. A legacy `kept` row is not a wiki KEEP.

## Live site

[https://acolyer13.github.io/history-of-philosophy/](https://acolyer13.github.io/history-of-philosophy/)

## Local build

```bash
node scripts/build.js
```

The script parses the wiki markdown with Node’s built-in `fs` and `path` modules, writes an allowlisted `_site/` directory, and checks for empty entries, broken internal links, and leaked research files. Open `_site/index.html` through a local static server so `./data/wiki.json` can load.

```bash
python3 -m http.server 4173 --directory _site
```

Then visit [http://localhost:4173](http://localhost:4173). Routes use hashes, for example `/#/timeline` and `/#/entry/plato`.
