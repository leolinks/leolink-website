(function () {
  const form = document.querySelector("[data-notice-form]");
  const list = document.querySelector("[data-notice-list]");
  const status = document.querySelector("[data-notice-status]");
  const empty = document.querySelector("[data-notice-empty]");
  if (!form || !list || !status || !empty) return;
  const cards = Array.from(list.querySelectorAll("[data-notice]"));
  const labels = JSON.parse(form.getAttribute("data-labels") || "{}");

  function apply() {
    const q = (form.q.value || "").trim().toLowerCase();
    const kind = form.kind.value;
    const when = form.when.value;
    let shown = 0;
    cards.forEach(function (card) {
      const hay = (card.getAttribute("data-search") || "").toLowerCase();
      const match =
        (!q || hay.indexOf(q) !== -1) &&
        (!kind || card.getAttribute("data-kind") === kind) &&
        (!when || card.getAttribute("data-when") === when);
      card.hidden = !match;
      if (match) shown += 1;
    });
    status.textContent = shown ? labels.count.replace("{n}", String(shown)) : labels.none;
    empty.hidden = shown !== 0;
    list.hidden = shown === 0;
  }

  form.addEventListener("input", apply);
  form.addEventListener("change", apply);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    apply();
  });
  apply();
})();
