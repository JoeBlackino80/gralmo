// holdfare.com – objednávkový formulár: vyhľadanie letov cez /api/flights
// (kľúč GRALMO zostáva na serveri). Kľúčový obsah stránky je server-rendered,
// toto je len vylepšenie formulára.
(function () {
  const form = document.getElementById("orderForm");
  if (!form) return;

  const tripRound = form.querySelector('input[name="trip"][value="round"]');
  const retWrap = document.getElementById("retWrap");
  const returnWrap = document.getElementById("returnFlightWrap");
  const returnBox = document.getElementById("returnFlightBox");
  function syncRet() {
    retWrap.hidden = !tripRound.checked;
    returnWrap.hidden = !tripRound.checked;
    form.ret.required = tripRound.checked;
  }
  form.querySelectorAll('input[name="trip"]').forEach((r) => r.addEventListener("change", () => {
    syncRet();
    if (tripRound.checked && form.ret.value) runReturnSearch();
  }));
  syncRet();

  const box = document.getElementById("flightBox");
  const btn = document.getElementById("searchBtn");
  const noFlights = btn.dataset.noFlights || "No flights on this route and date.";

  // automaticky zvoliť prvý nájdený let (skryté polia sa doplnia cez change event)
  function autoPickFirst() {
    const first = box.querySelector('input[name="flightPick"]');
    if (first) { first.checked = true; first.dispatchEvent(new Event("change")); }
  }

  const runOutboundSearch = async () => {
    form.sourceOfferId.value = "";
    form.flightNo.value = "";
    const from = form.from.value.trim().toUpperCase();
    const to = form.to.value.trim().toUpperCase();
    const date = form.depart.value;
    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || !date) return;
    box.textContent = "…";
    try {
      const r = await fetch(`/api/flights?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(date)}&pax=${Math.max(1, paxCount())}`);
      const data = await r.json();
      if (!r.ok || !data.flights || !data.flights.length) {
        box.innerHTML = `<p class="muted">${noFlights}</p>`;
        return;
      }
      box.innerHTML = "";
      data.flights.forEach((f) => {
        const label = document.createElement("label");
        label.className = "flight";
        const dur = Math.floor(f.durationMinutes / 60) + "h" + String(f.durationMinutes % 60).padStart(2, "0");
        label.innerHTML =
          `<input type="radio" name="flightPick" value="${f.sourceOfferId}">` +
          `<strong>${f.flightNo}</strong> ${f.from.code} → ${f.to.code} · ` +
          `${String(Math.floor(f.departMinutes / 60)).padStart(2, "0")}:${String(f.departMinutes % 60).padStart(2, "0")} · ${dur} · €${f.priceLight}` +
          (f.stops ? ` · 1 stop${f.via ? " via " + f.via : ""}` : " · direct") +
          (f.airline ? ` · ${f.airline}` : "");
        label.querySelector("input").addEventListener("change", () => {
          form.sourceOfferId.value = f.sourceOfferId || "";
          form.flightNo.value = f.flightNo;
          form.price.value = f.priceLight;
          form.fromCity.value = f.from.city;
          form.toCity.value = f.to.city;
          form.stops.value = f.stops ? "1" : "";
          form.via.value = f.via || "";
          form.aircraft.value = f.aircraft || "";
          form.airline.value = f.airline || "";
          form.departTime.value = f.departMinutes == null ? "" :
            `${String(Math.floor(f.departMinutes / 60)).padStart(2, "0")}:${String(f.departMinutes % 60).padStart(2, "0")}`;
          form.durationMinutes.value = f.durationMinutes ?? "";
          form.fromName.value = f.from.name || f.from.city || "";
          form.toName.value = f.to.name || f.to.city || "";
          if (form.hCity && !form.hCity.value) form.hCity.value = f.to.city;
          if (form.hCheckin && !form.hCheckin.value) form.hCheckin.value = form.depart.value;
          if (form.hCheckout && !form.hCheckout.value && form.hCheckin.value) {
            const d = new Date(form.hCheckin.value + "T00:00:00Z");
            d.setUTCDate(d.getUTCDate() + 3);
            form.hCheckout.value = d.toISOString().slice(0, 10);
          }
        });
        box.appendChild(label);
      });
      autoPickFirst();
    } catch {
      box.innerHTML = `<p class="muted">${noFlights}</p>`;
    }
  };

  const returnFields = ["returnSourceOfferId", "returnFlightNo", "returnPrice", "returnStops", "returnVia",
    "returnAircraft", "returnAirline", "returnDepartTime", "returnDurationMinutes"];
  function clearReturnSelection() {
    returnFields.forEach((name) => { if (form[name]) form[name].value = ""; });
  }

  const runReturnSearch = async () => {
    if (!tripRound.checked) return;
    const from = form.to.value.trim().toUpperCase();
    const to = form.from.value.trim().toUpperCase();
    const date = form.ret.value;
    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || !date) return;
    clearReturnSelection();
    returnBox.textContent = "…";
    try {
      const r = await fetch(`/api/flights?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(date)}&pax=${Math.max(1, paxCount())}`);
      const data = await r.json();
      if (!r.ok || !data.flights || !data.flights.length) {
        returnBox.innerHTML = `<p class="muted">${noFlights}</p>`;
        return;
      }
      returnBox.innerHTML = "";
      data.flights.forEach((f) => {
        const label = document.createElement("label");
        label.className = "flight";
        const dur = Math.floor(f.durationMinutes / 60) + "h" + String(f.durationMinutes % 60).padStart(2, "0");
        label.innerHTML =
          `<input type="radio" name="returnFlightPick" value="${f.sourceOfferId}">` +
          `<strong>${f.flightNo}</strong> ${f.from.code} → ${f.to.code} · ` +
          `${String(Math.floor(f.departMinutes / 60)).padStart(2, "0")}:${String(f.departMinutes % 60).padStart(2, "0")} · ${dur} · €${f.priceLight}` +
          (f.stops ? ` · 1 stop${f.via ? " via " + f.via : ""}` : " · direct") +
          (f.airline ? ` · ${f.airline}` : "");
        label.querySelector("input").addEventListener("change", () => {
          form.returnSourceOfferId.value = f.sourceOfferId || "";
          form.returnFlightNo.value = f.flightNo;
          form.returnPrice.value = f.priceLight;
          form.returnStops.value = f.stops ? "1" : "";
          form.returnVia.value = f.via || "";
          form.returnAircraft.value = f.aircraft || "";
          form.returnAirline.value = f.airline || "";
          form.returnDepartTime.value = f.departMinutes == null ? "" :
            `${String(Math.floor(f.departMinutes / 60)).padStart(2, "0")}:${String(f.departMinutes % 60).padStart(2, "0")}`;
          form.returnDurationMinutes.value = f.durationMinutes ?? "";
        });
        returnBox.appendChild(label);
      });
      const first = returnBox.querySelector('input[name="returnFlightPick"]');
      if (first) { first.checked = true; first.dispatchEvent(new Event("change")); }
    } catch {
      returnBox.innerHTML = `<p class="muted">${noFlights}</p>`;
    }
  };

  const runSearch = async () => {
    await Promise.all([runOutboundSearch(), runReturnSearch()]);
  };

  form.ret.addEventListener("change", () => {
    clearReturnSelection();
    if (tripRound.checked) runReturnSearch();
  });
  btn.addEventListener("click", runSearch);

  // automatické hľadanie, keď sú vyplnené odkiaľ/kam/dátum (nemusí klikať „Search")
  [form.from, form.to, form.depart].forEach((el) => {
    if (!el) return;
    el.addEventListener("change", () => {
      if (form.from.value.trim().length === 3 && form.to.value.trim().length === 3 && form.depart.value)
        runSearch();
    });
  });

  // Ochrana pred odoslaním: zhoda e-mailov + vybraný let
  form.addEventListener("submit", (e) => {
    // kontrola zhody e-mailov priamo v prehliadači
    if (form.email && form.email2 && form.email.value.trim() && form.email.value.trim() !== form.email2.value.trim()) {
      e.preventDefault();
      let err = form.querySelector(".js-err-email2");
      if (!err) {
        err = document.createElement("p");
        err.className = "note js-err-email2";
        err.style.color = "#dc2626";
        form.email2.closest("label").appendChild(err);
      }
      err.textContent = form.dataset.errEmail2 || "E-mail addresses do not match.";
      form.email2.focus();
      form.email2.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    // let nezvolený, ale výsledky sú zobrazené → zvoliť prvý a pokračovať
    if (!form.flightNo.value) {
      const first = box.querySelector('input[name="flightPick"]');
      if (first) { first.checked = true; first.dispatchEvent(new Event("change")); }
      else {
        // žiadne výsledky → spustiť hľadanie a nechať zákazníka vybrať
        e.preventDefault();
        runSearch();
        box.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }
    if (tripRound.checked && !form.returnFlightNo.value) {
      e.preventDefault();
      runReturnSearch();
      returnBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  // zvýraznenie zvoleného plánu
  form.querySelectorAll(".plan input").forEach((r) =>
    r.addEventListener("change", () => {
      form.querySelectorAll(".plan").forEach((c) => c.classList.remove("sel"));
      r.closest(".plan").classList.add("sel");
    })
  );

  // Viac cestujúcich: pridať / odstrániť riadok (max 9, min 1)
  const paxRows = document.getElementById("paxRows");
  const addPaxBtn = document.getElementById("addPaxBtn");
  function paxCount() { return paxRows ? paxRows.querySelectorAll(".paxrow").length : 0; }
  function renumberPax() {
    if (!paxRows) return;
    paxRows.querySelectorAll(".paxrow").forEach((row, i) => {
      row.querySelectorAll("[name]").forEach((el) => {
        el.name = el.name.replace(/^pax\[\d+\]/, `pax[${i}]`);
      });
      const nr = row.querySelector(".paxnr");
      if (nr) nr.textContent = (i + 1) + ".";
    });
    if (addPaxBtn) addPaxBtn.hidden = paxCount() >= 9;
  }
  if (paxRows && addPaxBtn) {
    addPaxBtn.hidden = paxCount() >= 9;
    addPaxBtn.addEventListener("click", () => {
      if (paxCount() >= 9) return;
      const rows = paxRows.querySelectorAll(".paxrow");
      const clone = rows[rows.length - 1].cloneNode(true);
      clone.querySelectorAll("input, select").forEach((el) => { el.value = ""; });
      // každý riadok okrem prvého má tlačidlo na odstránenie
      if (!clone.querySelector("[data-rm-pax]")) {
        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "paxrm";
        rm.setAttribute("data-rm-pax", "");
        rm.setAttribute("aria-label", "✕");
        rm.textContent = "✕";
        clone.appendChild(rm);
      }
      paxRows.appendChild(clone);
      renumberPax();
    });
    paxRows.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-rm-pax]");
      if (!rm) return;
      if (paxCount() <= 1) return;
      rm.closest(".paxrow").remove();
      renumberPax();
    });
    renumberPax();
  }

  // Voliteľný hotel v balíku – vyhľadávanie cez /api/hotels (ako na hotels stránke)
  const hBtn = document.getElementById("packHotelBtn");
  if (hBtn) {
    const hBox = document.getElementById("packHotelBox");
    const hNo = hBtn.dataset.noHotels || "No available hotels in this city for these dates.";
    hBtn.addEventListener("click", async () => {
      const city = form.hCity.value.trim();
      const checkin = form.hCheckin.value;
      const checkout = form.hCheckout.value;
      const guests = form.hGuests.value || "1";
      if (!city || !checkin || !checkout) {
        hBox.innerHTML = `<p class="muted">${hNo}</p>`;
        return;
      }
      hBox.textContent = "…";
      try {
        const qs = `city=${encodeURIComponent(city)}&checkin=${encodeURIComponent(checkin)}` +
          `&checkout=${encodeURIComponent(checkout)}&guests=${encodeURIComponent(guests)}`;
        const r = await fetch(`/api/hotels?${qs}`);
        const data = await r.json();
        if (!r.ok || !data.hotels || !data.hotels.length) {
          hBox.innerHTML = `<p class="muted">${hNo}</p>`;
          return;
        }
        hBox.innerHTML = "";
        data.hotels.forEach((h) => {
          const label = document.createElement("label");
          label.className = "flight" + (h.available ? "" : " off");
          const stars = "★".repeat(h.stars) + "☆".repeat(5 - h.stars);
          label.innerHTML =
            `<input type="radio" name="hotelPick" value="${h.id}" ${h.available ? "" : "disabled"}>` +
            `<strong>${h.name}</strong> <span class="stars">${stars}</span><br>` +
            `<span class="muted">${h.area} · ${h.city}, ${h.country} · ` +
            `${h.nights} ${hBtn.dataset.nights || "nights"} · €${h.pricePerNight} ${hBtn.dataset.perNight || "per night"} · ` +
            `${hBtn.dataset.total || "stay total"} €${h.totalStay}` +
            (h.available ? "" : ` · <strong>${hBtn.dataset.unavailable || "Unavailable"}</strong>`) + `</span>`;
          if (h.available) {
            label.querySelector("input").addEventListener("change", () => {
              form.hotelId.value = h.id;
              hBox.querySelectorAll(".flight").forEach((el) => el.classList.remove("sel"));
              label.classList.add("sel");
            });
          }
          hBox.appendChild(label);
        });
      } catch {
        hBox.innerHTML = `<p class="muted">${hNo}</p>`;
      }
    });
  }
})();
