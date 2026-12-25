/* ==========================================================
   Nepalora — interaktiv funksiyalar
   ========================================================== */

(() => {
  'use strict';

  /* ---------- Ma'lumotlar ---------- */
  const tours = [
    { title: "Everest sarguzashti", price: "$1 299", days: "12 kun", tag: "Eng baland", image: "assets/images/tour-everest.webp",
      desc: "Dunyoning eng baland cho'qqisi etagigacha afsonaviy sherpa qishloqlari orqali yo'l." },
    { title: "Annapurna yo'li",     price: "$749",   days: "9 kun",  tag: "Trekking",   image: "assets/images/tour-annapurna.webp",
      desc: "Tog' qishloqlari, archazorlar va Annapurna cho'qqilariga ochilgan manzaralar." },
    { title: "Pokhara dam olishi",  price: "$849",   days: "6 kun",  tag: "Ko'l bo'yi", image: "assets/images/tour-pokhara.webp",
      desc: "Tinch Feva ko'li, yashil tepaliklar va rang-barang qayiqlar orasida hordiq." },
    { title: "Katmandu ruhi",       price: "$459",   days: "5 kun",  tag: "Madaniyat",  image: "assets/images/tour-kathmandu.webp",
      desc: "Qadimiy stupalar, ibodat bayroqlari va jonli ko'chalarga to'la poytaxt." },
    { title: "Himoloy parvozi",     price: "$1 099", days: "10 kun", tag: "Panorama",   image: "assets/images/tour-himalaya.webp",
      desc: "Quyosh botishida oltin rangga kirgan Himoloy cho'qqilari panoramasi." },
  ];

  const AUTOPLAY_MS = 4500;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Karusel ---------- */
  const carousel = document.getElementById("carousel");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  let active = 2;
  let cards = [];
  let autoplayId = null;

  function buildCarousel() {
    tours.forEach((t, i) => {
      const card = document.createElement("article");
      card.className = "tour-card";
      card.innerHTML = `
        <div class="inner">
          <img src="${t.image}" alt="${t.title}" width="800" height="1000" loading="lazy" draggable="false" />
          <div class="tour-overlay"></div>
          <div class="tour-body">
            <div class="flex justify-between items-center gap-3">
              <h3 class="tour-title">${t.title}</h3>
              <span class="tour-price">${t.price}</span>
            </div>
            <p class="tour-desc">${t.desc}</p>
            <div class="flex gap-2 mt-3 text-[11px]">
              <span class="tour-tag">${t.tag}</span>
              <span class="tour-tag">${t.days}</span>
            </div>
            <a href="#aloqa" class="tour-link">Batafsil</a>
          </div>
        </div>`;
      card.addEventListener("click", (e) => {
        if (i === active) return;
        e.preventDefault(); // yon karta bosilganda faqat oldinga chiqadi
        setActive(i);
      });
      carousel.appendChild(card);
    });
    cards = Array.from(carousel.querySelectorAll(".tour-card"));
  }

  function layout() {
    const n = cards.length;
    const cardWidth = cards[0].offsetWidth;
    const step = Math.min(cardWidth * 0.86, carousel.clientWidth * 0.27);
    cards.forEach((card, i) => {
      // eng qisqa aylana masofa: har doim ikki tomonda ham kartalar turadi
      let d = (i - active + n) % n;
      if (d > n / 2) d -= n;
      const abs = Math.abs(d);
      const hidden = abs > 2;
      const scale = 1 - abs * 0.12;

      card.style.transform =
        `translateX(${d * step}px) translate(-50%, ${abs * 18}px) ` +
        `scale(${scale}) rotateY(${-d * 8}deg)`;
      card.style.opacity = hidden ? 0 : 1 - abs * 0.12;
      card.style.filter = abs ? `brightness(${1 - abs * 0.14})` : "none";
      card.style.zIndex = 10 - abs;
      card.style.pointerEvents = hidden ? "none" : "auto";
      card.style.cursor = abs ? "pointer" : "default";
      card.setAttribute("aria-hidden", String(abs > 0));
      card.querySelector("a").tabIndex = abs ? -1 : 0;
    });
  }

  function setActive(index) {
    active = (index + tours.length) % tours.length;
    layout();
  }

  function startAutoplay() {
    stopAutoplay();
    if (reducedMotion.matches) return;
    autoplayId = setInterval(() => setActive(active + 1), AUTOPLAY_MS);
  }

  function stopAutoplay() {
    if (autoplayId) clearInterval(autoplayId);
    autoplayId = null;
  }

  function initCarousel() {
    buildCarousel();
    layout();
    startAutoplay();

    prevBtn.addEventListener("click", () => { setActive(active - 1); startAutoplay(); });
    nextBtn.addEventListener("click", () => { setActive(active + 1); startAutoplay(); });
    carousel.addEventListener("mouseenter", stopAutoplay);
    carousel.addEventListener("mouseleave", startAutoplay);
    carousel.addEventListener("focusin", stopAutoplay);
    carousel.addEventListener("focusout", startAutoplay);

    let startX = null;
    carousel.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; stopAutoplay(); }, { passive: true });
    carousel.addEventListener("touchend", (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) setActive(active + (dx < 0 ? 1 : -1));
      startX = null;
      startAutoplay();
    });

    window.addEventListener("resize", layout);
  }

  /* ---------- Hero so'zlari animatsiyasi ---------- */
  function splitWords(root, baseDelay) {
    let index = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(" "));
              return;
            }
            const span = document.createElement("span");
            span.className = "word";
            span.textContent = part;
            span.style.animationDelay = `${baseDelay + index * 0.09}s`;
            index += 1;
            frag.appendChild(span);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    walk(root);
  }

  function initHeroText() {
    document.querySelectorAll("[data-split], [data-split-delay]").forEach((el, i) => {
      splitWords(el, i * 0.25);
    });
  }

  /* ---------- Hisoblagich (sanash) ---------- */
  function animateCount(el) {
    if (el.dataset.done) return;
    el.dataset.done = "1";

    const target = Number(el.dataset.count);
    const duration = 1800;
    const start = performance.now();
    const format = (n) =>
      target >= 1000
        ? Math.round(n).toLocaleString("en-US").replace(/,/g, " ")
        : String(Math.round(n));

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Nuqtali chiziqlar ---------- */
  function buildDots(el) {
    const percent = Number(el.dataset.bar);
    const total = 20;
    const filled = Math.round((total * percent) / 100) + 4;

    el.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const dot = document.createElement("span");
      dot.className = "dot";
      dot.style.setProperty("--i", i);
      if (i < filled) dot.classList.add("is-filled");
      el.appendChild(dot);
    }

    requestAnimationFrame(() => {
      el.querySelectorAll(".dot").forEach((d) => d.classList.add("is-on"));
    });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.classList.add("is-visible");
          el.querySelectorAll("[data-count]").forEach(animateCount);
          el.querySelectorAll("[data-bar]").forEach(buildDots);
          io.unobserve(el);
        });
      },
      { threshold: 0.2 }
    );

    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  }

  /* ---------- Toggle ---------- */
  function initToggle() {
    const toggle = document.getElementById("pace-toggle");
    if (!toggle) return;
    toggle.addEventListener("click", () => {
      const on = toggle.getAttribute("aria-checked") === "true";
      toggle.setAttribute("aria-checked", String(!on));
    });
  }

  /* ---------- Hero parallaks ---------- */
  function initParallax() {
    const heroBg = document.getElementById("heroBg");
    if (!heroBg || reducedMotion.matches) return;
    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        if (y > window.innerHeight * 1.2) return;
        heroBg.style.transform = `translateY(${y * 0.25}px) scale(1.05)`;
      },
      { passive: true }
    );
  }

  /* ---------- Navbar scroll holati ---------- */
  function initNav() {
    const nav = document.getElementById("nav");
    const update = () => {
      const scrolled = window.scrollY > 40;
      nav.classList.toggle("is-scrolled", scrolled);
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- Mobil menyu ---------- */
  function initMenu() {
    const nav = document.getElementById("nav");
    const btn = document.getElementById("menuBtn");
    const menu = document.getElementById("mobileMenu");
    const setOpen = (open) => {
      menu.hidden = !open;
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", () => setOpen(menu.hidden));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("click", (e) => { if (!nav.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || menu.hidden) return;
      setOpen(false);
      btn.focus();
    });
    window.matchMedia("(min-width: 1024px)").addEventListener("change", () => setOpen(false));
  }

  /* ---------- Tungi / kunduzgi rejim ---------- */
  function initTheme() {
    const root = document.documentElement;
    const btn = document.getElementById("themeBtn");
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const saved = () => { try { return localStorage.getItem("theme"); } catch (e) { return null; } };
    const apply = (dark) => {
      root.classList.toggle("dark", dark);
      btn.setAttribute("aria-pressed", String(dark));
    };
    apply(root.classList.contains("dark"));
    btn.addEventListener("click", () => {
      const dark = !root.classList.contains("dark");
      apply(dark);
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
    });
    // foydalanuvchi o'zi tanlamagan bo'lsa, tizim mavzusiga ergashadi
    system.addEventListener("change", (e) => { if (!saved()) apply(e.matches); });
  }

  /* ---------- Ishga tushirish ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    initHeroText();
    initCarousel();
    initReveal();
    initToggle();
    initParallax();
    initNav();
    initMenu();
    initTheme();

    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
  });
})();
