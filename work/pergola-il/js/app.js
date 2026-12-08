(function () {
  const params = new URLSearchParams(window.location.search);
  const key = (params.get("shop") || "default").toLowerCase();
  const shops = window.PERGOLA_SHOPS || {};
  const shop = shops[key] || shops.default || Object.values(shops)[0];

  if (shop) {
    document.title = `${shop.name} | פרגולות אלומיניום והצללה אדריכלית`;

    const setText = (k, v) => {
      document.querySelectorAll(`[data-shop="${k}"]`).forEach((el) => {
        el.textContent = v;
      });
    };

    setText("name", shop.name);
    setText("monogram", shop.monogram || "AL");
    setText("subtitle", shop.subtitle || "פרגולות אלומיניום והצללה אדריכלית");
    setText("phone", shop.phoneDisplay);
    setText("phoneFull", shop.phoneDisplay);
    setText("phoneBtn", shop.phoneDisplay);
    setText("rating", shop.rating);
    setText("city", shop.city);
    setText("address", shop.address);
    setText("reviewCountText", `${shop.reviewCount} ביקורות מאומתות בגוגל`);
    setText("heroTitle", shop.heroTitle || "פרגולות אלומיניום בהתאמה אדריכלית.");
    setText("heroDesc", shop.heroDesc);
    setText("servicesLine", shop.servicesLine || "פרגולות אלומיניום, פרגולות חשמליות, סגירות חורף ושערים");
    setText("ownerDisplay", shop.owner ? shop.owner : "הצוות המקצועי שלנו");

    document.querySelectorAll("[data-shop-tel]").forEach((a) => {
      a.href = `tel:${shop.phoneDisplay.replace(/[^0-9]/g, "")}`;
    });

    const reviewsGrid = document.getElementById("reviewsGrid");
    if (reviewsGrid && Array.isArray(shop.reviews)) {
      reviewsGrid.innerHTML = shop.reviews
        .map(
          (r) => `
        <article class="review-card">
          <div>
            <div class="stars-gold" style="margin-bottom:10px;">★★★★★</div>
            <p class="review-quote">"${r.text}"</p>
          </div>
          <div class="review-author">
            <strong>${r.author}</strong>
            <span class="review-badge">Google Reviews ✓</span>
          </div>
        </article>`
        )
        .join("");
    }
  }

  // Interactive Pergola Spec Planner
  let selectedType = "פרגולה חשמלית (רפפות)";
  let selectedColor = "שחור איירון";
  let widthM = 5.0;
  let depthM = 4.0;

  const widthSlider = document.getElementById("widthSlider");
  const depthSlider = document.getElementById("depthSlider");
  const widthVal = document.getElementById("widthVal");
  const depthVal = document.getElementById("depthVal");
  const areaBadge = document.getElementById("areaBadge");
  const overlayType = document.getElementById("overlayType");
  const overlayDims = document.getElementById("overlayDims");
  const overlayColor = document.getElementById("overlayColor");
  const showcaseImg = document.getElementById("showcaseImg");

  function setShowcaseImage(kind) {
    if (!showcaseImg) return;
    const target = kind === "winter" ? "images/pergola-winter.jpg" : "images/pergola-hero.jpg";
    if (!showcaseImg.src.endsWith(target)) {
      showcaseImg.src = target;
    }
  }

  function syncPlannerUI() {
    const area = Math.round(widthM * depthM * 10) / 10;
    const wStr = Number.isInteger(widthM) ? `${widthM}` : widthM.toFixed(1);
    const dStr = Number.isInteger(depthM) ? `${depthM}` : depthM.toFixed(1);
    if (widthVal) widthVal.textContent = `${wStr} מ׳`;
    if (depthVal) depthVal.textContent = `${dStr} מ׳`;
    if (areaBadge) areaBadge.textContent = `${area} מ״ר (${wStr}×${dStr} מ׳)`;
    if (overlayType) overlayType.textContent = selectedType;
    if (overlayDims) overlayDims.textContent = `${wStr} × ${dStr} מ׳ (${area} מ״ר)`;
    if (overlayColor) overlayColor.textContent = selectedColor;
  }

  document.querySelectorAll(".type-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".type-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedType = btn.dataset.type;
      setShowcaseImage(btn.dataset.img);
      syncPlannerUI();
    });
  });

  document.querySelectorAll(".swatch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedColor = btn.dataset.color;
      setShowcaseImage(btn.dataset.img);
      syncPlannerUI();
    });
  });

  document.querySelectorAll(".sol-quote-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetType = btn.dataset.type;
      document.querySelectorAll(".type-chip").forEach((chip) => {
        if (chip.dataset.type === targetType) chip.click();
      });
      document.getElementById("planner")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  if (widthSlider) {
    widthSlider.addEventListener("input", () => {
      widthM = Number(widthSlider.value);
      syncPlannerUI();
    });
  }
  if (depthSlider) {
    depthSlider.addEventListener("input", () => {
      depthM = Number(depthSlider.value);
      syncPlannerUI();
    });
  }

  function openWhatsAppWithSpec() {
    if (!shop) return;
    const area = Math.round(widthM * depthM * 10) / 10;
    const addons = Array.from(document.querySelectorAll(".addon-check input:checked")).map((i) => i.value);
    const addonsText = addons.length ? ` | תוספות: ${addons.join(", ")}` : "";
    const greeting = shop.owner ? `היי ${shop.owner}` : `שלום צוות ${shop.name}`;
    const msg = `${greeting}, תכננתי באתר פרגולה ואשמח להצעת מחיר מסודרת:\n• דגם: ${selectedType}\n• מידות: ${widthM}×${depthM} מ׳ (${area} מ״ר)\n• צבע פרופיל: ${selectedColor}${addonsText}\nאפשר לתאם מדידה / הערכת מחיר?`;
    window.open(`https://wa.me/${shop.phoneIntl}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  ["sendSpecWhatsApp", "navQuoteBtn", "footerWhatsAppBtn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", openWhatsAppWithSpec);
  });

  syncPlannerUI();
})();
