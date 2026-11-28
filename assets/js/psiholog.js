/* Psiholog — core: state, patient list, alerte, init. Other psiholog-*.js extend window.PS. */
(function () {
  const D = DEMO, esc = Demo.esc, ME = D.users.psihologId;
  const PS = window.PS = { ME, pid: null, tab: "fise", pipView: {} };
  PS.$ = (s, r = document) => r.querySelector(s);
  PS.mine = () => D.pacienti.filter(p => p.psihologIds.includes(ME));
  PS.latest = (list, pid) => list.filter(x => x.pacientId === pid).sort((a, b) => (b.dataEvaluare || b.data).localeCompare(a.dataEvaluare || a.data))[0];
  PS.me = () => Demo.psiholog(ME);
  PS.isBirthday = p => p.dataNasterii.slice(5) === D.today.slice(5);
  PS.transfersOf = pid => D.transferuri.filter(t => t.pacientIds.includes(pid) && (t.status === "active" || t.status === "planned"));
  PS.avatar = (p, cls = "") => `<span class="avatar ${cls}">${esc(Demo.initials(Demo.fullName(p)))}</span>`;
  PS.docBadge = (kind, pid) => {
    const d = kind === "fisa" ? PS.latest(D.fise, pid) : PS.latest(D.scrisori, pid);
    if (!d) return Demo.badge("danger", "Lipsă");
    const v = kind === "fisa" ? Demo.validity(d.dataEvaluare, 6) : Demo.validity(d.data, d.valabilitateLuni);
    return Demo.badge(v.tone, v.label);
  };

  function renderList() {
    const q = PS.$("#ps-q").value, st = PS.$("#ps-status").value;
    let rows = Demo.filter(PS.mine(), q, [p => Demo.pacientName(p), p => Demo.fullName(p)]);
    if (st) rows = rows.filter(p => p.status === st);
    PS.$("#ps-list-sub").textContent = `${PS.mine().length} pacienți asignați · ${PS.mine().filter(p => p.status === "activ").length} activi`;
    Demo.table(PS.$("#ps-table"), {
      rows, empty: "Niciun pacient găsit", onRow: p => PS.openDosar(p.id),
      columns: [
        { label: "Pacient", render: p => `<div class="pcell">${PS.avatar(p)}<div><div class="nm">${esc(Demo.pacientName(p))} ${PS.isBirthday(p) ? `<span style="color:#d98a00">${Demo.icon("gift", 15)}</span>` : ""}</div><div class="sm">${Demo.age(p.dataNasterii)} ani · ${esc(Demo.cabinet(p.cabinetId).nume)}</div></div></div>` },
        { label: "Fișă de evaluare", render: p => PS.docBadge("fisa", p.id) },
        { label: "Scrisoare medicală", render: p => PS.docBadge("scr", p.id) },
        { label: "Transfer", render: p => { const t = PS.transfersOf(p.id); return t.length ? t.map(x => Demo.badge("info", `${x.status === "active" ? "Transfer activ" : "Transfer planificat"} → ${Demo.psiholog(x.toId === ME ? x.fromId : x.toId).prenume}`)).join(" ") : '<span class="muted">—</span>'; } },
        { label: "Status", render: p => Demo.badge(p.status === "activ" ? "ok" : "muted", p.status === "activ" ? "Activ" : "Inactiv") }
      ]
    });
  }
  PS.renderList = renderList;

  PS.openDosar = pid => { PS.pid = pid; PS.pipView = {}; PS.tab = "fise"; PS.$("#ps-list").classList.add("hide"); PS.$("#ps-dosar").classList.remove("hide"); PS.renderDosar(); window.scrollTo(0, 0); };
  PS.closeDosar = () => { PS.pid = null; PS.$("#ps-dosar").classList.add("hide"); PS.$("#ps-list").classList.remove("hide"); renderList(); };

  function alertItem(a) {
    return `<div class="list-item">${PS.avatar(a.pacient, "sm")}<div class="grow"><strong>${esc(Demo.pacientName(a.pacient))}</strong><div class="muted" style="font-size:12.5px">${esc(a.doc)}</div></div>${Demo.badge(a.tone, a.label)}<button class="btn btn-outline btn-sm" data-open="${a.pacient.id}">Deschide dosarul</button></div>`;
  }
  function renderAlerte() {
    const A = Demo.alertsFor({ psihologId: ME });
    PS.$("#ps-alert-count").textContent = A.expired.length + A.expiring.length + A.missing.length;
    const card = (t, list, empty) => `<div class="card"><div class="card-head"><h3>${t}</h3>${Demo.badge(list.length ? "danger" : "ok", list.length)}</div><div class="card-body">${list.length ? `<div class="list">${list.map(alertItem).join("")}</div>` : `<div class="muted">${empty}</div>`}</div></div>`;
    const bd = A.birthdays.map(b => `<div class="bday"><span>${Demo.icon("gift", 30)}</span><div><strong>Azi este ziua lui ${esc(Demo.fullName(b.pacient))}!</strong><div>${esc(b.label)} · nu uita să urezi „La mulți ani”.</div></div><button class="btn btn-outline btn-sm right" data-open="${b.pacient.id}">Deschide dosarul</button></div>`).join("");
    const el = PS.$("#ps-alerte");
    el.innerHTML = bd + `<div class="cols-2">${card("Expirate", A.expired, "Nicio expirare.")}${card("Expiră curând", A.expiring, "Nimic de reînnoit curând.")}</div>` + card("Lipsă", A.missing, "Toate documentele sunt încărcate.");
    el.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { Demo.show("pacienti"); PS.openDosar(b.dataset.open); });
  }
  PS.renderAlerte = renderAlerte;

  PS.init = function () {
    Demo.initShell({ role: "psiholog", defaultSection: "pacienti" });
    PS.$("#ps-q").addEventListener("input", renderList);
    PS.$("#ps-status").addEventListener("change", renderList);
    document.querySelector('.sb-link[data-section="pacienti"]').addEventListener("click", () => { if (PS.pid) PS.closeDosar(); });
    document.addEventListener("demo:section", e => {
      const n = e.detail.name;
      if (n === "setari") return Demo.show("transfer");
      if (n === "pacienti" && !PS.pid) renderList();
      if (n === "alerte") renderAlerte();
      if (n === "transfer") PS.renderTransfer();
      if (n === "afisare") PS.renderScale();
      if (n === "profil") PS.renderProfil();
    });
    renderAlerte(); renderList();
    if (PS.applyScale) PS.applyScale();
  };
})();
