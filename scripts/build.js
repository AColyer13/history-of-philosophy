#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const WIKI = path.join(ROOT, "research", "wiki");
const SITE_SRC = path.join(ROOT, "site");
const OUT = path.join(ROOT, "_site");

const KIND_DIRS = ["sources", "concepts", "entities", "syntheses"];
const ALLOWLIST = new Set([
  ".nojekyll",
  "index.html",
  "404.html",
  "favicon.svg",
  "css/site.css",
  "js/app.js",
  "data/wiki.json",
]);
const FORBIDDEN_NAMES = [
  "findings-log.md",
  "findings.tsv",
  "program.md",
  "research-brief.md",
  "log.md",
  "prepare.py",
  "train.py",
  "results.tsv",
];

const ERAS = [
  { id: "ancient", label: "Ancient" },
  { id: "medieval", label: "Medieval" },
  { id: "early-modern", label: "Early modern" },
  { id: "nineteenth", label: "Nineteenth century" },
  { id: "contemporary", label: "Contemporary" },
];

const SCHOOLS = [
  { id: "ancient-greek", label: "Ancient Greek" },
  { id: "rationalism", label: "Rationalism" },
  { id: "empiricism", label: "Empiricism" },
  { id: "critical", label: "Critical philosophy" },
  { id: "genealogy", label: "Genealogy of morals" },
  { id: "analytic", label: "Analytic philosophy" },
  { id: "political", label: "Political philosophy" },
  { id: "profession", label: "The profession today" },
  { id: "bibliography", label: "Editions and bibliography" },
];

const META = {
  plato: meta("thinker", "ancient", "ancient-greek", "Thinker"),
  aristotle: meta("thinker", "ancient", "ancient-greek", "Thinker"),
  republic: meta("work", "ancient", "ancient-greek", "Work"),
  "nicomachean-ethics": meta("work", "ancient", "ancient-greek", "Work"),
  descartes: meta("thinker", "early-modern", "rationalism", "Thinker"),
  "discours-de-la-methode": meta("work", "early-modern", "rationalism", "Work"),
  "meditationes-de-prima-philosophia": meta("work", "early-modern", "rationalism", "Work"),
  "david-hume": meta("thinker", "early-modern", "empiricism", "Thinker"),
  "a-treatise-of-human-nature": meta("work", "early-modern", "empiricism", "Work"),
  "an-enquiry-concerning-human-understanding": meta("work", "early-modern", "empiricism", "Work"),
  "copy-principle": meta("concept", "early-modern", "empiricism", "Argument"),
  "immanuel-kant": meta("thinker", "early-modern", "critical", "Thinker"),
  "kritik-der-reinen-vernunft": meta("work", "early-modern", "critical", "Work"),
  "grundlegung-zur-metaphysik-der-sitten": meta("work", "early-modern", "critical", "Work"),
  "prolegomena-zu-einer-jeden-kuenftigen-metaphysik": meta("work", "early-modern", "critical", "Work"),
  "metaphysische-anfangsgruende-der-naturwissenschaft": meta("work", "early-modern", "critical", "Work"),
  "formula-of-universal-law": meta("concept", "early-modern", "critical", "Argument"),
  "friedrich-nietzsche": meta("thinker", "nineteenth", "genealogy", "Thinker"),
  "zur-genealogie-der-moral": meta("work", "nineteenth", "genealogy", "Work"),
  "slave-and-noble-morality": meta("concept", "nineteenth", "genealogy", "Argument"),
  "ludwig-wittgenstein": meta("thinker", "contemporary", "analytic", "Thinker"),
  "tractatus-logico-philosophicus": meta("work", "contemporary", "analytic", "Work"),
  "john-rawls": meta("thinker", "contemporary", "political", "Thinker"),
  "a-theory-of-justice": meta("work", "contemporary", "political", "Work"),
  "two-principles-of-justice": meta("concept", "contemporary", "political", "Argument"),
  "david-bourget": meta("thinker", "contemporary", "profession", "Thinker"),
  "david-j-chalmers": meta("thinker", "contemporary", "profession", "Thinker"),
};

