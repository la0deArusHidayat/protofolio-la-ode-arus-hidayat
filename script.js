/* Progressive enhancement: all content and links also work without JavaScript. */
(() => {
  "use strict";

  document.documentElement.classList.add("js");
  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#site-navigation");
  const header = document.querySelector(".site-header");
  if (menuButton && navigation && header) {
    const mobile = window.matchMedia("(max-width: 900px)");
    const setMenu = (open, returnFocus = false) => {
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute(
        "aria-label",
        open ? "Tutup menu navigasi" : "Buka menu navigasi",
      );
      navigation.hidden = mobile.matches && !open;
      if (returnFocus) menuButton.focus();
    };
    const syncNavigation = () => {
      menuButton.hidden = !mobile.matches;
      if (mobile.matches && navigation.contains(document.activeElement))
        menuButton.focus();
      setMenu(false);
    };
    menuButton.addEventListener("click", () => {
      setMenu(menuButton.getAttribute("aria-expanded") !== "true");
    });
    navigation.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link || !mobile.matches) return;
      setMenu(false);
      const hash = link.getAttribute("href");
      if (hash && hash.startsWith("#")) {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }
      }
    });
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        menuButton.getAttribute("aria-expanded") === "true"
      ) {
        setMenu(false, true);
      }
    });
    document.addEventListener("click", (event) => {
      if (
        !header.contains(event.target) &&
        menuButton.getAttribute("aria-expanded") === "true"
      ) {
        setMenu(false);
      }
    });
    header.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !header.contains(event.relatedTarget))
        setMenu(false);
    });
    mobile.addEventListener("change", syncNavigation);
    syncNavigation();
  }

  const filters = document.querySelector(".project-filters");
  const cards = [...document.querySelectorAll("[data-project]")];
  const count = document.querySelector("#project-count");
  if (filters && cards.length) {
    filters.hidden = false;
    filters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      const category = button.dataset.filter;
      filters.querySelectorAll("[data-filter]").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      let visible = 0;
      cards.forEach((card) => {
        const matches =
          category === "all" ||
          card.dataset.category.split(" ").includes(category);
        card.hidden = !matches;
        if (matches) visible += 1;
      });
      if (count) count.textContent = `${visible} proyek ditampilkan`;
    });
  }

  const copyButton = document.querySelector("[data-copy-email]");
  const copyStatus = document.querySelector("#copy-status");
  if (copyButton && copyStatus) {
    // Clipboard access needs HTTPS or localhost. The email link always remains usable.
    if (navigator.clipboard && window.isSecureContext) {
      copyButton.hidden = false;
      copyButton.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(copyButton.dataset.copyEmail);
          copyStatus.textContent = "Alamat email berhasil disalin.";
        } catch {
          copyStatus.textContent =
            "Email belum tersalin. Pilih alamat email di atas untuk menyalinnya secara manual.";
        }
      });
    }
  }

  if ("IntersectionObserver" in window && navigation) {
    const sectionLinks = [...navigation.querySelectorAll('a[href^="#"]')];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          sectionLinks.forEach((link) => {
            if (link.getAttribute("href") === `#${entry.target.id}`)
              link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-12% 0px -65% 0px", threshold: 0 },
    );
    sectionLinks.forEach((link) => {
      const section = document.getElementById(link.hash.slice(1));
      if (section) observer.observe(section);
    });
  }

  // Include collapsed experience and certification content when printing.
  let printDetails = [];
  window.addEventListener("beforeprint", () => {
    printDetails = [...document.querySelectorAll("details:not([open])")];
    printDetails.forEach((detail) => {
      detail.open = true;
    });
  });
  window.addEventListener("afterprint", () => {
    printDetails.forEach((detail) => {
      detail.open = false;
    });
    printDetails = [];
  });
})();
