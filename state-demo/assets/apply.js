(function () {
  const root = document.querySelector("[data-apply]");
  if (!root) return;

  const copy = JSON.parse(root.getAttribute("data-copy") || "{}");
  const form = root.querySelector("form");
  const steps = Array.from(root.querySelectorAll("[data-step]"));
  const progress = Array.from(root.querySelectorAll("[data-progress] li"));
  const summary = root.querySelector("[data-error-summary]");
  const confirm = root.querySelector("[data-confirm]");
  const storageKey = "mw-apply-draft";
  let index = 0;
  let ready = false;

  function fieldsIn(step) {
    return Array.from(step.querySelectorAll("input, select, textarea")).filter(function (el) {
      return el.name && el.type !== "button" && el.type !== "submit";
    });
  }

  function valueOf(name) {
    const el = form.elements[name];
    if (!el) return "";
    if (el instanceof RadioNodeList) return el.value;
    if (el.type === "checkbox") return el.checked ? el.value : "";
    return (el.value || "").trim();
  }

  function setError(el, message) {
    const box = document.getElementById(el.id + "-error");
    el.setAttribute("aria-invalid", message ? "true" : "false");
    if (box) box.textContent = message || "";
  }

  function messageFor(el) {
    const value = el.type === "checkbox" ? (el.checked ? el.value : "") : (el.value || "").trim();
    if (el.required && !value) return copy.required;
    if (el.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return copy.email;
    if (el.name === "phone" && value && !/^[0-9+().\-\s]{7,20}$/.test(value)) return copy.phone;
    if (el.name === "zip" && value && !/^\d{5}$/.test(value)) return copy.zip;
    return "";
  }

  function validateStep(stepIndex) {
    const step = steps[stepIndex];
    const errors = [];
    fieldsIn(step).forEach(function (el) {
      const message = messageFor(el);
      setError(el, message);
      if (message) errors.push({ el: el, message: message });
    });
    return errors;
  }

  function showErrors(errors) {
    if (!errors.length) {
      summary.hidden = true;
      summary.innerHTML = "";
      return;
    }
    summary.hidden = false;
    summary.innerHTML =
      "<p>" + copy.fix + "</p><ul>" +
      errors.map(function (item) {
        const label = form.querySelector('label[for="' + item.el.id + '"]');
        const name = label ? label.textContent : item.el.name;
        return '<li><a href="#' + item.el.id + '">' + name + ": " + item.message + "</a></li>";
      }).join("") +
      "</ul>";
    summary.focus();
  }

  function saveDraft() {
    const data = {};
    Array.from(form.elements).forEach(function (el) {
      if (!el.name) return;
      if (el.type === "checkbox") data[el.name] = el.checked;
      else if (el.type === "radio") {
        if (el.checked) data[el.name] = el.value;
      } else data[el.name] = el.value;
    });
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(data));
    } catch (err) {
      /* ignore */
    }
  }

  function restoreDraft() {
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (!raw) return;
      const data = JSON.parse(raw);
      Object.keys(data).forEach(function (name) {
        const el = form.elements[name];
        if (!el) return;
        if (el instanceof RadioNodeList) el.value = data[name];
        else if (el.type === "checkbox") el.checked = Boolean(data[name]);
        else el.value = data[name];
      });
    } catch (err) {
      /* ignore */
    }
  }

  function fillReview() {
    const list = root.querySelector("[data-review]");
    if (!list) return;
    const rows = [
      ["permitType", copy.labels.permitType],
      ["applicant", copy.labels.applicant],
      ["business", copy.labels.business],
      ["email", copy.labels.email],
      ["phone", copy.labels.phone],
      ["street", copy.labels.street],
      ["city", copy.labels.city],
      ["zip", copy.labels.zip],
      ["seating", copy.labels.seating],
      ["outdoor", copy.labels.outdoor],
    ];
    list.innerHTML = rows.map(function (row) {
      let value = valueOf(row[0]);
      if (row[0] === "permitType") value = copy.permitNames[value] || value;
      if (row[0] === "seating" || row[0] === "outdoor") value = copy.yesNo[value] || value;
      if (row[0] === "city") value = copy.cityNames[value] || value;
      return "<li><strong>" + row[1] + "</strong><span>" + escapeHtml(value || "—") + "</span></li>";
    }).join("");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function revealConfirm() {
    const rootEl = document.documentElement;
    const previous = rootEl.style.scrollBehavior;
    rootEl.style.scrollBehavior = "auto";
    confirm.focus({ preventScroll: true });
    const notice = document.querySelector(".demo-notices");
    const header = document.querySelector(".site-header");
    const headerSticky = header && getComputedStyle(header).position === "sticky";
    const offset = (notice ? notice.offsetHeight : 0) + (headerSticky ? header.offsetHeight : 0) + 16;
    const top = confirm.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo(0, Math.max(0, top));
    rootEl.style.scrollBehavior = previous;
  }

  function render() {
    steps.forEach(function (step, i) {
      step.hidden = i !== index;
    });
    progress.forEach(function (item, i) {
      item.removeAttribute("aria-current");
      item.classList.toggle("is-done", i < index);
      if (i === index) item.setAttribute("aria-current", "step");
    });
    const heading = steps[index].querySelector("h2");
    if (ready && heading) heading.focus();
    ready = true;
  }

  function go(next) {
    index = next;
    if (index === 3) fillReview();
    render();
    saveDraft();
  }

  root.querySelectorAll("[data-next]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const errors = validateStep(index);
      showErrors(errors);
      if (errors.length) return;
      go(Math.min(index + 1, steps.length - 1));
    });
  });
  root.querySelectorAll("[data-back]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      showErrors([]);
      go(Math.max(index - 1, 0));
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const errors = validateStep(3);
    showErrors(errors);
    if (errors.length) return;
    const ref = "MW-DEMO-" + String(Math.floor(10000 + Math.random() * 90000));
    confirm.hidden = false;
    form.hidden = true;
    root.querySelector("[data-progress-wrap]").hidden = true;
    confirm.querySelector("[data-ref]").textContent = ref;
    revealConfirm();
    try {
      sessionStorage.removeItem(storageKey);
    } catch (err) {
      /* ignore */
    }
  });

  form.addEventListener("input", saveDraft);
  form.addEventListener("focusout", function (event) {
    const el = event.target;
    if (!el || !el.name || el.type === "button" || el.type === "submit") return;
    if (!steps[index] || !steps[index].contains(el)) return;
    setError(el, messageFor(el));
  });
  restoreDraft();
  render();
})();
