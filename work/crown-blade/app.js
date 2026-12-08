(() => {
  const cfg = window.BUSINESS_CONFIG;
  if (!cfg) return;

  // Hydrate brand & metadata
  document.title = `${cfg.brandName} — ${cfg.city}`;
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText("nav-brand", cfg.brandName);
  setText("card-brand", cfg.brandName);
  setText("card-city", cfg.city);
  setText("hero-badge", cfg.heroBadge);
  setText("hero-tagline", cfg.tagline);
  setText("stat-rating", `${cfg.rating} ★`);
  setText("stat-reviews", `${cfg.reviewCount} Google Reviews`);
  setText("stat-years", cfg.yearsOpen);
  setText("reviews-rating", cfg.rating);
  setText("visit-address", cfg.address);
  setText("phone-text", cfg.phoneDisplay);
  setText("ig-text", `📸 ${cfg.instagramHandle}`);
  setText("footer-brand", `© ${new Date().getFullYear()} ${cfg.brandName}. All rights reserved.`);

  const phoneLink = document.getElementById("phone-link");
  if (phoneLink) phoneLink.href = `tel:${cfg.phoneRaw}`;

  // Render services
  const servicesGrid = document.getElementById("services-grid");
  const bookServiceSelect = document.getElementById("book-service");
  cfg.services.forEach((svc) => {
    const card = document.createElement("article");
    card.className = "service-card";
    card.innerHTML = `
      <div>
        <div class="service-top">
          <h3 class="service-title">${svc.name}</h3>
          <span class="service-price">${svc.price}</span>
        </div>
        <div class="service-meta">
          <span>⏱ ${svc.duration}</span>
          ${svc.popular ? '<span class="popular-pill">MOST POPULAR</span>' : ""}
        </div>
        <p class="service-desc">${svc.desc}</p>
      </div>
      <button class="service-book" data-service="${svc.name}">Book this service →</button>
    `;
    servicesGrid.appendChild(card);

    const opt = document.createElement("option");
    opt.value = `${svc.name} (${svc.price})`;
    opt.textContent = `${svc.name} — ${svc.price}`;
    bookServiceSelect.appendChild(opt);
  });

  // Render reviews
  const reviewsGrid = document.getElementById("reviews-grid");
  cfg.reviews.forEach((rev) => {
    const card = document.createElement("article");
    card.className = "review-card";
    card.innerHTML = `
      <div class="stars">★★★★★</div>
      <p>"${rev.text}"</p>
      <div class="review-author">${rev.author}</div>
      <div class="review-role">${rev.role}</div>
    `;
    reviewsGrid.appendChild(card);
  });

  // Render hours
  const hoursList = document.getElementById("hours-list");
  cfg.hours.forEach((h) => {
    const row = document.createElement("div");
    row.className = "hours-row";
    row.innerHTML = `<span>${h.days}</span><span>${h.time}</span>`;
    hoursList.appendChild(row);
  });

  // Default booking date to tomorrow
  const dateInput = document.getElementById("book-date");
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  dateInput.value = tomorrow;
  dateInput.min = new Date().toISOString().split("T")[0];

  // Modal controls
  const modal = document.getElementById("booking-modal");
  const form = document.getElementById("booking-form");
  const successBox = document.getElementById("booking-success");
  const summary = document.getElementById("booking-summary");
  const waBtn = document.getElementById("whatsapp-confirm");
  const timeSelect = document.getElementById("book-time");

  const openModal = (preService, preTime) => {
    form.classList.remove("hidden");
    successBox.classList.add("hidden");
    if (preService) {
      const match = Array.from(bookServiceSelect.options).find((o) =>
        o.value.startsWith(preService),
      );
      if (match) bookServiceSelect.value = match.value;
    }
    if (preTime) {
      timeSelect.value = preTime;
    }
    modal.classList.remove("hidden");
  };

  const closeModal = () => modal.classList.add("hidden");

  document.querySelectorAll(".open-booking").forEach((btn) => {
    btn.addEventListener("click", () => openModal(null, btn.dataset.time));
  });

  servicesGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".service-book");
    if (btn) openModal(btn.dataset.service, null);
  });

  document.getElementById("close-modal").addEventListener("click", closeModal);
  modal.querySelector(".modal-backdrop").addEventListener("click", closeModal);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const service = bookServiceSelect.value;
    const date = dateInput.value;
    const time = timeSelect.value;
    const name = document.getElementById("book-name").value.trim();
    const phone = document.getElementById("book-phone").value.trim();

    summary.textContent = `Thanks ${name}! Your request for ${service} on ${date} at ${time} is ready.`;
    const msg = encodeURIComponent(
      `Hi ${cfg.brandName}! I'd like to confirm my booking:\n• Service: ${service}\n• Date: ${date} at ${time}\n• Name: ${name}\n• Phone: ${phone}`,
    );
    waBtn.href = `https://wa.me/${cfg.whatsappNumber}?text=${msg}`;

    form.classList.add("hidden");
    successBox.classList.remove("hidden");
  });
})();
