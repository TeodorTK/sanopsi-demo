/* Psiholog — fișe de evaluare: list, 3-step wizard, PDF preview. */
(function () {
  const D = DEMO, esc = Demo.esc, $ = PS.$;
  const GROUPS = {
    Comunicare: ["Contact vizual constant", "Răspunde la nume", "Limbaj expresiv", "Folosește gesturi", "Folosește imagini (PECS)"],
    Comportament: ["Stereotipii motorii", "Crize de furie", "Hiperactivitate", "Atenție susținută", "Rigiditate la schimbări"],
    Autonomie: ["Alimentație independentă", "Toaletă", "Îmbrăcare", "Igienă personală"]
  };
  const nextNr = () => "FE-2026-" + String(100 + D.fise.length + 1).padStart(3, "0");

  PS.renderFise = function (el) {
    const rows = D.fise.filter(f => f.pacientId === PS.pid).sort((a, b) => b.dataEvaluare.localeCompare(a.dataEvaluare));
    el.innerHTML = `<div class="panel-head"><h2>Fișe de evaluare</h2><button class="btn btn-primary btn-sm" id="fnew">${Demo.icon("plus", 15)} Fișă nouă</button></div><div id="t"></div>`;
    Demo.table(el.querySelector("#t"), { rows, empty: "Nicio fișă de evaluare", columns: [
      { label: "Nr.", render: f => `<strong>${esc(f.nr)}</strong>` }, { label: "Data", render: f => Demo.fmtDate(f.dataEvaluare) },
      { label: "Sursa", render: f => Demo.badge(f.sursa === "digital" ? "info" : "muted", f.sursa === "digital" ? "Digital" : "Manual") },
      { label: "Valabilitate", render: f => { const v = Demo.validity(f.dataEvaluare, 6); return Demo.badge(v.tone, v.label); } },
      { label: "", cls: "r", render: f => `<div class="row-actions"><button class="btn-icon" data-pdf="${f.id}" title="Vezi PDF">${Demo.icon("eye", 16)}</button><button class="btn-icon" data-edit="${f.id}" title="Editează">${Demo.icon("edit", 16)}</button><button class="btn-icon" data-del="${f.id}" title="Șterge">${Demo.icon("trash", 16)}</button></div>` }] });
    const get = id => D.fise.find(f => f.id === id);
    el.querySelectorAll("[data-pdf]").forEach(b => b.onclick = () => PS.pdfModal(get(b.dataset.pdf)));
    el.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => wizard(get(b.dataset.edit)));
    el.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => { if (await Demo.confirm("Ștergi această fișă de evaluare?", "Șterge")) { D.fise.splice(D.fise.indexOf(get(b.dataset.del)), 1); PS.renderDosar(); Demo.toast("Demo: fișă ștearsă"); } });
    el.querySelector("#fnew").onclick = () => wizard(null);
  };

  function wizard(existing) {
    const p = Demo.pacient(PS.pid), det = Object.assign({ motiv: "", inf: "Părinte", checks: [], obs: "", concluzii: "", recomandari: "" }, existing && existing.det);
    let step = 1;
    const cbs = Object.entries(GROUPS).map(([g, items]) => `<div class="cbgroup"><h4>${g}</h4>${items.map(i => `<label><input type="checkbox" value="${esc(i)}" ${det.checks.includes(i) ? "checked" : ""}> ${esc(i)}</label>`).join("")}</div>`).join("");
    const body = `<div class="stepper"><div class="step" data-n="1">Date generale</div><div class="step" data-n="2">Evaluare</div><div class="step" data-n="3">Concluzii</div></div>
      <div data-s="1"><div class="field"><label>Pacient</label><input class="input" value="${esc(Demo.pacientName(p))}" disabled></div>
        <div class="row2"><div class="field"><label>Nr. înregistrare</label><input class="input" id="w-nr" value="${esc(existing ? existing.nr : nextNr())}"></div><div class="field"><label>Data evaluării</label><input class="input" type="date" id="w-d" value="${existing ? existing.dataEvaluare : D.today}"></div></div>
        <div class="field"><label>Informator</label><select class="select" id="w-inf">${["Părinte", "Tutore legal", "Cadru didactic"].map(x => `<option ${det.inf === x ? "selected" : ""}>${x}</option>`).join("")}</select></div>
        <div class="field"><label>Motivul prezentării</label><textarea class="textarea" id="w-motiv" placeholder="ex. Întârziere în dezvoltarea limbajului">${esc(det.motiv)}</textarea></div></div>
      <div data-s="2" class="hide">${cbs}<div class="field"><label>Observații clinice</label><textarea class="textarea" id="w-obs">${esc(det.obs)}</textarea></div></div>
      <div data-s="3" class="hide"><div class="field"><label>Concluzii</label><textarea class="textarea" id="w-con" placeholder="Profil de dezvoltare, puncte forte și dificultăți">${esc(det.concluzii)}</textarea></div>
        <div class="field"><label>Recomandări</label><textarea class="textarea" id="w-rec">${esc(det.recomandari)}</textarea></div><div class="muted" style="font-size:13px">Fișa este valabilă 6 luni de la data evaluării.</div></div>`;
    const foot = '<button class="btn btn-outline" data-prev>Înapoi</button><button class="btn btn-primary" data-next>Continuă</button><button class="btn btn-primary hide" data-gen>Generează PDF</button>';
    const m = Demo.modal({ title: existing ? "Editează fișa de evaluare" : "Fișă de evaluare nouă", body, foot, wide: true });
    const R = m.el, q = s => R.querySelector(s);
    const paint = () => {
      R.querySelectorAll("[data-s]").forEach(d => d.classList.toggle("hide", +d.dataset.s !== step));
      R.querySelectorAll(".step").forEach(s => { const n = +s.dataset.n; s.classList.toggle("is-active", n === step); s.classList.toggle("is-done", n < step); });
      q("[data-prev]").classList.toggle("hide", step === 1); q("[data-next]").classList.toggle("hide", step === 3); q("[data-gen]").classList.toggle("hide", step !== 3);
    };
    q("[data-prev]").onclick = () => { step--; paint(); };
    q("[data-next]").onclick = () => { step++; paint(); };
    q("[data-gen]").onclick = () => {
      const d = { motiv: q("#w-motiv").value, inf: q("#w-inf").value, checks: [...R.querySelectorAll("input[type=checkbox]:checked")].map(c => c.value), obs: q("#w-obs").value, concluzii: q("#w-con").value, recomandari: q("#w-rec").value };
      let f = existing;
      if (f) Object.assign(f, { nr: q("#w-nr").value, dataEvaluare: q("#w-d").value || D.today, det: d });
      else { f = { id: "f" + Date.now(), pacientId: PS.pid, psihologId: PS.ME, nr: q("#w-nr").value, dataEvaluare: q("#w-d").value || D.today, sursa: "digital", det: d }; D.fise.push(f); }
      m.close(); PS.renderDosar(); Demo.toast(existing ? "Demo: fișă actualizată" : "Demo: fișă generată (doar în memorie)"); PS.pdfModal(f);
    };
    paint();
  }

  PS.pdfModal = function (f) {
    const p = Demo.pacient(f.pacientId), me = PS.me(), det = f.det || {
      motiv: "Evaluare periodică a dezvoltării și actualizarea planului de intervenție.", inf: "Părinte",
      checks: ["Contact vizual constant", "Folosește gesturi", "Stereotipii motorii", "Toaletă"], obs: "Copilul colaborează bine pe parcursul evaluării, cu pauze scurte la sarcini de durată.",
      concluzii: "Profil de dezvoltare în progres, cu dificultăți persistente în comunicarea socială.", recomandari: "Continuarea terapiei ABA și reevaluare peste 6 luni." };
    const sec = (t, inner) => `<h4>${t}</h4>${inner}`;
    const groups = Object.entries(GROUPS).map(([g, items]) => { const sel = items.filter(i => det.checks.includes(i)); return sel.length ? `<div><strong>${g}:</strong> ${sel.map(esc).join(", ")}.</div>` : ""; }).join("");
    const v = Demo.validity(f.dataEvaluare, 6);
    const html = `<div class="paper"><div class="ph"><small>${esc(D.clinic.nume)} · ${esc(Demo.cabinet(p.cabinetId).nume)}</small><h2>FIȘĂ DE EVALUARE PSIHOLOGICĂ</h2><small>Nr. înregistrare ${esc(f.nr)} · ${Demo.fmtDate(f.dataEvaluare)}</small></div>
      ${sec("Date generale", `<div class="kv"><span>Pacient:</span><b>${esc(Demo.pacientName(p))}</b><span>Data nașterii:</span><span>${Demo.fmtDate(p.dataNasterii)} (${Demo.age(p.dataNasterii)} ani)</span><span>CNP:</span><span>${p.cnpMasked}</span><span>Informator:</span><span>${esc(det.inf)}</span><span>Motiv:</span><span>${esc(det.motiv || "—")}</span></div>`)}
      ${sec("Evaluare", (groups || "<div>—</div>") + (det.obs ? `<div style="margin-top:6px"><strong>Observații:</strong> ${esc(det.obs)}</div>` : ""))}
      ${sec("Concluzii", `<div>${esc(det.concluzii || "—")}</div>`)}${sec("Recomandări", `<div>${esc(det.recomandari || "—")}</div>`)}
      <div style="margin-top:10px;font-size:12px;color:#555">Valabilă 6 luni · până la ${v.until}</div>
      <div class="sig"><div>${esc(Demo.fullName(me))}<br><small>Psiholog clinician</small></div></div></div>`;
    const m = Demo.modal({ title: "Previzualizare PDF", body: html, wide: true, foot: '<button class="btn btn-outline" data-close>Închide</button><button class="btn btn-primary" data-dl>' + Demo.icon("download", 15) + ' Descarcă PDF</button>' });
    m.el.querySelector("[data-dl]").onclick = () => Demo.simulate("Demo: PDF generat");
  };
})();
