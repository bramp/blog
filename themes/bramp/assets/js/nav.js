document.addEventListener("DOMContentLoaded", () => {
  for (const button of document.querySelectorAll(".navbar-toggle")) {
    const selector = button.getAttribute("data-target");
    if (!selector) continue;

    const target = document.querySelector(selector);
    if (!target) continue;

    button.addEventListener("click", () => {
      const expanded = target.classList.toggle("in");
      button.setAttribute("aria-expanded", String(expanded));
    });
  }
});
