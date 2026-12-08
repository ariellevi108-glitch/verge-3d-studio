import Lenis from "lenis";
import { getActiveShop } from "./shops.js";

const shop = getActiveShop().data;

// 1. Hydrate Dynamic Workshop Branding, Reviews, Hours & WhatsApp
document.title = `${shop.brand} — דיטיילינג, פוליש ונאנו ב${shop.city}`;

const setHtml = (sel, html) => {
  const el = document.querySelector(sel);
  if (el) el.innerHTML = html;
};
const setText = (sel, text) => {
  const el = document.querySelector(sel);
  if (el) el.textContent = text;
};

setText(".brand-mark", shop.mark);
setText(".brand strong", shop.brand);
setText(".brand small", shop.subtitle);
setText(".rating-pill span:last-child", shop.heroPill);
setHtml(".hero-title", shop.heroTitle);
setHtml(".hero-sub", shop.heroSub);

const trustStrongs = document.querySelectorAll(".trust-bar strong");
const trustSpans = document.querySelectorAll(".trust-bar span");
if (trustStrongs[0]) trustStrongs[0].textContent = `${shop.rating} ★`;
if (trustSpans[0]) trustSpans[0].textContent = `${shop.reviewCount} ביקורות בגוגל`;
if (trustStrongs[1]) trustStrongs[1].textContent = shop.hoursShort;
if (trustSpans[1]) trustSpans[1].textContent = shop.hoursShortSub;

// Update phone & WhatsApp links everywhere
document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
  a.href = `tel:${shop.phoneRaw}`;
  if (a.classList.contains("phone-pill")) a.textContent = `📞 ${shop.phoneDisplay}`;
  else if (a.textContent.includes("052")) a.textContent = `📞 חייג ${shop.phoneDisplay}`;
});

document.querySelectorAll('a[href^="https://wa.me/"]').forEach((a) => {
  a.href = `https://wa.me/${shop.waDigits}`;
  if (a.textContent.includes("אריה")) a.textContent = `💬 שלח הודעה ל${shop.owner} בוואטסאפ`;
});

// Update Lab Experience section
setText("#lab .eyebrow", shop.labEyebrow);
setHtml("#lab .sec-head h2", shop.labTitle);
const labCards = document.querySelectorAll("#lab .lab-card");
shop.labCards.forEach((item, idx) => {
  if (!labCards[idx]) return;
  const h3 = labCards[idx].querySelector("h3");
  const p = labCards[idx].querySelector("p");
  if (h3) h3.textContent = item.title;
  if (p) p.textContent = item.text;
});

// Update Services owner references
setText("#services .sec-head p", `כל רכב נבדק אישית מול ${shop.owner} כדי להתאים את הפתרון המדויק למצב הצבע — בלי קיצורי דרך ובלי עבודה חפיפניקית.`);
const mainPkgBtn = document.querySelector('.pkg-card.featured .open-booking');
if (mainPkgBtn) mainPkgBtn.textContent = `תיאום פוליש ונאנו עם ${shop.owner} ←`;
const compareBtn = document.querySelector("#compare .open-booking");
if (compareBtn) compareBtn.textContent = `שלח ל${shop.owner} תמונה של הרכב ←`;

// Update Reviews section
setHtml("#reviews .sec-head h2", `${shop.rating} כוכבים. <span>${shop.reviewCount} ביקורות בגוגל.</span>`);
setText("#reviews .sec-head p", `מה אומרים לקוחות שכבר הפקידו את הרכב שלהם אצל ${shop.owner} ב${shop.city}:`);
const revCards = document.querySelectorAll("#reviews .review-card");
shop.reviews.forEach((rev, idx) => {
  if (!revCards[idx]) return;
  const q = revCards[idx].querySelector(".rev-quote");
  const a = revCards[idx].querySelector(".rev-author strong");
  if (q) q.textContent = `"${rev.text}"`;
  if (a) a.textContent = rev.author;
});