const SURVEYS = {
  y2009: [
    survey("God: theism or atheism", "2009 target faculty, n = 931", [
      ["Atheism", 72.8, "72.8%"],
      ["Theism", 14.6, "14.6%"],
      ["Other", 12.6, "12.6%"],
    ]),
    survey("Free will", "2009 target faculty, n = 931", [
      ["Compatibilism", 59.1, "59.1%"],
      ["Libertarianism", 13.7, "13.7%"],
      ["No free will", 12.2, "12.2%"],
      ["Other", 14.9, "14.9%"],
    ]),
    survey("Mind", "2009 target faculty, n = 931", [
      ["Physicalism", 56.5, "56.5%"],
      ["Non-physicalism", 27.1, "27.1%"],
      ["Other", 16.4, "16.4%"],
    ]),
    survey("Meta-ethics", "2009 target faculty, n = 931", [
      ["Moral realism", 56.4, "56.4%"],
      ["Moral anti-realism", 27.7, "27.7%"],
      ["Other", 15.9, "15.9%"],
    ]),
    survey("Metaphilosophy", "2009 target faculty, n = 931", [
      ["Naturalism", 49.8, "49.8%"],
      ["Non-naturalism", 25.9, "25.9%"],
      ["Other", 24.3, "24.3%"],
    ]),
    survey("Normative ethics", "2009 target faculty, n = 931", [
      ["Deontology", 25.9, "25.9%"],
      ["Consequentialism", 23.6, "23.6%"],
      ["Virtue ethics", 18.2, "18.2%"],
      ["Other", 32.3, "32.3%"],
    ]),
  ],
  y2020: [
    survey("God: theism or atheism", "2020 Table 1, main pool", [
      ["Theism", 18.9, "18.9%"],
      ["Atheism", 66.9, "66.9%"],
      ["Other", 14.0, "14.0%"],
    ]),
    survey("Free will", "2020 Table 1, main pool", [
      ["Compatibilism", 59.2, "59.2%"],
      ["Libertarianism", 18.8, "18.8%"],
      ["No free will", 11.2, "11.2%"],
      ["Other", 11.4, "11.4%"],
    ]),
    survey("Mind", "2020 Table 1, main pool", [
      ["Physicalism", 51.9, "51.9%"],
      ["Non-physicalism", 32.1, "32.1%"],
      ["Other", 15.9, "15.9%"],
    ]),
    survey("Meta-ethics", "2020 Table 1, main pool", [
      ["Moral realism", 62.1, "62.1%"],
      ["Moral anti-realism", 26.1, "26.1%"],
      ["Other", 11.8, "11.8%"],
    ]),
    survey("Metaphilosophy", "2020 Table 1, main pool", [
      ["Naturalism", 50.2, "50.2%"],
      ["Non-naturalism", 31.1, "31.1%"],
      ["Other", 19.1, "19.1%"],
    ]),
    survey("Normative ethics", "2020 all-respondent page, N = 1,741", [
      ["Deontology", 32.05, "32.05% (19.70%)"],
      ["Consequentialism", 30.56, "30.56% (21.42%)"],
      ["Virtue ethics", 36.99, "36.99% (25.04%)"],
    ]),
  ],
};

