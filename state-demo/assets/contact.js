(function () {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  const status = form.querySelector("[data-contact-status]");
  const summary = form.querySelector("[data-contact-errors]");
  const copy = JSON.parse(form.getAttribute("data-copy") || "{}");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = form.querySelector("#contact-name");
    const email = form.elements.email;
    const message = form.elements.message;
    const problems = [];
    [name, email, message].forEach(function (el) {
      const empty = !(el.value || "").trim();
      el.setAttribute("aria-invalid", empty ? "true" : "false");
      const box = document.getElementById(el.id + "-error");
      if (box) box.textContent = empty ? copy.required : "";
      if (empty) problems.push(el);
    });
    if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.setAttribute("aria-invalid", "true");
      document.getElementById("contact-email-error").textContent = copy.email;
      if (problems.indexOf(email) === -1) problems.push(email);
    }
    if (problems.length) {
      status.textContent = "";
      if (summary) {
        const items = problems
          .map(function (el) {
            const label = form.querySelector('label[for="' + el.id + '"]');
            const text = (label ? label.textContent : el.name) + ": " + (document.getElementById(el.id + "-error").textContent || copy.required);
            return '<li><a href="#' + el.id + '">' + text + "</a></li>";
          })
          .join("");
        summary.hidden = false;
        summary.innerHTML = "<p>" + copy.fix + "</p><ul>" + items + "</ul>";
        summary.focus();
      } else {
        name.focus();
      }
      return;
    }
    if (summary) {
      summary.hidden = true;
      summary.innerHTML = "";
    }
    status.textContent = copy.done;
    form.reset();
  });
})();