// Update Contact & Footer
setHtml("#contact .contact-card h2", `${shop.brand} <span>${shop.city}</span>`);
setText("#contact .contact-desc", `${shop.address} — שלחו תמונה של הרכב או השריטה בוואטסאפ וקבלו מענה אישי ומקצועי מ${shop.owner}.`);
const infoCard = document.querySelector("#contact .info-card");
if (infoCard) {
  const rowsHtml = [
    ...shop.hoursRows.map(([k, v]) => `<div class="info-row"><span>${k}</span><strong>${v}</strong></div>`),
    `<div class="info-row"><span>כתובת</span><strong>${shop.address}</strong></div>`,
    `<div class="info-row"><span>טלפון / וואטסאפ</span><strong dir="ltr">${shop.phoneDisplay}</strong></div>`,
  ].join("");
  infoCard.innerHTML = `<h3>שעות פעילות ופרטים</h3>${rowsHtml}`;
}
setText(".footer-inner span:first-child", `© 2026 ${shop.brand} — ${shop.address}`);
setText(".footer-inner span:last-child", `דירוג ${shop.rating} ★ בגוגל • פוליש, ציפוי נאנו, PPF ודיטיילינג`);

// Modal owner personalization
setText("#booking-modal .eyebrow", `תיאום מהיר מול ${shop.owner}`);
const modalSubmitBtn = document.querySelector('#booking-form button[type="submit"]');
if (modalSubmitBtn) modalSubmitBtn.textContent = `שלח ל${shop.owner} בוואטסאפ ←`;

// 2. Smooth Scroll
const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute("href"));
    if (target) lenis.scrollTo(target, { duration: 1.2 });
  });
});

// 3. Vehicle size switcher
const vehBtns = Array.from(document.querySelectorAll(".veh-btn"));
const timeEls = Array.from(document.querySelectorAll(".pkg-time"));
let selectedVehicleLabel = "פרטי / קופה";

vehBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const size = btn.dataset.size;
    selectedVehicleLabel = btn.textContent.trim();
    vehBtns.forEach((b) => b.classList.toggle("active", b === btn));
    timeEls.forEach((el) => {
      if (el.dataset[size]) el.textContent = el.dataset[size];
    });
  });
});

// 4. Before / After Slider
const slider = document.getElementById("ba-slider");
const beforeLayer = document.getElementById("ba-before-layer");
const handle = document.getElementById("ba-handle");

if (slider && beforeLayer && handle) {
  let sliding = false;
  const updatePos = (clientX) => {
    const rect = slider.getBoundingClientRect();
    const pct = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    beforeLayer.style.width = `${pct}%`;
    handle.style.left = `${pct}%`;
  };
  slider.addEventListener("pointerdown", (e) => {
    sliding = true;
    updatePos(e.clientX);
  });
  window.addEventListener("pointermove", (e) => {
    if (sliding) updatePos(e.clientX);
  });
  window.addEventListener("pointerup", () => { sliding = false; });
}

// 5. 30-Second WhatsApp Booking Modal -> Direct to Active Shop Owner
const modal = document.getElementById("booking-modal");
const form = document.getElementById("booking-form");
const doneBox = document.getElementById("booking-done");
const pkgSelect = document.getElementById("b-pkg");
const sizeSelect = document.getElementById("b-size");
const summaryEl = document.getElementById("booking-summary");
const waLink = document.getElementById("wa-link");

document.querySelectorAll(".open-booking").forEach((btn) => {
  btn.addEventListener("click", () => {
    form.classList.remove("hidden");
    doneBox.classList.add("hidden");
    if (btn.dataset.pkg) {
      const opt = Array.from(pkgSelect.options).find((o) => o.textContent.includes(btn.dataset.pkg));
      if (opt) pkgSelect.value = opt.value;
    }
    const sizeOpt = Array.from(sizeSelect.options).find((o) => o.textContent === selectedVehicleLabel);
    if (sizeOpt) sizeSelect.value = sizeOpt.value;
    modal.classList.remove("hidden");
  });
});

const closeModal = () => modal.classList.add("hidden");
document.getElementById("close-modal").addEventListener("click", closeModal);
modal.querySelector(".modal-backdrop").addEventListener("click", closeModal);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const pkg = pkgSelect.value;
  const size = sizeSelect.value;
  const car = document.getElementById("b-car").value.trim();
  const name = document.getElementById("b-name").value.trim();
  const timing = document.getElementById("b-time").value;

  summaryEl.textContent = `${pkg} עבור ${car} (${size}) • ${timing}`;
  const msg = `היי ${shop.owner}! אשמח להצעת מחיר מ${shop.brand}:\n• טיפול: ${pkg}\n• רכב: ${car} (${size})\n• מועד מועדף: ${timing}\n• שם: ${name}`;
  waLink.href = `https://wa.me/${shop.waDigits}?text=${encodeURIComponent(msg)}`;
  waLink.textContent = `💬 פתח וואטסאפ מול ${shop.owner} (${shop.phoneDisplay})`;

  form.classList.add("hidden");
  doneBox.classList.remove("hidden");
});
