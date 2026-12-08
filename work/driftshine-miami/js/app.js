import Lenis from "lenis";

// Smooth scrolling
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

// 1. Live Vehicle Size Duration & Recommendation Switcher
const vehBtns = Array.from(document.querySelectorAll(".veh-btn"));
const timeEls = Array.from(document.querySelectorAll(".pkg-time"));
let selectedVehicleLabel = "Coupe / Sedan";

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

// 2. Interactive Before / After Paint Comparison Slider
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

// 3. 60-Second Appointment Booking Modal -> Direct SMS / WhatsApp to +1 786-983-6028
const modal = document.getElementById("booking-modal");
const form = document.getElementById("booking-form");
const doneBox = document.getElementById("booking-done");
const pkgSelect = document.getElementById("b-pkg");
const sizeSelect = document.getElementById("b-size");
const dateInput = document.getElementById("b-date");
const summaryEl = document.getElementById("booking-summary");
const smsLink = document.getElementById("sms-link");
const waLink = document.getElementById("wa-link");

if (dateInput) {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  dateInput.value = tomorrow;
  dateInput.min = new Date().toISOString().split("T")[0];
}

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
  const date = dateInput.value;
  const time = document.getElementById("b-time").value;
  const addr = document.getElementById("b-addr").value.trim();
  const name = document.getElementById("b-name").value.trim();
  const phone = document.getElementById("b-phone").value.trim();

  summaryEl.textContent = `${pkg} for your ${car} (${size}) on ${date} (${time}) at ${addr}.`;

  const msg = `Hi DriftShine Miami! I'd like to book a mobile detail:\n• Package: ${pkg} (${size})\n• Vehicle: ${car}\n• Date: ${date} (${time})\n• Location: ${addr}\n• Name: ${name} | ${phone}`;
  const enc = encodeURIComponent(msg);

  smsLink.href = `sms:+17869836028?&body=${enc}`;
  waLink.href = `https://wa.me/17869836028?text=${enc}`;

  form.classList.add("hidden");
  doneBox.classList.remove("hidden");
});
