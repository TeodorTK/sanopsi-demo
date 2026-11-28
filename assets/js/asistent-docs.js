/* Asistent contabil — spațiu de lucru documente (compozitor pagini + Salvate) */
(function () {
  const D = window.DEMO, E = Demo.esc, AS = window.AS;
  const mon = () => [...Array(12)].map((_, i) => [i + 1, `${i + 1} ${i ? "luni" : "lună"}`]);
  const psOpts = pid => { const p = Demo.pacient(pid); return D.psihologi.filter(x => x.cabinetId === AS.cab || p.psihologIds.includes(x.id)).map(x => [x.id, Demo.fullName(x)]); };
  const TP = {
    prestari: { label: "Prestări", list: "prestari", title: d => d.descriere, sub: d => `${d.sedinte} ședințe`, date: d => d.data,
      fields: () => [{ k: "data", l: "Data", t: "date" }, { k: "descriere", l: "Descriere", t: "text", d: "Terapie ABA individuală" }, { k: "sedinte", l: "Nr. ședințe", t: "number", d: 1 }] },
    scrisoare: { label: "Scrisoare medicală", list: "scrisori", title: d => d.diagnostic, sub: d => `Valabilitate ${d.valabilitateLuni} luni`, date: d => d.data, val: d => Demo.validity(d.data, d.valabilitateLuni),
      fields: () => [{ k: "data", l: "Data", t: "date" }, { k: "valabilitateLuni", l: "Valabilitate", t: "sel", o: mon, d: 6 }, { k: "diagnostic", l: "Diagnostic", t: "text", d: "F84.0 Autism infantil", full: 1 }] },
    fisa: { label: "Fișă de evaluare", list: "fise", title: d => d.nr, sub: d => Demo.fullName(Demo.psiholog(d.psihologId)), date: d => d.dataEvaluare, val: d => Demo.validity(d.dataEvaluare, 6),
      fields: pid => [{ k: "psihologId", l: "Psiholog", t: "sel", o: () => psOpts(pid) }, { k: "dataEvaluare", l: "Data evaluării", t: "date" }] },
    teste: { label: "Teste psihologice", list: "teste", title: d => d.tip, sub: d => d.numar, date: d => d.data,
      fields: () => [{ k: "tip", l: "Tip test", t: "sel", o: () => ["Raven", "Portage", "WISC-V", "Conners", "Ostilitate"].map(x => [x, x]) }, { k: "data", l: "Data", t: "date" }, { k: "numar", l: "Număr", t: "text", d: "T-0" + (160 + D.teste.length) }] },
    pip: { label: "PIP", list: "pip", title: d => `${d.nivel || "PIP"} · ${d.nr}`, sub: d => d.status === "draft" ? "Draft" : "Finalizat", date: d => d.data,
      fields: pid => [{ k: "nivel", l: "Nivel", t: "sel", o: () => ["PIP", "FOP", "FCD", "FIMGP"].map(x => [x, x]) }, { k: "psihologId", l: "Psiholog", t: "sel", o: () => psOpts(pid) }, { k: "data", l: "Data", t: "date" }] }
  };
  AS.docTypes = TP;
  const S = {}; // stare compozitor per pacient+tip
  const today = D.today;
  const scan = (n, rot) => `<div class="scan" style="${rot ? `transform:rotate(${rot}deg)` : ""}"><i class="h"></i>${[...Array(n)].map(() => "<i></i>").join("")}</div>`;

  AS.preview = (title, pages) => Demo.modal({ title, wide: true, body: `<div style="background:var(--soft);border-radius:14px;padding:18px">${[...Array(pages)].map((_, i) => `<div class="scan-page">${scan(11)}<span>Pagina ${i + 1}/${pages}</span></div>`).join("")}</div>`, foot: '<button class="btn btn-outline" data-close>Închide</button><button class="btn btn-primary" data-dl>Descarcă PDF</button>' }).el.querySelector("[data-dl]").onclick = () => Demo.simulate();

  AS.renderWs = (host, pid, type) => {
    const T = TP[type], key = pid + type, st = S[key] = S[key] || { pages: [], step: 1, edit: null, vals: null };
    const fields = T.fields(pid);
    if (!st.vals) { st.vals = {}; fields.forEach(f => { st.vals[f.k] = f.d !== undefined ? f.d : f.t === "date" ? today : f.o ? f.o()[0][0] : ""; }); }
    const docs = D[T.list].filter(d => d.pacientId === pid).sort((a, b) => T.date(b).localeCompare(T.date(a)));
    const step = n => `<div class="step ${st.step === n ? "is-active" : st.step > n ? "is-done" : ""}" data-n="${n}">${n === 1 ? "Pagini" : "Detalii"}</div>`;
    let body;
    if (st.step === 1) {
      body = `<button class="dropzone" data-act="add">${Demo.icon("upload", 28)}<strong>Trage paginile aici sau apasă pentru a adăuga</strong><span>Scanări / fotografii · demo, se adaugă pagini simulate</span></button>
        <div class="thumbs">${st.pages.map((r, i) => `<div class="thumb"><div class="thumb-box"><div class="thumb-img" style="transform:rotate(${r}deg)">${scan(6)}</div></div><div class="thumb-bar"><span class="n">${i + 1}</span><button data-act="rot" data-i="${i}" data-d="-90" title="Rotește stânga">↺</button><button data-act="rot" data-i="${i}" data-d="90" title="Rotește dreapta">↻</button><button data-act="rm" data-i="${i}" title="Elimină">×</button></div></div>`).join("")}</div>
        <div class="step-foot"><span class="muted" style="margin-right:auto;align-self:center">${st.pages.length} pagini</span><button class="btn btn-primary" data-act="next" ${st.pages.length ? "" : "disabled style='opacity:.5;cursor:not-allowed'"}>Continuă</button></div>`;
    } else {
      body = `<div class="form-grid">${fields.map(f => `<div class="field" ${f.full ? 'style="grid-column:1/-1"' : ""}><label>${f.l}</label>${f.t === "sel" ? `<select class="select" data-k="${f.k}">${f.o().map(([v, l]) => `<option value="${E(v)}" ${String(v) === String(st.vals[f.k]) ? "selected" : ""}>${E(l)}</option>`).join("")}</select>` : `<input class="input" type="${f.t}" data-k="${f.k}" value="${E(st.vals[f.k])}" ${f.t === "number" ? 'min="1"' : ""}>`}</div>`).join("")}</div>
        <div class="step-foot"><button class="btn btn-outline" data-act="back">Înapoi</button><button class="btn btn-primary" data-act="save">${Demo.icon("check")}${st.edit ? "Salvează modificările" : "Salvează"}</button></div>`;
    }
    host.innerHTML = `<div class="ws-grid"><div class="card"><div class="card-head"><h2>${st.edit ? "Editează" : "Adaugă"} · ${T.label}</h2>${st.edit ? '<button class="btn btn-ghost btn-sm" data-act="cancel">Renunță</button>' : ""}</div><div class="card-body"><div class="stepper">${step(1)}${step(2)}</div>${body}</div></div>
      <div class="card"><div class="card-head"><h2>Salvate</h2><span class="badge">${docs.length}</span></div>
      ${docs.length ? `<div class="card-body list" style="padding-top:8px;padding-bottom:8px">${docs.map(d => { const v = T.val && T.val(d); return `<div class="list-item saved-item"><div class="grow"><div class="t">${E(T.title(d))}</div><div class="s">${Demo.fmtDate(T.date(d))} · ${E(T.sub(d))}</div></div>${v ? Demo.badge(v.tone, v.label) : ""}<button class="btn-icon" data-act="view" data-id="${d.id}" title="Previzualizare">${Demo.icon("eye")}</button><button class="btn-icon" data-act="edit" data-id="${d.id}" title="Editează">${Demo.icon("edit")}</button></div>`; }).join("")}</div>` : '<div class="empty"><p>Niciun document salvat</p></div>'}
      <div class="note">${Demo.icon("alert", 14)} Ștergerea e permisă doar managerului.</div></div></div>`;

    const re = () => AS.renderWs(host, pid, type);
    host.querySelectorAll("[data-k]").forEach(i => i.oninput = i.onchange = () => { st.vals[i.dataset.k] = i.value; });
    host.onclick = e => {
      const b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
      const a = b.dataset.act, i = +b.dataset.i;
      if (a === "add") { st.pages.push(0, ...(Math.random() > .5 ? [0] : [])); re(); }
      else if (a === "rot") { st.pages[i] += +b.dataset.d; re(); }
      else if (a === "rm") { st.pages.splice(i, 1); re(); }
      else if (a === "next") { st.step = 2; re(); }
      else if (a === "back") { st.step = 1; re(); }
      else if (a === "cancel") { delete S[key]; re(); }
      else if (a === "view") { const d = docs.find(x => x.id === b.dataset.id); AS.preview(`${T.label} · ${T.title(d)}`, d.pagini || 2); }
      else if (a === "edit") { const d = docs.find(x => x.id === b.dataset.id); S[key] = { pages: [...Array(d.pagini || 2)].map(() => 0), step: 1, edit: d.id, vals: { ...d } }; re(); }
      else if (a === "save") {
        const v = { ...st.vals }; if (v.sedinte) v.sedinte = +v.sedinte; if (v.valabilitateLuni) v.valabilitateLuni = +v.valabilitateLuni;
        const n = st.pages.length;
        if (st.edit) Object.assign(D[T.list].find(x => x.id === st.edit), v, { pagini: n });
        else {
          const base = { id: type + "-n" + Date.now(), pacientId: pid, pagini: n };
          if (type === "fisa") Object.assign(base, { nr: "FE-2026-" + String(100 + D.fise.length), sursa: "manual" });
          if (type === "pip") Object.assign(base, { nr: "PIP-2026-" + (200 + D.pip.length), luna: "Noiembrie", tipInterventie: "—", sedinteSaptamana: 2, status: "draft", fop: [] });
          D[T.list].push(Object.assign(base, v));
        }
        delete S[key]; Demo.toast(`Demo: PDF generat din ${n} pagini`); AS.openDosar(pid, type);
      }
    };
  };
})();
