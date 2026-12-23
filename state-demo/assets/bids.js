(function () {
  const form = document.querySelector("[data-bid-form]");
  const list = document.querySelector("[data-bid-list]");
  const status = document.querySelector("[data-bid-status]");
  const empty = document.querySelector("[data-bid-empty]");
  if (!form || !list || !status || !empty) return;
  const cards = Array.from(list.querySelectorAll("[data-bid]"));
  const labels = JSON.parse(form.getAttribute("data-labels") || "{}");

  function apply() {
    const q = (form.q.value || "").trim().toLowerCase();
    const state = form.status.value;
    let shown = 0;
    cards.forEach(function (card) {
      const hay = (card.getAttribute("data-search") || "").toLowerCase();
      const match =
        (!q || hay.indexOf(q) !== -1) &&
        (!state || card.getAttribute("data-status") === state);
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