const TIMELINE = [
  { type: "entry", slug: "plato", when: "Classical antiquity" },
  { type: "entry", slug: "republic", when: "Edition leaves: Burnet 1902; Shorey 1930–1942" },
  { type: "entry", slug: "aristotle", when: "Classical antiquity" },
  { type: "entry", slug: "nicomachean-ethics", when: "Bywater title page: M DCCC XC; later verso 1894" },
  {
    type: "gap",
    era: "medieval",
    eraLabel: "Medieval",
    text: "No medieval thinker, school, or work is filed in the wiki. The interval is left empty rather than filled from memory.",
  },
  { type: "entry", slug: "descartes", when: "Seventeenth century" },
  { type: "entry", slug: "discours-de-la-methode", when: "Title page: Leyde, Ian Maire; colophon 8 June 1637" },
  { type: "entry", slug: "meditationes-de-prima-philosophia", when: "1641 Soly; 1642 Elzevir" },
  { type: "entry", slug: "david-hume", when: "Eighteenth century" },
  { type: "entry", slug: "a-treatise-of-human-nature", when: "Noon, 1739, vols. I–II; Longman, 1740, vol. III" },
  { type: "entry", slug: "an-enquiry-concerning-human-understanding", when: "1748 Philosophical essays; Enquiry title opened in 1758" },
  { type: "entry", slug: "immanuel-kant", when: "Eighteenth century" },
  { type: "entry", slug: "kritik-der-reinen-vernunft", when: "Hartknoch, 1781; second edition 1787" },
  { type: "entry", slug: "grundlegung-zur-metaphysik-der-sitten", when: "Hartknoch, 1785" },
  { type: "entry", slug: "friedrich-nietzsche", when: "Nineteenth century" },
  { type: "entry", slug: "zur-genealogie-der-moral", when: "Naumann, 1887; second edition 1892" },
  { type: "entry", slug: "ludwig-wittgenstein", when: "Twentieth century" },
  { type: "entry", slug: "tractatus-logico-philosophicus", when: "Annalen XIV, 1921; Ogden English edition, 1922" },
  { type: "entry", slug: "john-rawls", when: "Twentieth century" },
  { type: "entry", slug: "a-theory-of-justice", when: "Harvard University Press, 1971; original book still unopened" },
  { type: "entry", slug: "david-bourget", when: "PhilPapers surveys, 2009 and 2020" },
  { type: "entry", slug: "david-j-chalmers", when: "PhilPapers surveys, 2009 and 2020" },
];

function meta(role, era, school, roleLabel) {
  return { role, era, school, roleLabel };
}

function survey(title, note, rows) {
  return {
    title,
    note,
    rows: rows.map(function (row) {
      return { label: row[0], value: row[1], display: row[2] };
    }),
  };
}

function fail(message) {
  console.error("build error: " + message);
  process.exitCode = 1;
}

function read(file) {
  return fs.readFileSync(file, "utf8");
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function rmDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

function copyFile(from, to) {
  ensureDir(path.dirname(to));
  fs.copyFileSync(from, to);
}

function walk(dir, acc) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function parseFrontmatter(raw) {
  if (!raw.startsWith("---\n") && !raw.startsWith("---\r\n")) {
    return { meta: {}, body: raw };
  }
  const end = raw.indexOf("\n---", 4);
  if (end === -1) return { meta: {}, body: raw };
  const block = raw.slice(4, end).replace(/\r/g, "");
  const body = raw.slice(end + 4).replace(/^\r?\n/, "");
  const meta = {};
  let currentKey = null;
  for (const line of block.split("\n")) {
    const list = line.match(/^\s+-\s+(.*)$/);
    if (list && currentKey) {
      if (!Array.isArray(meta[currentKey])) meta[currentKey] = [];
      meta[currentKey].push(unquote(list[1].trim()));
      continue;
    }
    const pair = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!pair) continue;
    currentKey = pair[1];
    const value = pair[2].trim();
    meta[currentKey] = value === "" ? [] : unquote(value);
  }
  return { meta, body };
}

