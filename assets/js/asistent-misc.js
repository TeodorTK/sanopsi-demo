/* Asistent contabil — Psihologi, Baza de date, Alerte */
(function () {
  const D = window.DEMO, E = Demo.esc, AS = window.AS, $ = AS.q;

  // ---------- Psihologi ----------
  const assigned = ps => AS.pacs().filter(p => p.psihologIds.includes(ps.id));
  function renderPs() {
    Demo.table($("#ps-table"), { rows: AS.psihs(), columns: [
      { label: "Nume", render: p => `<div class="cell-name"><span class="avatar sm">${Demo.initials(Demo.fullName(p))}</span>${E(Demo.fullName(p))}</div>` },
      { label: "Email", render: p => E(p.email) }, { label: "Telefon", render: p => E(p.telefon) },
      { label: "Pacienți atribuiți", render: p => `<button class="btn btn-outline btn-sm" data-pl="${p.id}">${assigned(p).length} pacienți</button>` },
      { label: "", cls: "r", render: p => `<button class="btn-icon" data-pe="${p.id}" title="Editează">${Demo.icon("edit")}</button>` }] });
    $("#ps-table").querySelectorAll("[data-pl]").forEach(b => b.onclick = () => { const p = Demo.psiholog(b.dataset.pl);
      Demo.modal({ title: "Pacienți · " + Demo.fullName(p), body: assigned(p).map(x => `<div class="list-item"><span class="avatar sm">${Demo.initials(Demo.fullName(x))}</span><div class="grow">${E(Demo.pacientName(x))}<br><small class="muted">${Demo.age(x.dataNasterii)} ani</small></div>${AS.stBadge(x.status)}</div>`).join("") || '<div class="empty">Niciun pacient atribuit</div>', foot: '<button class="btn btn-outline" data-close>Închide</button>' }); });
    $("#ps-table").querySelectorAll("[data-pe]").forEach(b => b.onclick = () => editPs(Demo.psiholog(b.dataset.pe)));
  }
  function editPs(p) {
    const f = (k, l) => `<div class="field"><label>${l}</label><input class="input" data-f="${k}" value="${E(p[k])}"></div>`;
    const m = Demo.modal({ title: "Editează psiholog", body: f("nume", "Nume") + f("prenume", "Prenume") + f("email", "Email") + f("telefon", "Telefon") + f("specializare", "Specializare"), foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-ok>Salvează</button>' });
    m.el.querySelector("[data-ok]").onclick = () => { m.el.querySelectorAll("[data-f]").forEach(i => p[i.dataset.f] = i.value.trim()); m.close(); renderPs(); Demo.toast("Demo: acțiune simulată"); };
  }

  // ---------- Baza de date ----------
  const CAT = {
    fise: { t: "Fișă de evaluare", d: x => x.dataEvaluare, v: x => Demo.validity(x.dataEvaluare, 6) },
    scrisori: { t: "Scrisoare medicală", d: x => x.data, v: x => Demo.validity(x.data, x.valabilitateLuni) },
    teste: { t: x => "Test " + x.tip, d: x => x.data }, prestari: { t: x => "Prestare · " + x.descriere, d: x => x.data },
    pip: { t: x => (x.nivel || "PIP") + " · " + x.nr, d: x => x.data }
  };
  const ICO = { fise: "clipboard", scrisori: "file-text", teste: "layers", prestari: "calendar", pip: "chart" };
  const dbRows = k => { const ids = new Set(AS.pacs().map(p => p.id)), c = CAT[k]; return D[k].filter(x => ids.has(x.pacientId)).map(x => ({ x, pac: Demo.pacient(x.pacientId), tip: typeof c.t === "function" ? c.t(x) : c.t, data: c.d(x), ps: x.psihologId ? Demo.psiholog(x.psihologId) : Demo.psiholog((Demo.pacient(x.pacientId).psihologIds || [])[0]), v: c.v && c.v(x) })).sort((a, b) => b.data.localeCompare(a.data)); };
  function dbHome() { $("#db-cards").innerHTML = D.categoriiDb.map(c => `<div class="card cat-card" data-k="${c.key}"><div class="ico">${Demo.icon(ICO[c.key], 22)}</div><div><div class="n">${dbRows(c.key).length}</div><div class="muted">${E(c.label)}</div></div></div>`).join("");
    $("#db-cards").querySelectorAll("[data-k]").forEach(c => c.onclick = () => dbView(c.dataset.k)); }
  function dbView(k) {
    const cat = D.categoriiDb.find(c => c.key === k), rows = dbRows(k), v = $("#db-view");
    $("#db-home").classList.add("hide"); v.classList.remove("hide");
    v.innerHTML = `<button class="btn btn-ghost back" id="db-back">${Demo.icon("chevron-left")}Baza de date</button><div class="sec-head"><div><h1>${E(cat.label)}</h1><div class="sub">${rows.length} documente</div></div></div><div class="toolbar"><label class="search"><span>${Demo.icon("search")}</span><input id="db-q" placeholder="Caută după pacient, tip, psiholog..."></label></div><div id="db-t"></div>`;
    $("#db-back").onclick = () => { v.classList.add("hide"); $("#db-home").classList.remove("hide"); dbHome(); };
    const draw = () => { const r = Demo.filter(rows, $("#db-q").value, [r => Demo.pacientName(r.pac), "tip", r => r.ps ? Demo.fullName(r.ps) : ""]);
      Demo.table($("#db-t"), { rows: r, empty: "Niciun document", columns: [
        { label: "Pacient", render: r => `<strong>${E(Demo.pacientName(r.pac))}</strong>` }, { label: "Tip", key: "tip" }, { label: "Data", render: r => Demo.fmtDate(r.data) },
        { label: "Psiholog", render: r => E(Demo.fullName(r.ps)) }, { label: "Validitate", render: r => r.v ? Demo.badge(r.v.tone, r.v.label) : '<span class="muted">—</span>' },
        { label: "", cls: "r", render: r => `<button class="btn-icon" data-v="${r.x.id}" title="Previzualizare">${Demo.icon("eye")}</button>` }] });
      $("#db-t").querySelectorAll("[data-v]").forEach(b => b.onclick = () => { const o = r.find(z => z.x.id === b.dataset.v); AS.preview(`${o.tip} · ${Demo.pacientName(o.pac)}`, o.x.pagini || 2); }); };
    $("#db-q").oninput = draw; draw();
  }

  // ---------- Alerte ----------
  function renderAl() {
    const a = Demo.alertsFor({ cabinetId: AS.cab }), all = [...a.expired, ...a.expiring, ...a.missing];
    const row = i => `<div class="al-row"><span class="avatar sm">${Demo.initials(Demo.fullName(i.pacient))}</span><div class="grow"><strong>${E(Demo.pacientName(i.pacient))}</strong><br><small class="muted">${E(i.doc)}</small></div>${Demo.badge(i.tone, i.label)}<button class="btn btn-outline btn-sm" data-o="${i.pacient.id}">Deschide dosarul</button></div>`;
    const list = l => `<div class="card">${l.length ? l.map(row).join("") : '<div class="empty"><p>Nicio alertă</p></div>'}</div>`;
    $("#al-body").innerHTML = `${a.birthdays.map(b => `<div class="bday">${Demo.icon("gift", 26)}<div><strong>Astăzi: ${E(Demo.pacientName(b.pacient))}</strong><br>${E(b.label)} · transmite urări!</div></div>`).join("")}
      <div id="al-tabs"><div class="tabs"><button class="tab is-active" data-tab="all">Toate<span class="count">${all.length}</span></button><button class="tab" data-tab="exp">Expirate<span class="count">${a.expired.length}</span></button><button class="tab" data-tab="soon">Expiră curând<span class="count">${a.expiring.length}</span></button><button class="tab" data-tab="mis">Lipsă<span class="count">${a.missing.length}</span></button></div>
      <div data-panel="all">${list(all)}</div><div data-panel="exp">${list(a.expired)}</div><div data-panel="soon">${list(a.expiring)}</div><div data-panel="mis">${list(a.missing)}</div></div>`;
    Demo.tabs($("#al-tabs"));
    $("#al-body").querySelectorAll("[data-o]").forEach(b => b.onclick = () => { Demo.show("pacienti"); AS.openDosar(b.dataset.o); });
  }
  AS.mods.push(() => { renderPs(); dbHome(); renderAl(); });
  document.addEventListener("demo:section", e => { if (e.detail.name === "alerte") renderAl(); if (e.detail.name === "psihologi") renderPs(); if (e.detail.name === "baza" && $("#db-view").classList.contains("hide")) dbHome(); });
})();
