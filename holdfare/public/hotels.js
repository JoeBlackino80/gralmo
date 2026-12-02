// holdfare.com – hotelový formulár: vyhľadávanie cez /api/hotels
// (kľúč GRALMO zostáva na serveri). Obsah stránky je server-rendered,
// toto je len vylepšenie formulára.
(function () {
  const form = document.getElementById("hotelForm");
  if (!form) return;

  const box = document.getElementById("hotelBox");
  const btn = document.getElementById("hotelSearchBtn");
  const noHotels = btn.dataset.noHotels || "No available hotels in this city for these dates.";
  const nightsTxt = btn.dataset.nights || "nights";
  const perNightTxt = btn.dataset.perNight || "per night";
  const totalTxt = btn.dataset.total || "stay total";
  const unavailableTxt = btn.dataset.unavailable || "Unavailable";

  btn.addEventListener("click", async () => {
    const city = form.city.value.trim();
    const checkin = form.checkin.value;
    const checkout = form.checkout.value;
    const guests = form.guests.value || "1";
    if (!city || !checkin || !checkout) {
      box.innerHTML = `<p class="muted">${noHotels}</p>`;
      return;
    }
    box.textContent = "…";
    try {
      const qs = `city=${encodeURIComponent(city)}&checkin=${encodeURIComponent(checkin)}` +
        `&checkout=${encodeURIComponent(checkout)}&guests=${encodeURIComponent(guests)}`;
      const r = await fetch(`/api/hotels?${qs}`);
      const data = await r.json();
      if (!r.ok || !data.hotels || !data.hotels.length) {
        box.innerHTML = `<p class="muted">${noHotels}</p>`;
        return;
      }
      box.innerHTML = "";
      data.hotels.forEach((h) => {
        const label = document.createElement("label");
        label.className = "flight" + (h.available ? "" : " off");
        const stars = "★".repeat(h.stars) + "☆".repeat(5 - h.stars);
        label.innerHTML =
          `<input type="radio" name="hotelPick" value="${h.id}" ${h.available ? "" : "disabled"}>` +
          `<strong>${h.name}</strong> <span class="stars">${stars}</span><br>` +
          `<span class="muted">${h.area} · ${h.city}, ${h.country} · ` +
          `${h.nights} ${nightsTxt} · €${h.pricePerNight} ${perNightTxt} · ` +
          `${totalTxt} €${h.totalStay}` +
          (h.available ? "" : ` · <strong>${unavailableTxt}</strong>`) + `</span>`;
        if (h.available) {
          label.querySelector("input").addEventListener("change", () => {
            form.hotelId.value = h.id;
            form.hotelName.value = h.name;
            form.hotelCity.value = h.city;
            form.hotelStars.value = h.stars;
            form.hotelPrice.value = h.pricePerNight;
            form.hotelTotal.value = h.totalStay;
            box.querySelectorAll(".flight").forEach((el) => el.classList.remove("sel"));
            label.classList.add("sel");
          });
        }
        box.appendChild(label);
      });
    } catch {
      box.innerHTML = `<p class="muted">${noHotels}</p>`;
    }
  });

  // zvýraznenie zvoleného plánu
  form.querySelectorAll(".plan input").forEach((r) =>
    r.addEventListener("change", () => {
      form.querySelectorAll(".plan").forEach((c) => c.classList.remove("sel"));
      r.closest(".plan").classList.add("sel");
    })
  );

  // Pack: pri platnom PNR (6 znakov) sa v plánoch zobrazí polovičná cena
  const pnrInput = form.querySelector('input[name="flightPnr"]');
  const packNote = document.getElementById("packApplied");
  const syncPackPrice = () => {
    const pnr = (pnrInput.value || "").toUpperCase().trim();
    const pack = /^[A-Z0-9]{6}$/.test(pnr);
    form.querySelectorAll(".amount").forEach((el) => {
      el.textContent = "€" + (pack ? el.dataset.pack : el.dataset.full);
    });
    if (packNote) packNote.hidden = !pack;
  };
  if (pnrInput) {
    pnrInput.addEventListener("input", syncPackPrice);
    syncPackPrice(); // aj keď prišiel PNR prefilled z order-done
  }
})();