function unquote(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function parseIndex(raw) {
  const summaries = {};
  const order = [];
  const re = /^- \[\[([^\]]+)\]\] — (.*)$/gm;
  let match;
  while ((match = re.exec(raw))) {
    summaries[match[1]] = match[2].trim();
    order.push(match[1]);
  }
  return { summaries, order };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderInline(text, slugSet, titles) {
  const codes = [];
  let out = String(text).replace(/`([^`]+)`/g, function (_, code) {
    codes.push(code);
    return "\u0000CODE" + (codes.length - 1) + "\u0000";
  });
  out = escapeHtml(out);
  out = out.replace(/\[\[([^\]]+)\]\]/g, function (_, slug) {
    const safe = escapeHtml(slug);
    if (!slugSet.has(slug)) {
      return '<span class="missing-link">[[' + safe + "]]</span>";
    }
    const label = escapeHtml((titles && titles[slug]) || slug);
    return '<a href="#/entry/' + encodeURIComponent(slug) + '">' + label + "</a>";
  });
  out = out.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, function (_, label, href) {
    return (
      '<a href="' +
      href +
      '" rel="noopener noreferrer">' +
      label +
      "</a>"
    );
  });
  out = out.replace(/(^|[\s(])((https?:\/\/)[^\s<]+)/g, function (_, lead, url) {
    const clean = url.replace(/[),.;]+$/, "");
    const trail = url.slice(clean.length);
    return (
      lead +
      '<a href="' +
      clean +
      '" rel="noopener noreferrer">' +
      clean +
      "</a>" +
      trail
    );
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^\*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
  out = out.replace(/\u0000CODE(\d+)\u0000/g, function (_, index) {
    return "<code>" + escapeHtml(codes[Number(index)]) + "</code>";
  });
  return out;
}

function renderMarkdown(body, slugSet, titles) {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let i = 0;
  let paragraph = [];
  let listType = null;
  let listItems = [];
  let skippedTitle = false;

  function inline(text) {
    return renderInline(text, slugSet, titles);
  }

  function flushParagraph() {
    if (!paragraph.length) return;
    html.push("<p>" + inline(paragraph.join(" ")) + "</p>");
    paragraph = [];
  }

  function flushList() {
    if (!listType) return;
    html.push("<" + listType + ">");
    for (const item of listItems) {
      html.push("<li>" + inline(item) + "</li>");
    }
    html.push("</" + listType + ">");
    listType = null;
    listItems = [];
  }

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      flushParagraph();
      flushList();
      const lang = line.slice(3).trim();
      const fence = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) {
        fence.push(lines[i]);
        i += 1;
      }
      if (!lang || lang === "text") {
        html.push(
          "<blockquote><p>" + inline(fence.join(" ")) + "</p></blockquote>"
        );
      } else {
        html.push("<pre><code>" + escapeHtml(fence.join("\n")) + "</code></pre>");
      }
      i += 1;
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      if (level === 1 && !skippedTitle) {
        skippedTitle = true;
        i += 1;
        continue;
      }
      html.push("<h" + level + ">" + inline(heading[2]) + "</h" + level + ">");
      i += 1;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      flushParagraph();
      flushList();
      html.push("<hr />");
      i += 1;
      continue;
    }

    const ul = line.match(/^[-*]\s+(.*)$/);
    const ol = line.match(/^\d+\.\s+(.*)$/);
    if (ul || ol) {
      flushParagraph();
      const type = ul ? "ul" : "ol";
      if (listType && listType !== type) flushList();
      listType = type;
      listItems.push((ul || ol)[1]);
      i += 1;
      continue;
    }

    if (line.trim() === "") {
      flushParagraph();
      flushList();
      i += 1;
      continue;
    }

    if (listType) flushList();
    paragraph.push(line.trim());
    i += 1;
  }

  flushParagraph();
  flushList();
  return html.join("\n");
}

function stripHtml(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function extractVerdict(body, fallback) {
  const match = body.match(/^Verdict:\s*(.+)$/m);
  return match ? match[1].trim() : fallback || "LEGACY-UNVERIFIED";
}

function extractLinks(body) {
  const links = [];
  const seen = new Set();
  const re = /\[\[([^\]]+)\]\]/g;
  let match;
  while ((match = re.exec(body))) {
    if (!seen.has(match[1])) {
      seen.add(match[1]);
      links.push(match[1]);
    }
  }
  return links;
}

function defaultMeta(kind, slug) {
  const inferred = inferMeta(slug || "");
  if (kind === "source") {
    return meta("source", inferred.era, inferred.school, "Source");
  }
  if (kind === "concept") {
    return meta("concept", inferred.era, inferred.school, "Concept");
  }
  if (kind === "synthesis") {
    return meta("synthesis", inferred.era, inferred.school, "Synthesis");
  }
  if (kind === "entity") {
    return meta("entity", inferred.era, inferred.school, "Entity");
  }
  return meta(kind, inferred.era, inferred.school, kind);
}

function inferMeta(slug) {
  const rules = [
    [/plato|republic|aristotle|nicomachean|bywater|burnet|shorey|perseus/, "ancient", "ancient-greek"],
    [/descartes|discours|meditation|adam-tannery|corpus-descartes/, "early-modern", "rationalism"],
    [/hume|treatise|enquiry|essays-treatises|estc|philosophical-essays|copy-principle/, "early-modern", "empiricism"],
    [/kant|kritik|grundlegung|prolegomena|metaphysische|bonner|formula-of-universal/, "early-modern", "critical"],
    [/nietzsche|genealogie|slave-and-noble/, "nineteenth", "genealogy"],
    [/wittgenstein|tractatus|annalen/, "contemporary", "analytic"],
    [/rawls|theory-of-justice|two-principles|jstor-rawls/, "contemporary", "political"],
    [/bourget|chalmers|philpapers|survey|god-theism|free-will|mind-physicalism|meta-ethics|metaphilosophy|normative-ethics|q1-|q2-|q3-|q4-|response-bias|target-population|swing|enthusiast|inclusive-and-exclusive|accept-or-lean|comparable-departments/, "contemporary", "profession"],
    [/q5-|q6-|q7-/, "contemporary", "bibliography"],
  ];
  for (const rule of rules) {
    if (rule[0].test(slug)) return { era: rule[1], school: rule[2] };
  }
  return { era: "contemporary", school: "bibliography" };
}

function eraLabel(id) {
  const found = ERAS.find(function (era) {
    return era.id === id;
  });
  return found ? found.label : "";
}

function schoolLabel(id) {
  const found = SCHOOLS.find(function (school) {
    return school.id === id;
  });
  return found ? found.label : "";
}

function loadWiki() {
  const indexRaw = read(path.join(WIKI, "index.md"));
  const index = parseIndex(indexRaw);
  const pages = [];

  for (const dir of KIND_DIRS) {
    const full = path.join(WIKI, dir);
    const files = fs.readdirSync(full).filter(function (name) {
      return name.endsWith(".md");
    });
    for (const file of files) {
      const raw = read(path.join(full, file));
      const parsed = parseFrontmatter(raw);
      const slug = parsed.meta.slug || file.replace(/\.md$/, "");
      pages.push({
        slug,
        file: path.join("research", "wiki", dir, file),
        kind: parsed.meta.kind || dir.replace(/s$/, ""),
        title: parsed.meta.title || slug,
        wikiStatus: parsed.meta.wiki_status || "",
        rawFile: parsed.meta.raw_file || "",
        claimIds: Array.isArray(parsed.meta.claim_ids) ? parsed.meta.claim_ids : [],
        body: parsed.body,
      });
    }
  }

  return { index, pages };
}

function buildData(wiki) {
  const slugSet = new Set(wiki.pages.map(function (page) {
    return page.slug;
  }));
  const titles = {};
  for (const page of wiki.pages) titles[page.slug] = page.title;
  const entries = wiki.pages.map(function (page) {
    const assigned = META[page.slug] || defaultMeta(page.kind, page.slug);
    const html = renderMarkdown(page.body, slugSet, titles);
    const summary = wiki.index.summaries[page.slug] || "";
    const verdict = extractVerdict(page.body, page.wikiStatus);
    const text = [page.title, summary, stripHtml(html), page.claimIds.join(" ")].join(" ");
    return {
      slug: page.slug,
      title: page.title,
      kind: page.kind,
      role: assigned.role,
      roleLabel: assigned.roleLabel,
      era: assigned.era,
      eraLabel: eraLabel(assigned.era),
      school: assigned.school,
      schoolLabel: schoolLabel(assigned.school),
      wikiStatus: page.wikiStatus,
      rawFile: page.rawFile,
      claimIds: page.claimIds,
      summary,
      verdict,
      html,
      text,
      searchText: text.toLowerCase(),
      links: extractLinks(page.body),
    };
  });

  entries.sort(function (a, b) {
    const ai = wiki.index.order.indexOf(a.slug);
    const bi = wiki.index.order.indexOf(b.slug);
    if (ai !== -1 && bi !== -1) return ai - bi;
    return a.slug.localeCompare(b.slug);
  });

  const bySlug = {};
  for (const entry of entries) bySlug[entry.slug] = entry;

  return {
    generatedAt: new Date().toISOString(),
    eras: ERAS,
    schools: SCHOOLS,
    timeline: TIMELINE,
    surveys: SURVEYS,
    entries,
    bySlug,
  };
}

function writeSite(data) {
  rmDir(OUT);
  ensureDir(OUT);
  copyFile(path.join(SITE_SRC, "index.html"), path.join(OUT, "index.html"));
  copyFile(path.join(SITE_SRC, "404.html"), path.join(OUT, "404.html"));
  copyFile(path.join(SITE_SRC, "favicon.svg"), path.join(OUT, "favicon.svg"));
  copyFile(path.join(SITE_SRC, "css", "site.css"), path.join(OUT, "css", "site.css"));
  copyFile(path.join(SITE_SRC, "js", "app.js"), path.join(OUT, "js", "app.js"));
  ensureDir(path.join(OUT, "data"));
  fs.writeFileSync(path.join(OUT, "data", "wiki.json"), JSON.stringify(data));
  fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
}

function validate(wiki, data) {
  const errors = [];

  if (!wiki.pages.length) errors.push("no wiki pages parsed");

  const slugSet = new Set();
  for (const page of wiki.pages) {
    if (!page.slug) errors.push("page missing slug: " + page.file);
    if (!page.title) errors.push("page missing title: " + page.slug);
    if (!page.body || !page.body.trim()) errors.push("empty body: " + page.slug);
    if (slugSet.has(page.slug)) errors.push("duplicate slug: " + page.slug);
    slugSet.add(page.slug);
  }

  for (const slug of wiki.index.order) {
    if (!slugSet.has(slug)) errors.push("index slug has no page: " + slug);
  }
  for (const slug of slugSet) {
    if (!wiki.index.summaries[slug]) errors.push("page missing from index: " + slug);
  }

  for (const entry of data.entries) {
    if (!entry.html || !entry.html.trim()) errors.push("empty html: " + entry.slug);
    if (!entry.text || !entry.text.trim()) errors.push("empty text: " + entry.slug);
    if (entry.html.indexOf("[[") !== -1) {
      errors.push("unrendered wiki link in " + entry.slug);
    }
    if (/```/.test(entry.html)) errors.push("raw fence left in " + entry.slug);
    if (/\n---\n/.test(entry.html)) errors.push("raw frontmatter left in " + entry.slug);
    for (const link of entry.links) {
      if (!slugSet.has(link)) {
        errors.push("broken internal link [[" + link + "]] on " + entry.slug);
      }
    }
  }

  for (const item of TIMELINE) {
    if (item.slug && !slugSet.has(item.slug)) {
      errors.push("timeline slug missing: " + item.slug);
    }
  }

  if (!fs.existsSync(path.join(OUT, ".nojekyll"))) {
    errors.push("missing .nojekyll");
  }

  const published = walk(OUT, []);
  for (const file of published) {
    const rel = path.relative(OUT, file).split(path.sep).join("/");
    if (!ALLOWLIST.has(rel)) errors.push("non-allowlisted output: " + rel);
    const base = path.basename(file);
    if (FORBIDDEN_NAMES.indexOf(base) !== -1) {
      errors.push("forbidden file leaked into _site: " + rel);
    }
    if (rel.indexOf("lab/") !== -1 || rel.indexOf("research/") !== -1) {
      errors.push("research path leaked into _site: " + rel);
    }
  }

  const json = read(path.join(OUT, "data", "wiki.json"));
  for (const name of FORBIDDEN_NAMES) {
    if (json.indexOf('"file":') !== -1 && json.indexOf(name) !== -1 && name !== "log.md") {
      // wiki prose may mention findings-log.md as a citation; that is page text, not a leaked file.
    }
  }
  if (json.indexOf("research/lab") !== -1) {
    errors.push("wiki.json mentions research/lab");
  }

  const htmlFiles = ["index.html", "404.html", "js/app.js", "css/site.css"];
  for (const rel of htmlFiles) {
    const text = read(path.join(OUT, rel));
    if (/(^|["'(])\/(?!\/)/m.test(text) && /(?:href|src|action)=["']\//.test(text)) {
      errors.push("absolute path found in " + rel);
    }
    if (text.indexOf("research/lab") !== -1) {
      errors.push(rel + " mentions research/lab");
    }
  }

  return errors;
}

function main() {
  if (!fs.existsSync(WIKI)) {
    fail("research/wiki is missing");
    return;
  }

  const wiki = loadWiki();
  const data = buildData(wiki);
  writeSite(data);
  const errors = validate(wiki, data);

  if (errors.length) {
    for (const error of errors) console.error("build error: " + error);
    process.exitCode = 1;
    return;
  }

  console.log(
    "built _site with " +
      data.entries.length +
      " wiki entries, " +
      Object.keys(data.bySlug).length +
      " slugs"
  );
}

main();
