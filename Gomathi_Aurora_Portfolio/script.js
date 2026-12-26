/* Lightweight interactions; no external JavaScript dependencies. */
document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const topButton = document.querySelector(".to-top");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const closeMenu = () => {
    if (!menuButton || !nav) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
  };

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open);
    });
    navLinks.forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const revealItems = document.querySelectorAll(".reveal");
  if (!reducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  const sections = [...document.querySelectorAll("main section[id]")];
  const updateScrollUI = () => {
    if (topButton) topButton.classList.toggle("visible", window.scrollY > 450);
    let active = "home";
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 180) active = section.id;
    });
    navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${active}`));
  };
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();
  topButton?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));

  // Pause other media when a video starts, avoiding multiple simultaneous players.
  const videos = [...document.querySelectorAll("video")];
  videos.forEach(video => {
    video.addEventListener("play", () => videos.forEach(other => {
      if (other !== video && !other.paused) other.pause();
    }));
  });

  // Subtle pointer parallax on the hero artwork, disabled for touch/reduced-motion.
  const heroArt = document.querySelector(".hero-art");
  if (heroArt && !reducedMotion && window.matchMedia("(pointer:fine)").matches) {
    heroArt.addEventListener("pointermove", event => {
      const rect = heroArt.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      heroArt.style.setProperty("--pointer-x", `${x * 8}px`);
      heroArt.style.setProperty("--pointer-y", `${y * 8}px`);
      const portrait = heroArt.querySelector(".portrait-card");
      if (portrait) portrait.style.transform = `rotateY(${-7 + x * 5}deg) rotateX(${3 - y * 5}deg) translate3d(${x * 4}px,${y * 4}px,0)`;
    });
    heroArt.addEventListener("pointerleave", () => {
      const portrait = heroArt.querySelector(".portrait-card");
      if (portrait) portrait.style.transform = "";
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});
