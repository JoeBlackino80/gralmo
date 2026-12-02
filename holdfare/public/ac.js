// holdfare.com – autocomplete letísk: po zadaní 2+ znakov (kód/mesto/názov)
// návrhy z /api/airports (dáta GRALMO, 7 917 letísk). Výber doplní IATA kód
// a skryté *City pole (ak existuje v rovnakom formulári).
(() => {
  const inputs = document.querySelectorAll("input[data-ac]");
  if (!inputs.length) return;
  const CACHE = new Map();

  inputs.forEach((input) => {
    const wrap = document.createElement("div");
    wrap.className = "ac-wrap";
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    const list = document.createElement("div");
    list.className = "ac-list";
    list.setAttribute("role", "listbox");
    wrap.appendChild(list);

    let items = [];
    let sel = -1;
    let ctrl = null;

    const close = () => {
      list.innerHTML = "";
      list.classList.remove("open");
      items = [];
      sel = -1;
    };

    const pick = (a) => {
      if (!a) return;
      input.value = a.code;
      const form = input.form;
      if (form) {
        const hid = form.querySelector(`input[name="${input.name}City"]`);
        if (hid) hid.value = a.city || "";
      }
      close();
    };

    const render = (arr) => {
      items = arr;
      sel = -1;
      list.innerHTML = arr.map((a, i) => {
        const where = a.country ? `${a.name} · ${a.country}` : a.name;
        return (
          `<button type="button" class="ac-item" role="option" data-i="${i}">` +
          `<span class="ac-code">${a.code}</span>` +
          `<span class="ac-city">${a.city}</span>` +
          `<span class="ac-name">${where}</span>` +
          `</button>`
        );
      }).join("");
      list.classList.toggle("open", arr.length > 0);
      list.querySelectorAll(".ac-item").forEach((b) =>
        b.addEventListener("mousedown", (e) => {
          e.preventDefault();
          pick(items[Number(b.dataset.i)]);
        })
      );
    };

    const search = async (q) => {
      const key = q.toLowerCase();
      if (CACHE.has(key)) { render(CACHE.get(key)); return; }
      try {
        if (ctrl) ctrl.abort();
        ctrl = new AbortController();
        const r = await fetch("/api/airports?q=" + encodeURIComponent(q), { signal: ctrl.signal });
        const data = await r.json();
        const arr = Array.isArray(data.airports) ? data.airports : [];
        CACHE.set(key, arr);
        render(arr);
      } catch (e) {
        if (e.name !== "AbortError") close();
      }
    };

    let t = null;
    input.addEventListener("input", () => {
      input.value = input.value.replace(/[^A-Za-zÀ-ž' .-]/g, "").slice(0, 40);
      clearTimeout(t);
      const q = input.value.trim();
      if (q.length < 2) { close(); return; }
      t = setTimeout(() => search(q), 180);
    });

    input.addEventListener("keydown", (e) => {
      if (!items.length) return;
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % items.length; }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + items.length) % items.length; }
      else if (e.key === "Enter" && sel >= 0) { e.preventDefault(); pick(items[sel]); return; }
      else if (e.key === "Escape") { close(); return; }
      else return;
      list.querySelectorAll(".ac-item").forEach((b, i) => b.classList.toggle("sel", i === sel));
    });

    input.addEventListener("blur", () => {
      // kód zadaný ručne → normalizovať na veľké písmená
      const v = input.value.trim();
      if (/^[A-Za-z]{3}$/.test(v)) input.value = v.toUpperCase();
      setTimeout(close, 150);
    });

    input.addEventListener("focus", () => {
      const q = input.value.trim();
      if (q.length >= 2) search(q);
    });
  });
})();
