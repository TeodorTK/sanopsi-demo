/* Manager — shared helpers + Pacienți / Psihologi / Asistenți */
(function () {
  const D = DEMO, E = Demo.esc, M = window.MGR = window.MGR || {};
  M.cab = M.cab || "c1"; M.renders = M.renders || [];
  M.reg = f => M.renders.push(f);
  M.$ = id => document.getElementById(id);
  M.opts = (list, sel, lab) => list.map(x => `<option value="${E(x.id)}"${x.id === sel ? " selected" : ""}>${E(lab(x))}</option>`).join("");
  M.status = s => Demo.badge(s === "activ" ? "ok" : "muted", s === "activ" ? "Activ" : "Inactiv");
  M.cabName = () => (Demo.cabinet(M.cab) || {}).nume || "";
  const latest = (list, id, k) => list.filter(x => x.pacientId === id).sort((a, b) => b[k].localeCompare(a[k]))[0];
  M.fisaV = id => { const f = latest(D.fise, id, "dataEvaluare"); return f ? Demo.validity(f.dataEvaluare, 6) : Demo.validityMissing(); };
  M.scrV = id => { const s = latest(D.scrisori, id, "data"); return s ? Demo.validity(s.data, s.valabilitateLuni) : Demo.validityMissing(); };
  const vb = v => Demo.badge(v.tone, v.label);
  const firstPs = id => (Demo.pacient(id) || { psihologIds: [] }).psihologIds[0];
  M.docRows = key => ({
    fise: () => D.fise.map(x => ({ key, id: x.id, pacientId: x.pacientId, tip: "Fișă de evaluare " + x.nr, data: x.dataEvaluare, psihologId: x.psihologId, v: Demo.validity(x.dataEvaluare, 6) })),
    scrisori: () => D.scrisori.map(x => ({ key, id: x.id, pacientId: x.pacientId, tip: "Scrisoare medicală · " + x.diagnostic, data: x.data, psihologId: firstPs(x.pacientId), v: Demo.validity(x.data, x.valabilitateLuni) })),
    teste: () => D.teste.map(x => ({ key, id: x.id, pacientId: x.pacientId, tip: `Test ${x.tip} (${x.numar})`, data: x.data, psihologId: firstPs(x.pacientId) })),
    prestari: () => D.prestari.map(x => ({ key, id: x.id, pacientId: x.pacientId, tip: `${x.descriere} · ${x.sedinte} ședințe`, data: x.data, psihologId: firstPs(x.pacientId) })),
    pip: () => D.pip.map(x => ({ key, id: x.id, pacientId: x.pacientId, tip: `${x.nr} · ${x.tipInterventie}`, data: x.data, psihologId: x.psihologId }))
  }[key]());

  // ---------- Drawer pacient ----------
  M.openPacient = id => {
    const p = Demo.pacient(id); if (!p) return;
    const c = Demo.counts(id), cab = Demo.cabinet(p.cabinetId);
    const docs = D.categoriiDb.flatMap(k => M.docRows(k.key).filter(r => r.pacientId === id).map(r => ({ ...r, cat: k.label }))).sort((a, b) => b.data.localeCompare(a.data));
    Demo.drawer({
      title: Demo.pacientName(p),
      body: `<div class="flex gap-16 mb-16"><span class="avatar lg">${E(Demo.initials(Demo.fullName(p)))}</span><div>${M.status(p.status)}<div class="muted mt-16" style="margin-top:6px">${Demo.age(p.dataNasterii)} ani</div></div></div>
      <dl class="dl"><dt>CNP</dt><dd>${E(p.cnpMasked || "•••")}</dd><dt>Data nașterii</dt><dd>${Demo.fmtDate(p.dataNasterii)}</dd><dt>Cabinet</dt><dd>${E(cab ? cab.nume : "—")}</dd>
      <dt>Psiholog(i)</dt><dd>${p.psihologIds.map(i => E(Demo.fullName(Demo.psiholog(i)))).join(", ")}</dd><dt>Telefon părinte</dt><dd>${E(p.telefonParinte || "—")}</dd>
      <dt>Ultima fișă</dt><dd>${vb(M.fisaV(id))}</dd><dt>Ultima scrisoare</dt><dd>${vb(M.scrV(id))}</dd></dl>
      <div class="h4">Documente în dosar</div>
      <div class="flex gap-8" style="flex-wrap:wrap">${[["Fișe", c.fise], ["Scrisori", c.scrisori], ["Teste", c.teste], ["Prestări", c.prestari], ["PIP", c.pip]].map(([l, n]) => Demo.badge("info", `${l}: ${n}`)).join("")}</div>
      <div class="list mt-16">${docs.length ? docs.map(d => `<div class="list-item"><span data-ic>${Demo.icon("file-text")}</span><div class="grow"><div style="font-weight:600">${E(d.tip)}</div><div class="muted" style="font-size:12.5px">${E(d.cat)} · ${Demo.fmtDate(d.data)}</div></div>${d.v ? vb(d.v) : ""}</div>`).join("") : '<div class="muted">Niciun document.</div>'}</div>`
    });
  };

  // ---------- Pacienți ----------
  function psihChecks(cabId, sel) {
    const l = D.psihologi.filter(p => p.cabinetId === cabId && p.status === "activ");
    return l.length ? l.map(p => `<label><input type="checkbox" name="ps" value="${p.id}"${sel.includes(p.id) ? " checked" : ""}> ${E(Demo.fullName(p))}</label>`).join("") : '<span class="muted">Niciun psiholog activ în acest cabinet.</span>';
  }
  function newPacient() {
    const m = Demo.modal({ title: "Pacient nou", wide: true, body: `<div class="two-col"><div>
      <div class="field"><label>Nume</label><input class="input" name="nume"></div><div class="field"><label>Prenume</label><input class="input" name="prenume"></div>
      <div class="field"><label>Data nașterii</label><input class="input" type="date" name="dob" value="2018-01-01"></div>
      <div class="field"><label>Telefon părinte</label><input class="input" name="tel" placeholder="07xx xxx xxx"></div>
      <div class="field"><label>Cabinet</label><select class="select" name="cab">${M.opts(D.cabinete.filter(c => c.status === "activ"), M.cab, c => c.nume)}</select></div></div>
      <div><div class="field"><label>Psihologi asignați</label><div class="check-list" id="ps-list">${psihChecks(M.cab, [])}</div></div></div></div>`,
      foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-ok>Salvează pacientul</button>' });
    const q = n => m.el.querySelector(`[name=${n}]`);
    q("cab").onchange = () => { m.el.querySelector("#ps-list").innerHTML = psihChecks(q("cab").value, []); };
    m.el.querySelector("[data-ok]").onclick = () => {
      if (!q("nume").value.trim() || !q("prenume").value.trim()) return Demo.toast("Completează numele și prenumele", "warn");
      const ids = [...m.el.querySelectorAll("[name=ps]:checked")].map(i => i.value);
      D.pacienti.push({ id: "pa" + (D.pacienti.length + 100), nume: q("nume").value.trim(), prenume: q("prenume").value.trim(), dataNasterii: q("dob").value || "2018-01-01", cabinetId: q("cab").value, psihologIds: ids, status: "activ", telefonParinte: q("tel").value || null, cnpMasked: "•••••••••••••" });
      m.close(); Demo.toast("Pacient adăugat (demo)"); M.renderAll();
    };
  }
  function pacienti() {
    const root = M.$("v-pacienti");
    root.innerHTML = `<div class="toolbar"><label class="search"><span data-icon="search"></span><input id="pc-q" placeholder="Caută pacient…"></label>
      <select class="select" id="pc-ps"></select><select class="select" id="pc-st"><option value="">Toate statusurile</option><option value="activ">Activ</option><option value="inactiv">Inactiv</option></select></div><div id="pc-t"></div>`;
    root.querySelector("[data-icon]").innerHTML = Demo.icon("search");
    const render = () => {
      const sel = M.$("pc-ps"), cur = sel.value;
      sel.innerHTML = '<option value="">Toți psihologii</option>' + M.opts(D.psihologi.filter(p => p.cabinetId === M.cab), cur, p => Demo.fullName(p));
      let rows = D.pacienti.filter(p => p.cabinetId === M.cab);
      if (sel.value) rows = rows.filter(p => p.psihologIds.includes(sel.value));
      if (M.$("pc-st").value) rows = rows.filter(p => p.status === M.$("pc-st").value);
      rows = Demo.filter(rows, M.$("pc-q").value, [Demo.pacientName]);
      Demo.table(M.$("pc-t"), { rows, empty: "Niciun pacient găsit", onRow: r => M.openPacient(r.id), columns: [
        { label: "Nume", render: r => `<span class="who"><span class="avatar sm">${E(Demo.initials(Demo.fullName(r)))}</span>${E(Demo.pacientName(r))}</span>` },
        { label: "Vârstă", render: r => Demo.age(r.dataNasterii) + " ani" },
        { label: "Psiholog(i)", render: r => r.psihologIds.map(i => `<span class="chip static">${E(Demo.fullName(Demo.psiholog(i)))}</span>`).join("") },
        { label: "Fișă", render: r => vb(M.fisaV(r.id)) }, { label: "Scrisoare", render: r => vb(M.scrV(r.id)) }, { label: "Status", render: r => M.status(r.status) }] });
    };
    ["input", "change"].forEach(ev => ["pc-q", "pc-ps", "pc-st"].forEach(i => M.$(i).addEventListener(ev, render)));
    M.$("pac-add").onclick = newPacient; M.reg(render);
  }

  // ---------- Psihologi / Asistenți ----------
  function people(cfg) {
    const root = M.$(cfg.root);
    root.innerHTML = `<div class="toolbar"><label class="search"><span></span><input placeholder="Caută…"></label></div><div></div>`;
    root.querySelector(".search span").innerHTML = Demo.icon("search");
    const inp = root.querySelector("input"), box = root.lastElementChild;
    const edit = r => {
      const m = Demo.modal({ title: "Editează " + cfg.one, body: `<div class="field"><label>Nume</label><input class="input" name="nume" value="${E(r.nume)}"></div><div class="field"><label>Prenume</label><input class="input" name="prenume" value="${E(r.prenume)}"></div>
        <div class="field"><label>Telefon</label><input class="input" name="telefon" value="${E(r.telefon)}"></div>${r.specializare !== undefined ? `<div class="field"><label>Specializare</label><input class="input" name="spec" value="${E(r.specializare)}"></div>` : ""}
        <div class="field"><label>Cabinet</label><select class="select" name="cab">${M.opts(D.cabinete, r.cabinetId, c => c.nume)}</select></div>
        <div class="field"><label>Email (nu poate fi modificat)</label><input class="input ro" value="${E(r.email)}" readonly></div>`,
        foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-ok>Salvează</button>' });
      m.el.querySelector("[data-ok]").onclick = () => {
        const q = n => m.el.querySelector(`[name=${n}]`);
        Object.assign(r, { nume: q("nume").value, prenume: q("prenume").value, telefon: q("telefon").value, cabinetId: q("cab").value });
        if (q("spec")) r.specializare = q("spec").value;
        m.close(); Demo.toast("Modificări salvate (demo)"); M.renderAll();
      };
    };
    const invite = () => {
      const m = Demo.modal({ title: "Invită " + cfg.one, body: `<p class="muted" style="margin-top:0">Persoana va primi un email cu link de activare a contului.</p><div class="field"><label>Email</label><input class="input" type="email" name="em" placeholder="nume@exemplu.ro"></div><div class="field"><label>Cabinet</label><select class="select" name="cab">${M.opts(D.cabinete.filter(c => c.status === "activ"), M.cab, c => c.nume)}</select></div>`,
        foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-ok>Trimite invitația</button>' });
      m.el.querySelector("[data-ok]").onclick = () => { if (!m.el.querySelector("[name=em]").value.includes("@")) return Demo.toast("Introdu un email valid", "warn"); m.close(); Demo.toast("Invitație trimisă (demo)"); };
    };
    const render = () => {
      let rows = D[cfg.list].filter(r => r.cabinetId === M.cab);
      rows = Demo.filter(rows, inp.value, [Demo.fullName, "email", "telefon"]);
      const cols = [{ label: "Nume", render: r => `<span class="who"><span class="avatar sm">${E(Demo.initials(Demo.fullName(r)))}</span>${E(Demo.fullName(r))}</span>` }, { label: "Email", key: "email" }, { label: "Telefon", key: "telefon" }];
      if (cfg.list === "psihologi") cols.push({ label: "Pacienți", render: r => D.pacienti.filter(p => p.status === "activ" && p.psihologIds.includes(r.id)).length });
      cols.push({ label: "Status", render: r => M.status(r.status) }, { label: "", cls: "r", render: r => `<div class="row-actions"><button class="btn btn-ghost btn-sm" data-e="${r.id}">${Demo.icon("edit", 15)} Editează</button><button class="btn btn-ghost btn-sm" data-t="${r.id}">${r.status === "activ" ? "Dezactivează" : "Activează"}</button></div>` });
      Demo.table(box, { rows, columns: cols, empty: "Nimeni în acest cabinet" });
      box.querySelectorAll("[data-e]").forEach(b => b.onclick = () => edit(D[cfg.list].find(x => x.id === b.dataset.e)));
      box.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { const r = D[cfg.list].find(x => x.id === b.dataset.t); r.status = r.status === "activ" ? "inactiv" : "activ"; Demo.toast(`Status: ${r.status} (demo)`); M.renderAll(); });
    };
    inp.addEventListener("input", render); M.$(cfg.add).onclick = invite; M.reg(render);
  }
  M.initLists = () => { pacienti(); people({ root: "v-psihologi", list: "psihologi", one: "psiholog", add: "psi-add" }); people({ root: "v-asistenti", list: "asistenti", one: "asistent contabil", add: "asi-add" }); };
})();
