/**
 * hero.js — Green Hardwares Scroll-Expansion Hero
 *
 * Recreates the Framer Motion scroll-expansion animation using vanilla
 * IntersectionObserver + scroll events.
 *
 * Respects prefers-reduced-motion: renders a static fallback instead.
 */

import { icon, cleanPhoneForWhatsApp, escapeHtml } from "./utils.js";

const MEDIA_SRC = "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1920&q=85";

const _prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initHero(heroData) {
  const {
    eyebrow        = "YOUR TRUSTED HARDWARE PARTNER",
    headline       = "Everything You Need to Build Better.",
    description    = "From quality paints and plumbing essentials to electrical supplies, water tanks, and powerful pumps — find the right materials for every project.",
    primaryCtaText = "Explore Products",
    primaryCtaLink = "#categories",
    whatsAppNumber = "6381644177",
    trustIndicators = ["Quality Products","Trusted Brands","Personal Assistance"],
  } = heroData || {};

  const waPhone = cleanPhoneForWhatsApp(whatsAppNumber);
  const waUrl   = `https://wa.me/${waPhone}?text=${encodeURIComponent("Hello Green Hardwares, I am looking for quality hardware and building materials. Please assist me with product inquiries.")}`;

  const section = document.getElementById("hero-section");
  if (!section) return;

  if (_prefersReduced) {
    _renderStatic(section, { eyebrow, headline, description, primaryCtaText, primaryCtaLink, waUrl, trustIndicators });
  } else {
    _renderAnimated(section, { eyebrow, headline, description, primaryCtaText, primaryCtaLink, waUrl, trustIndicators });
  }
}

// ─── Static (prefers-reduced-motion) fallback ─────────────────────────────────
function _renderStatic(section, { eyebrow, headline, description, primaryCtaText, primaryCtaLink, waUrl, trustIndicators }) {
  section.className = "hero-static";
  section.innerHTML = `
    <div class="hero-bg-wrap">
      <img src="${MEDIA_SRC}" alt="Green Hardwares showroom" class="hero-bg-img">
      <div class="hero-overlay"></div>
    </div>
    <div class="hero-content hero-content--center">
      ${_contentHTML({ eyebrow, headline, description, primaryCtaText, primaryCtaLink, waUrl, trustIndicators, animated: false })}
    </div>`;
}

// ─── Animated hero ────────────────────────────────────────────────────────────
function _renderAnimated(section, data) {
  section.className = "hero-scroll-section";
  section.setAttribute("aria-label", "Welcome to Green Hardwares");
  section.innerHTML = `
    <div class="hero-sticky">
      <div class="hero-card" id="hero-card">
        <img src="${data.waUrl ? MEDIA_SRC : MEDIA_SRC}" class="hero-card-img" alt="Green Hardwares showroom" loading="eager">
        <div class="hero-card-overlay" id="hero-overlay"></div>
        <div class="hero-ambient"></div>
        <div class="hero-content" id="hero-content">
          ${_contentHTML({ ...data, animated: true })}
        </div>
      </div>
    </div>`;

  _bindScrollAnim(section);
  // Trigger entry animations
  requestAnimationFrame(() => {
    section.querySelectorAll(".hero-anim").forEach((el, i) => {
      setTimeout(() => el.classList.add("hero-anim--in"), i * 100);
    });
  });
}

function _contentHTML({ eyebrow, headline, description, primaryCtaText, primaryCtaLink, waUrl, trustIndicators, animated }) {
  const animCls = animated ? "hero-anim" : "";
  return `
    <div class="hero-content-inner">
      <div class="${animCls}" style="--delay:0ms">
        <span class="hero-eyebrow">
          <span class="hero-eyebrow-dot"></span>
          ${escapeHtml(eyebrow)}
        </span>
      </div>
      <h1 class="hero-headline ${animCls}" style="--delay:100ms">${escapeHtml(headline)}</h1>
      <p class="hero-desc ${animCls}" style="--delay:200ms">${escapeHtml(description)}</p>
      <div class="hero-ctas ${animCls}" style="--delay:300ms">
        <a href="${escapeHtml(primaryCtaLink)}" class="btn-primary hero-cta-primary">
          ${escapeHtml(primaryCtaText)} ${icon("ArrowRight", 16)}
        </a>
        <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn-secondary hero-cta-secondary">
          ${icon("MessageSquare", 16)} Contact on WhatsApp
        </a>
      </div>
      <div class="hero-trust ${animCls}" style="--delay:400ms">
        <div class="hero-trust-item">${icon("ShieldCheck", 16)}<span>${escapeHtml(trustIndicators[0] || "")}</span></div>
        <span class="hero-trust-dot" aria-hidden="true">·</span>
        <div class="hero-trust-item">${icon("Award", 16)}<span>${escapeHtml(trustIndicators[1] || "")}</span></div>
        <span class="hero-trust-dot" aria-hidden="true">·</span>
        <div class="hero-trust-item">${icon("Users", 16)}<span>${escapeHtml(trustIndicators[2] || "")}</span></div>
      </div>
    </div>`;
}

// ─── Scroll animation ─────────────────────────────────────────────────────────
function _bindScrollAnim(section) {
  const card    = document.getElementById("hero-card");
  const overlay = document.getElementById("hero-overlay");
  if (!card) return;

  const isMobile = () => window.innerWidth < 768;

  function lerp(a, b, t) { return a + (b - a) * Math.min(Math.max(t, 0), 1); }

  function onScroll() {
    const rect   = section.getBoundingClientRect();
    const total  = section.offsetHeight - window.innerHeight;
    const scrolled = -rect.top;
    const prog   = Math.min(Math.max(scrolled / total, 0), 1);
    const t      = Math.min(prog / 0.75, 1); // scale to [0,0.75] range

    const mobile = isMobile();

    const w  = lerp(mobile ? 92 : 70, 100, t);
    const h  = lerp(mobile ? 65 : 60, 100, t);
    const br = lerp(mobile ? 16 : 28,   0, t);

    card.style.width        = `${w}%`;
    card.style.height       = `${h}vh`;
    card.style.borderRadius = `${br}px`;

    if (overlay) overlay.style.opacity = String(lerp(0.45, 0.75, t));
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // init
}
