(function () {
  const form = document.querySelector("[data-directory-form]");
  const list = document.querySelector("[data-directory-list]");
  const status = document.querySelector("[data-directory-status]");
  const empty = document.querySelector("[data-directory-empty]");
  if (!form || !list || !status || !empty) return;

  const cards = Array.from(list.querySelectorAll("[data-service]"));
  const labels = JSON.parse(form.getAttribute("data-labels") || "{}");

  function apply() {
    const q = (form.q.value || "").trim().toLowerCase();
    const category = form.category.value;
    const audience = form.audience.value;
    let shown = 0;
    cards.forEach(function (card) {
      const hay = (card.getAttribute("data-search") || "").toLowerCase();
      const cat = card.getAttribute("data-category");
      const aud = (card.getAttribute("data-audience") || "").split(",");
      const match =
        (!q || hay.indexOf(q) !== -1) &&
        (!category || cat === category) &&
        (!audience || aud.indexOf(audience) !== -1);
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
  const audience = params.get("audience");
  const category = params.get("category");
  if (audience && Array.from(form.audience.options).some(function (option) { return option.value === audience; })) {
    form.audience.value = audience;
  }
  if (category && Array.from(form.category.options).some(function (option) { return option.value === category; })) {
    form.category.value = category;
  }
  apply();
})();
