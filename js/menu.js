/* Menu foundation: semantic HTML is the source of truth.
   Each item exposes its category through data-category. Filters are progressive. */
(() => {
  "use strict";
  const ready = window.Savor?.ready;
  if (!ready) return;

  function initMenuFilters() {
    const filters = document.querySelector("[data-menu-filters]");
    const list = document.querySelector("[data-menu-list]");
    const status = document.querySelector("[data-menu-status]");
    if (!filters || !list || !status) return;
    const buttons = [...filters.querySelectorAll("[data-filter]")];
    const items = [...list.querySelectorAll("[data-category]")];

    function applyFilter(category) {
      let shown = 0;
      items.forEach((item) => {
        const match = category === "all" || item.dataset.category.split(/\s+/).includes(category);
        item.hidden = !match;
        if (match) shown += 1;
      });
      buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === category)));
      status.textContent = shown + (shown === 1 ? " sample menu item displayed." : " sample menu items displayed.");
    }

    filters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (button && filters.contains(button)) applyFilter(button.dataset.filter);
    });
    filters.hidden = false;
    applyFilter("all");
  }
  ready(initMenuFilters);
})();
