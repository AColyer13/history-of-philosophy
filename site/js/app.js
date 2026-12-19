(function () {
  "use strict";

  var state = {
    data: null,
    query: "",
    era: "all",
    school: "all",
    kind: "all",
    path: "",
  };

  var main = document.getElementById("main");
  var nav = document.getElementById("site-nav");
  var toggle = document.querySelector(".nav-toggle");
  var searchInput = document.getElementById("search-input");
  var suggest = document.getElementById("search-suggest");

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function entryHref(slug) {
    return "#/entry/" + encodeURIComponent(slug);
  }

  function parseRoute() {
    var hash = window.location.hash.replace(/^#/, "") || "/";
    if (hash.charAt(0) !== "/") {
      hash = "/" + hash;
    }
    var parts = hash.split("?");
    var path = parts[0].replace(/\/+$/, "") || "/";
    var params = new URLSearchParams(parts[1] || "");
    var segments = path.split("/").filter(Boolean);
    return { path: path, segments: segments, params: params };
  }

  function setCurrentNav(path) {
    var links = nav.querySelectorAll("a");
    for (var i = 0; i < links.length; i += 1) {
      var href = links[i].getAttribute("href") || "";
      var current = href === "#/" ? path === "/" : path.indexOf(href.slice(1)) === 0;
      if (current) {
        links[i].setAttribute("aria-current", "page");
      } else {
        links[i].removeAttribute("aria-current");
      }
    }
  }

  function verdictClass(text) {
    var upper = String(text || "").toUpperCase();
    if (upper.indexOf("CONTESTED") !== -1) return "verdict verdict-contested";
    if (upper.indexOf("SUPERSEDED") !== -1) return "verdict verdict-superseded";
    if (upper.indexOf("DROP") !== -1) return "verdict verdict-drop";
    if (upper.indexOf("KEEP") !== -1) return "verdict verdict-keep";
    return "verdict";
  }

  function matchesFilters(entry) {
    if (state.era !== "all" && entry.era !== state.era) return false;
    if (state.school !== "all" && entry.school !== state.school) return false;
    if (state.kind !== "all" && entry.kind !== state.kind && entry.role !== state.kind) {
      return false;
    }
    return true;
  }

  function searchEntries(query) {
    var q = query.trim().toLowerCase();
    if (!q) return [];
    return state.data.entries
      .map(function (entry) {
        var score = 0;
        var title = entry.title.toLowerCase();
        var summary = String(entry.summary || "").toLowerCase();
        if (title === q) score += 100;
        else if (title.indexOf(q) !== -1) score += 60;
        if (entry.slug.indexOf(q.replace(/\s+/g, "-")) !== -1) score += 40;
        if (summary.indexOf(q) !== -1) score += 20;
        if (entry.searchText.indexOf(q) !== -1) score += 5;
        return { entry: entry, score: score };
      })
      .filter(function (row) {
        return row.score > 0;
      })
      .sort(function (a, b) {
        return b.score - a.score || a.entry.title.localeCompare(b.entry.title);
      })
      .map(function (row) {
        return row.entry;
      })
      .slice(0, 40);
  }

  function filterBar(options) {
    var html = '<div class="filters">';
    if (options.era) {
      html += '<div class="filter-group"><span class="filter-label">Era</span>';
      html += chip("era", "all", "All eras");
      state.data.eras.forEach(function (era) {
        html += chip("era", era.id, era.label);
      });
      html += "</div>";
    }
    if (options.school) {
      html += '<div class="filter-group"><span class="filter-label">School</span>';
      html += chip("school", "all", "All schools");
      state.data.schools.forEach(function (school) {
        html += chip("school", school.id, school.label);
      });
      html += "</div>";
    }
    if (options.kind) {
      html += '<div class="filter-group"><span class="filter-label">Kind</span>';
      html += chip("kind", "all", "All kinds");
      html += chip("kind", "entity", "Entities");
      html += chip("kind", "concept", "Concepts");
      html += chip("kind", "source", "Sources");
      html += chip("kind", "synthesis", "Syntheses");
      html += "</div>";
    }
    html += "</div>";
    return html;
  }

  function chip(group, value, label) {
    var pressed = state[group] === value ? "true" : "false";
    return (
      '<button class="chip" type="button" data-filter="' +
      group +
      '" data-value="' +
      escapeHtml(value) +
      '" aria-pressed="' +
      pressed +
      '">' +
      escapeHtml(label) +
      "</button>"
    );
  }

  function entryCard(entry) {
    return (
      '<article class="entry-card">' +
      '<a class="cover" href="' +
      entryHref(entry.slug) +
      '">' +
      '<p class="kicker">' +
      escapeHtml(entry.roleLabel || entry.kind) +
      "</p>" +
      "<h3>" +
      escapeHtml(entry.title) +
      "</h3>" +
      "<p>" +
      escapeHtml(entry.summary || "") +
      "</p>" +
      '<div class="meta-row">' +
      (entry.eraLabel
        ? '<span class="meta-label">' + escapeHtml(entry.eraLabel) + "</span>"
        : "") +
      (entry.schoolLabel
        ? '<span class="meta-label">' + escapeHtml(entry.schoolLabel) + "</span>"
        : "") +
      '<span class="' +
      verdictClass(entry.verdict) +
      '">' +
      escapeHtml(shortVerdict(entry.verdict)) +
      "</span>" +
      "</div></a></article>"
    );
  }

  function shortVerdict(verdict) {
    var text = String(verdict || "LEGACY-UNVERIFIED").toUpperCase();
    var labels = [];
    if (text.indexOf("KEEP") !== -1) labels.push("KEEP");
    if (text.indexOf("CONTESTED") !== -1) labels.push("CONTESTED");
    if (text.indexOf("DROP") !== -1) labels.push("DROP");
    if (text.indexOf("SUPERSEDED") !== -1) labels.push("SUPERSEDED");
    if (text.indexOf("LEGACY-UNVERIFIED") !== -1) labels.push("LEGACY-UNVERIFIED");
    return labels.length ? labels.join(" · ") : "LEGACY-UNVERIFIED";
  }

  function renderHome() {
    var thinkers = state.data.entries.filter(function (entry) {
      return entry.role === "thinker";
    });
    var html = "";
    html += '<section class="hero">';
    html += '<p class="kicker">Chronological thinkers, schools, and the profession today</p>';
    html += "<h1>History of Philosophy</h1>";
    html +=
      '<p class="lede">This site reads the research wiki already filed in the repository: edition titles and dates, sentences from opened primary texts, and the PhilPapers surveys of 2009 and 2020. It does not invent biographies, and it does not promote a legacy row to KEEP.</p>';
    html += "</section>";

    html += '<section class="section"><div class="grid grid-3">';
    html += homeCard("#/timeline", "Timeline", "Ancient, early modern, nineteenth-century, and contemporary turning points, with the medieval gap left visible.");
    html += homeCard("#/arguments", "Arguments", "Cave, human good, cogito, copy principle, universal law, noble and slave morality, and the two principles of justice.");
    html += homeCard("#/today", "Where we are today", "PhilPapers 2009 target faculty, the 2020 main pool, and the authors’ warning against a raw comparison.");
    html += "</div></section>";

    html += '<section class="section"><h2>Thinkers in the wiki</h2><div class="grid grid-2">';
    thinkers.forEach(function (entry) {
      html += entryCard(entry);
    });
    html += "</div></section>";

    html += '<section class="section note"><strong>How to read a page.</strong> Each wiki entry keeps its verdict, raw-file status, and claim identifiers. Open a synthesis for the brief question it answers, then follow the source and concept links.</section>';
    return html;
  }

  function homeCard(href, title, text) {
    return (
      '<article class="card"><a class="cover" href="' +
      href +
      '"><p class="kicker">Section</p><h2>' +
      escapeHtml(title) +
      "</h2><p>" +
      escapeHtml(text) +
      "</p></a></article>"
    );
  }

  function renderTimeline() {
    var html = '<header class="page-head"><p class="kicker">Chronology</p><h1>Timeline</h1>';
    html +=
      '<p class="lede">The wiki records edition leaves and survey dates. Thinkers are placed by the works the brief names. No medieval author is filed, so that interval stays empty.</p></header>';
    html += filterBar({ era: true, school: true });
    html += '<ol class="timeline">';
    state.data.timeline.forEach(function (item) {
      if (item.type === "gap") {
        if (state.era !== "all" && state.era !== item.era) return;
        html +=
          '<li class="era-gap"><p class="kicker">' +
          escapeHtml(item.eraLabel) +
          "</p><p>" +
          escapeHtml(item.text) +
          "</p></li>";
        return;
      }
      var entry = state.data.bySlug[item.slug];
      if (!entry || !matchesFilters(entry)) return;
      html += "<li>";
      html += '<p class="kicker">' + escapeHtml(item.when) + " · " + escapeHtml(entry.eraLabel) + "</p>";
      html += '<h2><a href="' + entryHref(entry.slug) + '">' + escapeHtml(entry.title) + "</a></h2>";
      html += "<p>" + escapeHtml(entry.summary || "") + "</p>";
      html += "</li>";
    });
    html += "</ol>";
    return html;
  }

  function renderCollection(title, kicker, lede, predicate) {
    var html = '<header class="page-head"><p class="kicker">' + escapeHtml(kicker) + "</p><h1>" + escapeHtml(title) + "</h1>";
    html += '<p class="lede">' + lede + "</p></header>";
    html += filterBar({ era: true, school: true, kind: title === "Catalog" });
    var entries = state.data.entries.filter(predicate).filter(matchesFilters);
    if (!entries.length) {
      html += '<p class="empty">No entries match these filters.</p>';
      return html;
    }
    html += '<div class="grid grid-2">';
    entries.forEach(function (entry) {
      html += entryCard(entry);
    });
    html += "</div>";
    return html;
  }

  function renderToday() {
    var html = '<header class="page-head"><p class="kicker">The profession now</p><h1>Where we are today</h1>';
    html +=
      '<p class="lede">Bourget and Chalmers report two PhilPapers surveys. The 2020 all-respondent page tells readers not to compare those results with 2009, because the populations and parameters differ. Longitudinal figures belong to the matched populations in the 2023 paper.</p></header>';

    html += '<div class="note"><strong>Comparison warning.</strong> Do not read a 2009 percentage beside a 2020 all-respondent percentage as a change in the profession. See <a href="' +
      entryHref("survey-comparison-warning") +
      '">survey comparison warning</a> and <a href="' +
      entryHref("q3-longitudinal-2009-to-2020") +
      '">the longitudinal synthesis</a>.</div>';

    html += '<section class="section"><h2>2009 target faculty</h2>';
    html +=
      "<p>Survey online from 8 November 2009 to 1 December 2009. Target group 1,972 regular faculty in 99 departments. Completions: 931, printed as 47.2 percent. An April 2013 manuscript prints 47 percent for the same counts. See <a href=\"" +
      entryHref("q1-2009-target-faculty") +
      '">question 1</a>.</p>';
    html += '<div class="grid grid-2">';
    state.data.surveys.y2009.forEach(function (block) {
      html += surveyCard(block);
    });
    html += "</div></section>";

    html += '<section class="section"><h2>2020 main respondent pool</h2>';
    html +=
      "<p>Fieldwork from 15 October 2020 to 16 November 2020. Main target 7,685. Completions 1,785. Table 1 counts and the all-respondent page’s inclusive and exclusive percentages are kept separately. See <a href=\"" +
      entryHref("q2-2020-main-respondent-pool") +
      '">question 2</a>.</p>';
    html += '<div class="grid grid-2">';
    state.data.surveys.y2020.forEach(function (block) {
      html += surveyCard(block);
    });
    html += "</div></section>";

    html += '<section class="section"><h2>Normative ethics</h2>';
    html +=
      "<p>In 2009 the 931 target faculty split as deontology 25.9 percent, consequentialism 23.6 percent, virtue ethics 18.2 percent, and other 32.3 percent. The 2020 main-pool page, N = 1,741, prints inclusive and exclusive shares. A rise from 18.2 percent to 37.0 percent is dropped: the comparable-departments series prints exclusive virtue ethics 18.15 percent then 18.21 percent. See <a href=\"" +
      entryHref("q4-normative-ethics") +
      '">question 4</a>.</p></section>';

    html += '<section class="section"><h2>Survey pages</h2><div class="grid grid-2">';
    ["q1-2009-target-faculty", "q2-2020-main-respondent-pool", "q3-longitudinal-2009-to-2020", "q4-normative-ethics", "god-theism-or-atheism", "free-will", "mind-physicalism", "meta-ethics", "metaphilosophy", "normative-ethics"].forEach(function (slug) {
      if (state.data.bySlug[slug]) html += entryCard(state.data.bySlug[slug]);
    });
    html += "</div></section>";
    return html;
  }

  function surveyCard(block) {
    var html = '<article class="survey-card"><h3>' + escapeHtml(block.title) + "</h3>";
    html += '<p class="kicker">' + escapeHtml(block.note) + "</p>";
    html += '<div class="survey-bars">';
    block.rows.forEach(function (row) {
      html += '<div class="bar-row"><span>' + escapeHtml(row.label) + "</span>";
      html += '<div class="bar-track"><div class="bar-fill" style="width:' + row.value + '%"></div></div>';
      html += "<span>" + escapeHtml(row.display) + "</span></div>";
    });
    html += "</div></article>";
    return html;
  }

  function renderSearch(query) {
    var results = searchEntries(query);
    var html = '<header class="page-head"><p class="kicker">Search</p><h1>Results</h1>';
    html +=
      '<p class="lede">' +
      (query
        ? "Showing matches for “" + escapeHtml(query) + "”."
        : "Type a name, work, claim identifier, or survey term.") +
      "</p></header>";
    if (!query) return html;
    if (!results.length) {
      html += '<p class="empty">No wiki page matches that search.</p>';
      return html;
    }
    html += '<div class="grid grid-2">';
    results.forEach(function (entry) {
      html += entryCard(entry);
    });
    html += "</div>";
    return html;
  }

  function renderEntry(slug) {
    var entry = state.data.bySlug[slug];
    if (!entry) {
      return (
        '<header class="page-head"><p class="kicker">Missing</p><h1>No page for this slug</h1>' +
        '<p class="lede">The catalog has no entry named <code>' +
        escapeHtml(slug) +
        '</code>. Return to the <a href="#/catalog">catalog</a>.</p></header>'
      );
    }
    var html = '<article class="entry">';
    html += '<header class="entry-head">';
    html += '<p class="kicker">' + escapeHtml(entry.roleLabel || entry.kind) + "</p>";
    html += "<h1>" + escapeHtml(entry.title) + "</h1>";
    html += '<div class="meta-row">';
    html += '<span class="' + verdictClass(entry.verdict) + '">' + escapeHtml(shortVerdict(entry.verdict)) + "</span>";
    if (entry.eraLabel) html += '<span class="meta-label">' + escapeHtml(entry.eraLabel) + "</span>";
    if (entry.schoolLabel) html += '<span class="meta-label">' + escapeHtml(entry.schoolLabel) + "</span>";
    html += '<span class="meta-label">Raw file: ' + escapeHtml(entry.rawFile || "missing") + "</span>";
    html += "</div></header>";
    html += '<div class="prose">' + entry.html + "</div>";
    if (entry.links && entry.links.length) {
      html += '<section class="related"><h2>Linked pages</h2><div class="grid grid-2">';
      entry.links.forEach(function (linkSlug) {
        if (state.data.bySlug[linkSlug]) html += entryCard(state.data.bySlug[linkSlug]);
      });
      html += "</div></section>";
    }
    html += "</article>";
    return html;
  }

  function render() {
    if (!state.data) return;
    var route = parseRoute();
    var segments = route.segments;
    var html = "";
    var title = "History of Philosophy";

    if (state.path && state.path !== route.path) {
      state.era = "all";
      state.school = "all";
      state.kind = "all";
    }
    state.path = route.path;

    if (route.params.get("q") && segments[0] !== "search") {
      window.location.hash = "#/search?q=" + encodeURIComponent(route.params.get("q"));
      return;
    }

    if (!segments.length) {
      html = renderHome();
    } else if (segments[0] === "timeline") {
      html = renderTimeline();
      title = "Timeline · History of Philosophy";
    } else if (segments[0] === "thinkers") {
      html = renderCollection(
        "Thinkers",
        "Persons named by the brief",
        "The wiki files edition and survey evidence. It does not file biographies.",
        function (entry) {
          return entry.role === "thinker";
        }
      );
      title = "Thinkers · History of Philosophy";
    } else if (segments[0] === "works") {
      html = renderCollection(
        "Works",
        "Turning-point texts",
        "Each work page records title-page evidence, edition dates, and the sentences the brief asks to quote.",
        function (entry) {
          return entry.role === "work";
        }
      );
      title = "Works · History of Philosophy";
    } else if (segments[0] === "arguments") {
      html = renderCollection(
        "Arguments and questions",
        "Schools and recurring problems",
        "Concept pages hold the survey items and the primary-text arguments named in the brief.",
        function (entry) {
          return entry.kind === "concept";
        }
      );
      title = "Arguments · History of Philosophy";
    } else if (segments[0] === "today") {
      html = renderToday();
      title = "Today · History of Philosophy";
    } else if (segments[0] === "sources") {
      html = renderCollection(
        "Sources",
        "Editions, scans, and survey reports",
        "Source pages record what an opened title page, results interface, or journal file actually prints.",
        function (entry) {
          return entry.kind === "source";
        }
      );
      title = "Sources · History of Philosophy";
    } else if (segments[0] === "catalog") {
      html = renderCollection(
        "Catalog",
        "Every published wiki page",
        "Sources, concepts, entities, and syntheses, sorted as the wiki index sorts them.",
        function () {
          return true;
        }
      );
      title = "Catalog · History of Philosophy";
    } else if (segments[0] === "search") {
      var q = route.params.get("q") || state.query || "";
      state.query = q;
      searchInput.value = q;
      html = renderSearch(q);
      title = "Search · History of Philosophy";
    } else if (segments[0] === "entry" && segments[1]) {
      html = renderEntry(decodeURIComponent(segments[1]));
      var entry = state.data.bySlug[decodeURIComponent(segments[1])];
      title = (entry ? entry.title : "Missing page") + " · History of Philosophy";
    } else if (state.data.bySlug[segments[0]]) {
      html = renderEntry(segments[0]);
      title = state.data.bySlug[segments[0]].title + " · History of Philosophy";
    } else {
      html =
        '<header class="page-head"><p class="kicker">Not found</p><h1>This route is not in the catalog</h1><p class="lede">Try the <a href="#/catalog">catalog</a> or search.</p></header>';
      title = "Not found · History of Philosophy";
    }

    main.innerHTML = html;
    document.title = title;
    setCurrentNav(route.path);
    bindFilters();
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  function bindFilters() {
    var buttons = main.querySelectorAll("[data-filter]");
    for (var i = 0; i < buttons.length; i += 1) {
      buttons[i].addEventListener("click", function (event) {
        var group = event.currentTarget.getAttribute("data-filter");
        var value = event.currentTarget.getAttribute("data-value");
        state[group] = value;
        render();
      });
    }
  }

  function updateSuggest() {
    var query = searchInput.value;
    state.query = query;
    var results = searchEntries(query).slice(0, 8);
    if (!query.trim() || !results.length) {
      suggest.hidden = true;
      suggest.innerHTML = "";
      return;
    }
    suggest.hidden = false;
    suggest.innerHTML = results
      .map(function (entry) {
        return (
          '<a href="' +
          entryHref(entry.slug) +
          '"><strong>' +
          escapeHtml(entry.title) +
          "</strong><small>" +
          escapeHtml(entry.summary || entry.kind) +
          "</small></a>"
        );
      })
      .join("");
  }

  function boot() {
    fetch("./data/wiki.json")
      .then(function (response) {
        if (!response.ok) throw new Error("Could not load wiki data");
        return response.json();
      })
      .then(function (data) {
        state.data = data;
        render();
      })
      .catch(function (error) {
        main.innerHTML =
          '<p class="empty">The wiki data failed to load. Run <code>node scripts/build.js</code> and open the files in <code>_site/</code>.</p>';
        console.error(error);
      });
  }

  document.getElementById("skip-link").addEventListener("click", function (event) {
    event.preventDefault();
    main.focus();
  });

  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  searchInput.addEventListener("input", updateSuggest);
  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      suggest.hidden = true;
      window.location.hash = "#/search?q=" + encodeURIComponent(searchInput.value.trim());
    }
    if (event.key === "Escape") {
      suggest.hidden = true;
    }
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".search-form")) {
      suggest.hidden = true;
    }
  });

  window.addEventListener("hashchange", render);
  boot();
})();
