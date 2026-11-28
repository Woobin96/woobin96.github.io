function initializeMobileNavigation() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector("#site-navigation");
  const nav = toggle.closest("nav");
  const mobileLayout = window.matchMedia("(max-width: 720px)");

  function setExpanded(expanded) {
    toggle.setAttribute("aria-expanded", String(expanded));
  }

  toggle.addEventListener("click", () => {
    setExpanded(toggle.getAttribute("aria-expanded") === "false");
  });
  links.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setExpanded(false);
    }
  });
  nav.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setExpanded(false);
      toggle.focus();
    }
  });
  nav.addEventListener("focusout", (event) => {
    if (!nav.contains(event.relatedTarget)) {
      setExpanded(false);
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (!nav.contains(event.target)) {
      setExpanded(false);
    }
  });
  mobileLayout.addEventListener?.("change", () => setExpanded(false));
  document.documentElement.classList.add("compact-nav");
  toggle.hidden = false;
}

function animatePortfolioOnScroll() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove("reveal-pending");
        if (entry.target.hasAttribute("data-moment")) {
          entry.target.classList.add("moment-entered");
        }
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });

  const viewportHeight = document.documentElement.clientHeight;
  const belowFold = [...document.querySelectorAll("[data-reveal]")]
    .filter((block) => block.getBoundingClientRect().top >= viewportHeight);
  for (const block of belowFold) {
    block.classList.add("reveal-pending");
    observer.observe(block);
  }

  for (const block of document.querySelectorAll("[data-moment]")) {
    observer.observe(block);
  }
}

initializeMobileNavigation();
animatePortfolioOnScroll();
