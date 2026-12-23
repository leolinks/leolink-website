(function () {
  const form = document.querySelector("[data-license-form]");
  const list = document.querySelector("[data-license-list]");
  const status = document.querySelector("[data-license-status]");
  const empty = document.querySelector("[data-license-empty]");
  if (!form || !list || !status || !empty) return;

  const cards = Array.from(list.querySelectorAll("[data-license]"));
  const labels = JSON.parse(form.getAttribute("data-labels") || "{}");

  function apply() {
    const q = (form.q.value || "").trim().toLowerCase();
    const type = form.type.value;
    const city = form.city.value;
    const state = form.status.value;
    let shown = 0;
    cards.forEach(function (card) {
      const hay = (card.getAttribute("data-search") || "").toLowerCase();
      const match =
        (!q || hay.indexOf(q) !== -1) &&
        (!type || card.getAttribute("data-type") === type) &&
        (!city || card.getAttribute("data-city") === city) &&
        (!state || card.getAttribute("data-status") === state);
      card.hidden = !match;
      if (match) shown += 1;
    });
    status.textContent = shown
      ? labels.count.replace("{n}", String(shown))
      : labels.none;
    empty.hidden = shown !== 0;
    list.hidden = shown === 0;
  }

  form.addEventListener("input", apply);
  form.addEventListener("change", apply);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    apply();
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get("q")) form.q.value = params.get("q");
  apply();
})();
