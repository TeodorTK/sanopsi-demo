/* Manager clinică — init, Prezentare, Alerte, Setări */
(function () {
  const D = DEMO, E = Demo.esc, M = window.MGR = window.MGR || {};
  M.cab = M.cab || "c1"; M.renders = M.renders || [];
  const SCALES = [["mica", "Mică"], ["normala", "Normală"], ["mare", "Mare"]];
  const alerts = () => Demo.alertsFor({ cabinetId: M.cab });
  const alertRow = a => `<div class="list-item"><span class="avatar sm">${E(Demo.initials(Demo.fullName(a.pacient)))}</span><div class="grow"><div style="font-weight:600">${E(Demo.pacientName(a.pacient))}</div><div class="muted" style="font-size:12.5px">${E(a.doc)}</div></div>${Demo.badge(a.tone, a.label)}<button class="btn btn-outline btn-sm" data-open="${a.pacient.id}">Deschide dosarul</button></div>`;
  const bindOpen = root => root.querySelectorAll("[data-open]").forEach(b => b.onclick = () => M.openPacient(b.dataset.open));
  const bdayText = l => l.map(b => `${E(Demo.pacientName(b.pacient))} (${b.label.replace("Împlinește ", "").replace(" ani", "")} ani)`).join(", ");

  M.renderAll = () => {
    fillSwitcher();
    document.querySelectorAll(".cab-name").forEach(e => { e.textContent = "Cabinet activ: " + M.cabName(); });
    M.renders.forEach(f => f());
  };
  function fillSwitcher() {
    const s = M.$("cab-select");
    s.innerHTML = D.cabinete.map(c => `<option value="${c.id}"${c.id === M.cab ? " selected" : ""}>${E(c.nume)}${c.status === "activ" ? "" : " (inactiv)"}</option>`).join("");
  }

  function prezentare() {
    M.reg(() => {
      const a = alerts(), all = Demo.alertsFor(), cab = M.cabName();
      const pac = D.pacienti.filter(p => p.cabinetId === M.cab && p.status === "activ").length, psi = D.psihologi.filter(p => p.cabinetId === M.cab && p.status === "activ").length;
      M.$("pz-sub").textContent = `Situația cabinetului ${cab} · ${Demo.fmtDate(D.today)}`;
      const kpi = (cls, ic, l, v, h) => `<div class="kpi ${cls}"><span class="ico">${Demo.icon(ic, 20)}</span><div class="label">${l}</div><div class="value">${v}</div><div class="hint">${h}</div></div>`;
      const att = [...a.expired, ...a.expiring, ...a.missing].slice(0, 6);
      M.$("v-prezentare").innerHTML = `${all.birthdays.length ? `<div class="banner"><span class="ico">${Demo.icon("gift", 22)}</span><div><b>Azi sunt zile de naștere!</b><br>${bdayText(all.birthdays)}</div></div>` : ""}
      <div class="kpi-grid">${kpi("", "users", "Pacienți activi", pac, "în " + E(cab))}${kpi("", "brain", "Psihologi", psi, "activi în cabinet")}${kpi("danger", "alert", "Documente expirate", a.expired.length, "necesită reînnoire")}${kpi("warn", "clock", "Expiră curând", a.expiring.length, "în perioada următoare")}</div>
      <div class="grid-2"><div class="card"><div class="card-head"><h3>Necesită atenție</h3><button class="btn btn-ghost btn-sm" data-goto="alerte">Vezi toate</button></div><div class="card-body" style="padding-top:6px">${att.length ? `<div class="list">${att.map(alertRow).join("")}</div>` : '<div class="empty">Totul este la zi.</div>'}</div></div>
      <div style="display:flex;flex-direction:column;gap:18px"><div class="card"><div class="card-head"><h3>Cabinetele clinicii</h3></div><div class="card-body" style="padding-top:6px"><div class="list">${D.cabinete.map(c => `<div class="list-item"><span class="avatar sm">${Demo.icon("building", 15)}</span><div class="grow"><div style="font-weight:600">${E(c.nume)}</div><div class="muted" style="font-size:12.5px">${E(c.adresa)}</div></div>${M.status(c.status)}</div>`).join("")}</div></div></div>
      <div class="card"><div class="card-head"><h3>Echipa azi</h3></div><div class="card-body" style="padding-top:6px"><div class="list">${D.psihologi.filter(p => p.cabinetId === M.cab && p.status === "activ").map(p => `<div class="list-item"><span class="avatar sm">${E(Demo.initials(Demo.fullName(p)))}</span><div class="grow"><div style="font-weight:600">${E(Demo.fullName(p))}</div><div class="muted" style="font-size:12.5px">${E(p.specializare)}</div></div>${p.programAzi ? Demo.badge("ok", p.programAzi) : Demo.badge("muted", "Liber")}</div>`).join("") || '<div class="muted">Niciun psiholog activ.</div>'}</div></div></div></div></div>`;
      bindOpen(M.$("v-prezentare"));
    });
  }

  function alerte() {
    M.reg(() => {
      const a = alerts(), root = M.$("v-alerte"), all = Demo.alertsFor();
      const panel = (n, l) => `<div data-panel="${n}" class="${n === "toate" ? "" : "hide"}"><div class="card"><div class="card-body" style="padding-top:6px">${l.length ? `<div class="list">${l.map(alertRow).join("")}</div>` : '<div class="empty">Nicio alertă în această categorie.</div>'}</div></div></div>`;
      const tab = (n, l, c) => `<button class="tab${n === "toate" ? " is-active" : ""}" data-tab="${n}">${l}<span class="count">${c}</span></button>`;
      const every = [...a.expired, ...a.expiring, ...a.missing];
      root.innerHTML = `${all.birthdays.length ? `<div class="banner"><span class="ico">${Demo.icon("gift", 22)}</span><div><b>Zile de naștere azi</b><br>${bdayText(all.birthdays)}</div></div>` : ""}
        <div id="al-tabs"><div class="tabs">${tab("toate", "Toate", every.length)}${tab("exp", "Expirate", a.expired.length)}${tab("soon", "Expiră curând", a.expiring.length)}${tab("lipsa", "Lipsă", a.missing.length)}</div>
        ${panel("toate", every)}${panel("exp", a.expired)}${panel("soon", a.expiring)}${panel("lipsa", a.missing)}</div>`;
      Demo.tabs(M.$("al-tabs")); bindOpen(root);
    });
  }

  function setari() {
    let sel = Demo.scale.get();
    const root = M.$("v-setari");
    const draw = () => {
      root.innerHTML = `<div class="card"><div class="card-head"><h3>Afișare</h3></div><div class="card-body"><p class="muted" style="margin-top:0">Dimensiunea interfeței</p><div class="grid-3">${SCALES.map((s, i) => `<button class="scale-card${s[0] === sel ? " is-active" : ""}" data-k="${s[0]}"><span style="font-size:${12 + i * 3}px;font-weight:700">Aa</span><b>${s[1]}</b></button>`).join("")}</div></div></div>`;
      root.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { sel = b.dataset.k; Demo.scale.set(sel); draw(); Demo.toast("Demo: acțiune simulată"); });
    };
    draw();
  }

  function birthdayModal() {
    const b = Demo.alertsFor().birthdays; if (!b.length) return;
    Demo.modal({ title: "Zile de naștere azi", body: `<div style="text-align:center"><div class="avatar lg" style="background:var(--warn-bg);color:#c77700;margin:0 auto 12px">${Demo.icon("gift", 30)}</div><p style="margin:0 0 10px">Azi sărbătoresc:</p>${b.map(x => `<div style="font-weight:700;color:var(--petrol)">${E(Demo.pacientName(x.pacient))} · ${x.label.replace("Împlinește ", "")}</div>`).join("")}<p class="muted" style="margin-bottom:0">Nu uita să le transmiți urări!</p></div>`, foot: '<button class="btn btn-primary" data-close>Mulțumesc</button>' });
  }

  M.initLists(); M.initDocs(); prezentare(); alerte(); setari();
  M.$("cab-select").onchange = e => { M.cab = e.target.value; M.renderAll(); };
  Demo.initShell({ role: "manager", defaultSection: "prezentare" });
  M.renderAll();
  setTimeout(birthdayModal, 600);
})();
