(function () {
  const form = document.querySelector("[data-search-form]");
  const results = document.querySelector("[data-search-results]");
  const status = document.querySelector("[data-search-status]");
  if (!form || !results || !status) return;

  const labels = JSON.parse(form.getAttribute("data-labels") || "{}");
  const indexUrl = form.getAttribute("data-index");
  let index = [];

  function cleanText(value) {
    return String(value || "")
      .replace(/\bStock photo\b/gi, " ")
      .replace(/\bFoto de archivo\b/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function snippetFor(item, query) {
    const description = cleanText(item.description);
    const title = cleanText(item.title).toLowerCase();
    const text = cleanText(item.text);
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const descLower = description.toLowerCase();
    const summary = title + " " + descLower;
    if (description && terms.every(function (term) { return summary.indexOf(term) !== -1; })) {
      return description;
    }
    const lower = text.toLowerCase();
    let idx = -1;
    terms.forEach(function (term) {
      const found = lower.indexOf(term);
      if (found !== -1 && (idx === -1 || found < idx)) idx = found;
    });
    if (idx === -1) return description || text.slice(0, 180);
    let start = 0;
    if (idx > 48) {
      const boundary = text.lastIndexOf(" ", idx - 36);
      start = boundary === -1 ? Math.max(0, idx - 36) : boundary + 1;
    }
    const slice = text.slice(start, start + 180).trim();
    return (start > 0 ? "…" : "") + slice + (start + 180 < text.length ? "…" : "");
  }

  function render(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      results.innerHTML = "";
      status.textContent = labels.prompt;
      return;
    }
    const terms = q.split(/\s+/).filter(Boolean);
    const hits = index
      .map(function (item) {
        const hay = (item.title + " " + (item.description || "") + " " + item.text).toLowerCase();
        const score = terms.reduce(function (sum, term) {
          return sum + (hay.indexOf(term) !== -1 ? 1 : 0);
        }, 0);
        return { item: item, score: score };
      })
      .filter(function (row) { return row.score === terms.length; })
      .sort(function (a, b) { return b.score - a.score; });

    status.textContent = hits.length
      ? labels.count.replace("{n}", String(hits.length)).replace("{q}", query)
      : labels.none.replace("{q}", query);

    results.innerHTML = hits.map(function (row) {
      const snippet = snippetFor(row.item, query);
      return (
        '<article class="result-card">' +
        "<h2><a href=\"" + row.item.url + "\">" + escapeHtml(row.item.title) + "</a></h2>" +
        "<p>" + escapeHtml(snippet) + "</p>" +
        "</article>"
      );
    }).join("");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  fetch(indexUrl)
    .then(function (res) { return res.json(); })
    .then(function (data) {
      index = data;
      const params = new URLSearchParams(window.location.search);
      const q = params.get("q") || "";
      form.q.value = q;
      render(q);
    })
    .catch(function () {
      status.textContent = labels.error;
    });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const q = form.q.value || "";
    const url = new URL(window.location.href);
    url.searchParams.set("q", q);
    window.history.replaceState({}, "", url);
    render(q);
  });
})();
