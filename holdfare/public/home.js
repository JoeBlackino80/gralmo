// holdfare.com – prepínanie tabov vyhľadávania na homepage (letenky/hotely/pack)
// + spiatočný let: dátum návratu sa povolí až pri výbere „round".
// + Pack tab: vysvetlenie a tlačidlo, ktoré prepne na letenky.
// Externý súbor kvôli CSP (script-src 'self' – inline skripty sú zakázané).
(() => {
  const card = document.getElementById("searchCard");
  if (!card) return;
  const tabs = card.querySelectorAll(".stab");
  const panes = card.querySelectorAll(".spane");
  tabs.forEach((t) => t.addEventListener("click", () => {
    tabs.forEach((x) => x.classList.toggle("active", x === t));
    panes.forEach((p) => p.classList.toggle("active", p.dataset.pane === t.dataset.tab));
  }));

  // spiatočný let → návratový dátum aktivný; jednosmerný → vypnutý a prázdný
  const fPane = card.querySelector('.spane[data-pane="f"]');
  if (fPane) {
    const retFld = fPane.querySelector("#retFld");
    const retInput = retFld && retFld.querySelector("input");
    const radios = fPane.querySelectorAll('input[name="trip"]');
    const syncTrip = () => {
      const round = fPane.querySelector('input[name="trip"]:checked')?.value === "round";
      if (retFld) retFld.classList.toggle("off", !round);
      if (retInput) {
        retInput.disabled = !round;
        retInput.required = !!round;
        if (!round) retInput.value = "";
      }
    };
    radios.forEach((r) => r.addEventListener("change", syncTrip));
    syncTrip();
    // návrat nemôže byť skôr než odlet
    const dep = fPane.querySelector('input[name="depart"]');
    if (dep && retInput) {
      dep.addEventListener("change", () => {
        if (dep.value) retInput.min = dep.value;
      });
    }
  }

  // Pack = najprv letenkový hold, potom hotel za polovicu s PNR
  const packBtn = document.getElementById("packStartBtn");
  if (packBtn) packBtn.addEventListener("click", () => {
    tabs.forEach((x) => x.classList.toggle("active", x.dataset.tab === "f"));
    panes.forEach((p) => p.classList.toggle("active", p.dataset.pane === "f"));
  });
})();
