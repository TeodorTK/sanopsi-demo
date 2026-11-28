/* Manager — Cabinete / Baza de date / Date clinică */
(function () {
  const D = DEMO, E = Demo.esc, M = window.MGR = window.MGR || {};
  M.cab = M.cab || "c1"; M.renders = M.renders || [];
  const cabForm = c => `<div class="field"><label>Denumire</label><input class="input" name="nume" value="${E(c.nume || "")}"></div><div class="field"><label>Adresă</label><input class="input" name="adresa" value="${E(c.adresa || "")}"></div>
    <div class="two-col" style="gap:14px"><div class="field"><label>Cod cabinet</label><input class="input" name="cod" value="${E(c.cod || "")}"></div><div class="field"><label>RUP</label><input class="input" name="rup" value="${E(c.rup || "")}"></div></div>`;
  function cabModal(c) {
    const m = Demo.modal({ title: c ? "Editează cabinet" : "Adaugă cabinet", body: cabForm(c || {}), foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-ok>Salvează</button>' });
    m.el.querySelector("[data-ok]").onclick = () => {
      const g = n => m.el.querySelector(`[name=${n}]`).value.trim();
      if (!g("nume")) return Demo.toast("Denumirea este obligatorie", "warn");
      const v = { nume: g("nume"), adresa: g("adresa"), cod: g("cod"), rup: g("rup") };
      if (c) Object.assign(c, v); else D.cabinete.push({ id: "c" + (D.cabinete.length + 1), status: "activ", ...v });
      m.close(); Demo.toast(c ? "Cabinet actualizat (demo)" : "Cabinet adăugat (demo)"); M.renderAll();
    };
  }
  function cabinete() {
    const box = M.$("v-cabinete");
    M.$("cab-add").onclick = () => cabModal();
    M.reg(() => {
      Demo.table(box, { rows: D.cabinete, columns: [
        { label: "Cabinet", render: c => `<span class="who">${Demo.icon("building")}${E(c.nume)}</span>` }, { label: "Adresă", key: "adresa" }, { label: "Cod", key: "cod" }, { label: "RUP", key: "rup" },
        { label: "Psihologi", render: c => D.psihologi.filter(p => p.cabinetId === c.id).length }, { label: "Pacienți", render: c => D.pacienti.filter(p => p.cabinetId === c.id).length },
        { label: "Status", render: c => M.status(c.status) },
        { label: "", cls: "r", render: c => `<div class="row-actions"><button class="btn btn-ghost btn-sm" data-e="${c.id}">Editează</button><button class="btn btn-ghost btn-sm" data-t="${c.id}">${c.status === "activ" ? "Dezactivează" : "Activează"}</button></div>` }] });
      box.querySelectorAll("[data-e]").forEach(b => b.onclick = () => cabModal(Demo.cabinet(b.dataset.e)));
      box.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { const c = Demo.cabinet(b.dataset.t); c.status = c.status === "activ" ? "inactiv" : "activ"; Demo.toast(`Cabinet ${c.status} (demo)`); M.renderAll(); });
    });
  }

  // ---------- PDF preview ----------
  function preview(r) {
    const p = Demo.pacient(r.pacientId), ps = Demo.psiholog(r.psihologId);
    Demo.modal({ title: "Previzualizare PDF", wide: true, foot: '<button class="btn btn-outline" data-close>Închide</button><button class="btn btn-primary" id="pdf-dl">Descarcă PDF</button>',
      body: `<div style="background:#e9eeed;padding:22px;border-radius:12px"><div class="paper"><div class="hd">${E(D.clinic.nume)} · CUI ${E(D.clinic.cui)}<br>${E(D.clinic.adresa)}</div><h4>${E(r.tip.split(" · ")[0])}</h4>
      <p style="text-align:center;margin:0 0 14px;color:#666;font-size:12px">Data: ${Demo.fmtDate(r.data)}</p>
      <p>Pacient: <b>${E(Demo.pacientName(p))}</b>, născut la ${Demo.fmtDate(p.dataNasterii)}, CNP •••••••••••••.</p><p>${E(r.tip)}</p>
      <div class="ln" style="width:100%"></div><div class="ln" style="width:94%"></div><div class="ln" style="width:97%"></div><div class="ln" style="width:70%"></div><div class="ln" style="width:100%"></div><div class="ln" style="width:55%"></div>
      <div class="sig"><span>Psiholog: ${E(ps ? Demo.fullName(ps) : "—")}<br>Semnătură ______</span><span>Ștampilă<br>______</span></div></div></div>` })
      .el.querySelector("#pdf-dl").onclick = () => Demo.simulate();
  }

  // ---------- Baza de date ----------
  const dbState = { key: null, q: "" };
  function baza() {
    const root = M.$("v-baza");
    const render = () => {
      if (!dbState.key) {
        root.innerHTML = `<div class="grid-3">${D.categoriiDb.map(k => `<div class="card cat-card" data-k="${k.key}"><span class="kpi-ico avatar lg">${Demo.icon("folder", 26)}</span><div><div class="n">${D[k.key].length}</div><div class="muted">${E(k.label)}</div></div></div>`).join("")}</div>`;
        root.querySelectorAll("[data-k]").forEach(c => c.onclick = () => { dbState.key = c.dataset.k; dbState.q = ""; render(); });
        return;
      }
      const cat = D.categoriiDb.find(k => k.key === dbState.key);
      root.innerHTML = `<div class="toolbar"><button class="btn btn-outline btn-sm" id="db-back">${Demo.icon("chevron-left", 16)} Toate categoriile</button><strong style="color:var(--petrol)">${E(cat.label)}</strong><label class="search"><span>${Demo.icon("search")}</span><input id="db-q" placeholder="Caută pacient sau document…" value="${E(dbState.q)}"></label></div><div id="db-t"></div>`;
      M.$("db-back").onclick = () => { dbState.key = null; render(); };
      M.$("db-q").oninput = e => { dbState.q = e.target.value; table(); };
      table();
    };
    const table = () => {
      const rows = Demo.filter(M.docRows(dbState.key).sort((a, b) => b.data.localeCompare(a.data)), dbState.q, [r => Demo.pacientName(Demo.pacient(r.pacientId)), "tip"]);
      const withV = rows.some(r => r.v);
      const cols = [{ label: "Pacient", render: r => E(Demo.pacientName(Demo.pacient(r.pacientId))) }, { label: "Document", key: "tip" }, { label: "Data", render: r => Demo.fmtDate(r.data) },
        { label: "Psiholog", render: r => E(Demo.fullName(Demo.psiholog(r.psihologId))) }];
      if (withV) cols.push({ label: "Valabilitate", render: r => r.v ? Demo.badge(r.v.tone, r.v.label) : "—" });
      cols.push({ label: "", cls: "r", render: r => `<div class="row-actions"><button class="btn-icon" data-v="${r.id}" title="Previzualizare">${Demo.icon("eye")}</button><button class="btn-icon" data-d="${r.id}" title="Șterge">${Demo.icon("trash")}</button></div>` });
      const t = M.$("db-t"); Demo.table(t, { rows, columns: cols, empty: "Niciun document" });
      t.querySelectorAll("[data-v]").forEach(b => b.onclick = () => preview(rows.find(r => r.id === b.dataset.v)));
      t.querySelectorAll("[data-d]").forEach(b => b.onclick = async () => {
        if (!await Demo.confirm("Ștergi documentul? Acțiunea este simulată în demo.", "Șterge")) return;
        const i = D[dbState.key].findIndex(x => x.id === b.dataset.d); if (i >= 0) D[dbState.key].splice(i, 1);
        Demo.toast("Document șters (demo)"); M.renderAll();
      });
    };
    M.reg(render);
  }

  // ---------- Date clinică ----------
  const FIELDS = [["nume", "Denumire firmă"], ["cui", "CUI"], ["adresa", "Adresă"], ["telefon", "Telefon"], ["email", "Email"], ["persoanaContact", "Persoană de contact"]];
  function clinica() {
    const root = M.$("v-clinica");
    const render = () => {
      root.innerHTML = `<div class="card"><div class="card-body"><div class="grid-2">${FIELDS.map(([k, l]) => `<div class="field"><label>${l}</label><input class="input ro" readonly value="${E(D.clinic[k])}"></div>`).join("")}</div></div></div>
        <div class="grid-2 mt-16"><div class="card"><div class="card-head"><h3>Semnătură</h3></div><div class="card-body"><div class="ph-box">${Demo.icon("edit", 28)}<button class="btn btn-outline btn-sm" data-up>Încarcă semnătura</button></div></div></div>
        <div class="card"><div class="card-head"><h3>Ștampilă</h3></div><div class="card-body"><div class="ph-box">${Demo.icon("sparkles", 28)}<button class="btn btn-outline btn-sm" data-up>Încarcă ștampila</button></div></div></div></div>`;
      root.querySelectorAll("[data-up]").forEach(b => b.onclick = () => Demo.simulate());
    };
    const edit = () => {
      const m = Demo.modal({ title: "Verificare identitate", body: "", foot: "" });
      const body = m.el.querySelector(".modal-body");
      const step = n => {
        if (n === 1) body.innerHTML = `<div class="steps-note">Pasul 1 din 3 · Confirmă parola contului. În demo orice parolă funcționează.</div><div class="field"><label>Parola</label><input class="input" type="password" id="v1" placeholder="Orice valoare"></div><div class="flex" style="justify-content:flex-end"><button class="btn btn-primary" id="n1">Continuă</button></div>`;
        if (n === 2) body.innerHTML = `<div class="steps-note">Pasul 2 din 3 · Am trimis un cod din 6 cifre pe email. În demo orice cod funcționează.</div><div class="field"><label>Cod de verificare</label><input class="input" id="v2" maxlength="6" placeholder="123456"></div><div class="flex" style="justify-content:flex-end"><button class="btn btn-primary" id="n2">Verifică</button></div>`;
        if (n === 3) body.innerHTML = `<div class="steps-note">Pasul 3 din 3 · Editează datele clinicii.</div>${FIELDS.map(([k, l]) => `<div class="field"><label>${l}</label><input class="input" name="${k}" value="${E(D.clinic[k])}"></div>`).join("")}<div class="flex" style="justify-content:flex-end;gap:10px"><button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" id="n3">Salvează</button></div>`;
        const b = body.querySelector("[id^=n]"), inp = body.querySelector("input");
        if (inp) inp.focus();
        b.onclick = () => {
          if (n < 3) { if (!body.querySelector("input").value.trim()) return Demo.toast("Completează câmpul", "warn"); m.el.querySelector(".modal-head h3").textContent = n === 1 ? "Cod de verificare" : "Editează date clinică"; return step(n + 1); }
          FIELDS.forEach(([k]) => { D.clinic[k] = body.querySelector(`[name=${k}]`).value; });
          m.close(); Demo.toast("Date clinică salvate (demo)"); render();
        };
      };
      step(1);
    };
    M.$("clin-edit").onclick = edit; M.reg(render);
  }
  M.initDocs = () => { cabinete(); baza(); clinica(); };
})();
