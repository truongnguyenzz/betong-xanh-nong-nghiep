(function () {
  // Mobile menu toggle (flat, no animations)
  var toggleBtn = document.querySelector("[data-nav-toggle]");
  var navMenu = document.querySelector("[data-nav-menu]");

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener("click", function () {
      var expanded = toggleBtn.getAttribute("aria-expanded") === "true";
      toggleBtn.setAttribute("aria-expanded", String(!expanded));
      navMenu.classList.toggle("is-open", !expanded);
    });
  }

  // Simple category filter on Sản phẩm page
  var filterButtons = document.querySelectorAll("[data-filter]");
  var productCards = document.querySelectorAll("[data-category]");

  if (filterButtons.length > 0 && productCards.length > 0) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var selected = btn.getAttribute("data-filter");

        filterButtons.forEach(function (item) {
          item.classList.toggle("is-active", item === btn);
        });

        productCards.forEach(function (card) {
          var category = card.getAttribute("data-category");
          var match = selected === "all" || category === selected;
          card.classList.toggle("is-hidden", !match);
        });
      });
    });
  }
})();
