(function () {
  const params = new URLSearchParams(window.location.search);
  const shopKey = (params.get("shop") || "hasampera").toLowerCase();
  const shops = window.BARBER_SHOPS || {};
  const shop = shops[shopKey] || shops.hasampera;

  document.title = `${shop.fullName} | תספורות לפני ואחרי וקביעת תור`;

  const setText = (key, val) => {
    document.querySelectorAll(`[data-shop="${key}"]`).forEach((el) => {
      el.textContent = val;
    });
  };

  setText("name", shop.name);
  setText("logoTop", shop.logoTop || shop.name);
  setText("logoSub", shop.logoSub || `BARBERSHOP • ${shop.city}`);
  setText("monogram", shop.monogram || "HS");
  setText("phone", shop.phoneDisplay);
  setText("phoneFull", shop.phoneDisplay);
  setText("rating", shop.rating);
  setText("city", shop.city);
  setText("reviewCountText", `${shop.reviewCount} ביקורות בגוגל`);
  setText("heroTitle", shop.heroTitle);
  setText("heroDesc", shop.heroDesc);
  setText("address", shop.address);
  setText("hours", shop.hours);
  setText("ownerName", shop.owner);
  setText("modalShopName", shop.name);
  setText("footerBrand", shop.fullName);
  setText("footerAddress", shop.address);

  document.querySelectorAll("[data-shop-tel]").forEach((a) => {
    a.href = `tel:${shop.phoneDisplay.replace(/[^0-9]/g, "")}`;
  });

  const mapsBtn = document.getElementById("mapsNavBtn");
  if (mapsBtn) {
    mapsBtn.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${shop.name} ${shop.address}`
    )}`;
  }

  // Render Verified Google Reviews
  const reviewsGrid = document.getElementById("reviewsGrid");
  if (reviewsGrid && Array.isArray(shop.reviews)) {
    reviewsGrid.innerHTML = shop.reviews
      .map(
        (r) => `
      <article class="review-card">
        <div>
          <div class="review-stars">★★★★★</div>
          <p class="review-quote">"${r.text}"</p>
        </div>
        <div class="review-author">
          <strong>${r.author}</strong>
          <span class="review-verified">Google Reviews ✓</span>
        </div>
      </article>`
      )
      .join("");
  }

  // =========================================================
  // PHOTOREALISTIC BEFORE / AFTER HAIRCUT STUDIO CONTROLLER
  // =========================================================
  const CUTS = {
    "skin-fade": {
      label: "Skin Fade נקי",
      badge: "אחרי • Skin Fade",
      img: "images/after-skin-fade.jpg",
    },
    "textured-crop": {
      label: "Textured Crop",
      badge: "אחרי • Textured Crop",
      img: "images/after-textured-crop.jpg",
    },
    "buzz-lineup": {
      label: "Buzz & Lineup",
      badge: "אחרי • Buzz & Lineup",
      img: "images/after-buzz-lineup.jpg",
    },
    "classic-part": {
      label: "Classic Part + זקן",
      badge: "אחרי • Classic Part",
      img: "images/after-classic-part.jpg",
    },
  };

  // Preload all 4 high-res After portraits for zero-flicker instant switching
  Object.values(CUTS).forEach((c) => {
    const pre = new Image();
    pre.src = c.img;
  });

  let activeCutKey = "skin-fade";
  let animRaf = null;

  const afterImg = document.getElementById("afterImg");
  const beforeClip = document.getElementById("beforeClip");
  const compareDivider = document.getElementById("compareDivider");
  const compareRange = document.getElementById("compareRange");
  const afterBadgeLabel = document.getElementById("afterBadgeLabel");
  const selectedStyleName = document.getElementById("selectedStyleName");
  const snapButtons = document.querySelectorAll(".snap-btn");
  const cutButtons = document.querySelectorAll(".cut-btn");
  const animateRevealBtn = document.getElementById("animateRevealBtn");

  // pct = percentage of BEFORE visible on the LEFT (0 = 100% AFTER, 50 = 50/50 split, 100 = 100% BEFORE)
  function setSplit(pct) {
    const clamped = Math.max(0, Math.min(100, pct));
    if (beforeClip) beforeClip.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    if (compareDivider) compareDivider.style.left = `${clamped}%`;
    if (compareRange) compareRange.value = String(Math.round(clamped));

    snapButtons.forEach((b) => {
      const target = Number(b.dataset.snap);
      b.classList.toggle("active", Math.abs(clamped - target) <= 8);
    });
  }

  function animateSplit(fromPct, toPct, durationMs) {
    if (animRaf) cancelAnimationFrame(animRaf);
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / durationMs);
      // Smooth cubic ease-in-out
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setSplit(fromPct + (toPct - fromPct) * ease);
      if (t < 1) {
        animRaf = requestAnimationFrame(tick);
      } else {
        animRaf = null;
      }
    }
    animRaf = requestAnimationFrame(tick);
  }

  if (compareRange) {
    compareRange.addEventListener("input", () => {
      if (animRaf) cancelAnimationFrame(animRaf);
      setSplit(Number(compareRange.value));
    });
  }

  snapButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cur = compareRange ? Number(compareRange.value) : 50;
      const target = Number(btn.dataset.snap);
      animateSplit(cur, target, 480);
    });
  });

  if (animateRevealBtn) {
    animateRevealBtn.addEventListener("click", () => {
      // Silky sweep: jump to 100% Before -> glide across to 0% (100% After!)
      setSplit(100);
      setTimeout(() => animateSplit(100, 0, 1550), 90);
    });
  }

  cutButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.cut;
      const cut = CUTS[key];
      if (!cut) return;
      activeCutKey = key;

      cutButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      if (selectedStyleName) selectedStyleName.textContent = cut.label;
      if (afterBadgeLabel) afterBadgeLabel.textContent = cut.badge;
      if (afterImg) {
        afterImg.src = cut.img;
        afterImg.alt = `${cut.badge}`;
      }

      // Immediately showcase a crisp Before -> After transformation wipe for the chosen haircut!
      setSplit(92);
      setTimeout(() => animateSplit(92, 12, 1150), 60);
    });
  });

  // Start at a striking 46/54 split so visitor immediately sees BOTH overgrown Before & razor-sharp After!
  setSplit(46);

  // =========================================================
  // DIRECT WHATSAPP BOOKING MODAL
  // =========================================================
  const modal = document.getElementById("bookingModal");
  const serviceSelect = document.getElementById("clientService");
  const timeSelect = document.getElementById("clientTime");
  const nameInput = document.getElementById("clientName");

  function openModal(presetService, presetTime) {
    if (presetService && serviceSelect) {
      for (const opt of serviceSelect.options) {
        if (opt.value === presetService || opt.value.includes(presetService)) {
          serviceSelect.value = opt.value;
          break;
        }
      }
    }
    if (presetTime && timeSelect) {
      for (const opt of timeSelect.options) {
        if (opt.value.includes(presetTime)) {
          timeSelect.value = opt.value;
          break;
        }
      }
    }
    if (modal) {
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
    }
    setTimeout(() => nameInput && nameInput.focus(), 80);
  }

  function closeModal() {
    if (modal) {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    }
  }

  ["openBookingNav", "openBookingFooter", "waFab"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", () => openModal());
  });

  const bookCutHeroBtn = document.getElementById("bookCutHeroBtn");
  if (bookCutHeroBtn) {
    bookCutHeroBtn.addEventListener("click", () => {
      const cut = CUTS[activeCutKey];
      openModal(cut ? cut.label : undefined);
    });
  }

  document.querySelectorAll(".book-service-btn").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.service));
  });

  document.querySelectorAll(".slot-btn").forEach((btn) => {
    btn.addEventListener("click", () => openModal(undefined, btn.dataset.slot));
  });

  const closeBtn = document.getElementById("closeBookingModal");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  const form = document.getElementById("bookingForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (nameInput.value || "").trim() || "לקוח חדש";
      const service = serviceSelect.value;
      const time = timeSelect.value;
      const msg = `היי ${shop.owner}, אני ${name}, ראיתי את האתר ואשמח לקבוע תור ל-${service} (${time}). מה פנוי אצלך?`;
      const url = `https://wa.me/${shop.phoneIntl}?text=${encodeURIComponent(msg)}`;
      window.open(url, "_blank", "noopener");
      closeModal();
    });
  }
})();
