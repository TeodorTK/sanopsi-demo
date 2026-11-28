/* Psiholog — Transfer, Afișare, Profil. */
(function () {
  const D = DEMO, esc = Demo.esc, $ = PS.$;
  const ST = { planned: ["info", "Planificat"], active: ["ok", "Activ"], anulat: ["muted", "Anulat"], finalizat: ["muted", "Finalizat"] };

  // ---------- Transfer ----------
  const W = { step: 1, to: null, start: "", end: "" };
  PS.renderTransfer = function () {
    const el = $("#ps-tr-wiz"), me = PS.me();
    const colleagues = D.psihologi.filter(c => c.status === "activ" && c.cabinetId === me.cabinetId && c.id !== PS.ME);
    const steps = ["Alege colegul", "Perioada", "Confirmă"].map((l, i) => `<div class="step ${W.step === i + 1 ? "is-active" : ""} ${W.step > i + 1 ? "is-done" : ""}" data-n="${i + 1}">${l}</div>`).join("");
    const toActive = PS.mine().filter(p => p.status === "activ");
    let body = "";
    if (W.step === 1) body = colleagues.map(c => `<div class="pick ${W.to === c.id ? "is-sel" : ""}" data-c="${c.id}"><span class="avatar">${Demo.initials(Demo.fullName(c))}</span><div class="grow"><strong>${esc(Demo.fullName(c))}</strong><div class="muted" style="font-size:12.5px">${esc(c.specializare)} · ${esc(Demo.cabinet(c.cabinetId).nume)}</div></div>${W.to === c.id ? Demo.icon("check", 18) : ""}</div>`).join("");
    if (W.step === 2) body = `<div class="row2"><div class="field"><label>Data de început</label><input class="input" type="date" id="tr-s" value="${W.start}"></div><div class="field"><label>Data de sfârșit</label><input class="input" type="date" id="tr-e" value="${W.end}"></div></div>`;
    if (W.step === 3) body = `<dl class="kvlist"><dt>Către</dt><dd>${esc(Demo.fullName(Demo.psiholog(W.to)))}</dd><dt>Perioada</dt><dd>${Demo.fmtDate(W.start)} – ${Demo.fmtDate(W.end)}</dd><dt>Pacienți</dt><dd>${toActive.length} pacienți activi</dd></dl><div class="muted mt-16" style="font-size:13px">La finalul perioadei pacienții revin automat la tine.</div>`;
    el.innerHTML = `<div class="stepper">${steps}</div>${body}<div class="flex gap-8 mt-16">${W.step > 1 ? '<button class="btn btn-outline" id="tp">Înapoi</button>' : ""}<button class="btn btn-primary right" id="tn">${W.step === 3 ? "Confirmă transferul" : "Continuă"}</button></div>`;
    el.querySelectorAll("[data-c]").forEach(c => c.onclick = () => { W.to = c.dataset.c; PS.renderTransfer(); });
    const tp = el.querySelector("#tp"); if (tp) tp.onclick = () => { readDates(); W.step--; PS.renderTransfer(); };
    function readDates() { const s = el.querySelector("#tr-s"); if (s) { W.start = s.value; W.end = el.querySelector("#tr-e").value; } }
    el.querySelector("#tn").onclick = () => {
      readDates();
      if (W.step === 1 && !W.to) return Demo.toast("Alege un coleg pentru a continua", "warn");
      if (W.step === 2 && (!W.start || !W.end || W.end <= W.start)) return Demo.toast("Alege o perioadă validă (sfârșit după început)", "warn");
      if (W.step < 3) { W.step++; return PS.renderTransfer(); }
      D.transferuri.push({ id: "tr" + Date.now(), fromId: PS.ME, toId: W.to, start: W.start, end: W.end, status: W.start <= D.today ? "active" : "planned", pacientIds: toActive.map(p => p.id) });
      Object.assign(W, { step: 1, to: null, start: "", end: "" }); Demo.toast("Demo: transfer creat"); PS.renderTransfer();
    };
    renderTrList();
  };
  function renderTrList() {
    const rows = D.transferuri.filter(t => t.fromId === PS.ME || t.toId === PS.ME);
    Demo.table($("#ps-tr-list"), { rows, empty: "Niciun transfer", columns: [
      { label: "Direcție", render: t => t.fromId === PS.ME ? `Către <strong>${esc(Demo.fullName(Demo.psiholog(t.toId)))}</strong>` : `De la <strong>${esc(Demo.fullName(Demo.psiholog(t.fromId)))}</strong>` },
      { label: "Perioada", render: t => `${Demo.fmtDate(t.start)} – ${Demo.fmtDate(t.end)}` }, { label: "Pacienți", render: t => t.pacientIds.length },
      { label: "Status", render: t => Demo.badge(...ST[t.status]) },
      { label: "", cls: "r", render: t => t.status === "planned" || t.status === "active" ? `<button class="btn btn-danger btn-sm" data-c="${t.id}">Anulează</button>` : "" }] });
    $("#ps-tr-list").querySelectorAll("[data-c]").forEach(b => b.onclick = async () => {
      if (await Demo.confirm("Anulezi acest transfer? Pacienții rămân la tine.", "Anulează transferul")) { D.transferuri.find(t => t.id === b.dataset.c).status = "anulat"; Demo.toast("Demo: transfer anulat"); renderTrList(); }
    });
  }

  // ---------- Afișare ----------
  const SC = [["mica", "Mică", .9], ["normala", "Normală", 1], ["mare", "Mare", 1.12]];
  const getScale = () => Demo.scale.get();
  PS.applyScale = k => Demo.scale.apply(k || getScale());
  PS.renderScale = function () {
    const cur = getScale();
    $("#ps-scale").innerHTML = SC.map(([k, l, s]) => `<button class="scale-card ${k === cur ? "is-sel" : ""}" data-k="${k}"><span class="aa" style="font-size:${34 * s}px">Aa</span><strong>${l}</strong><div class="muted" style="font-size:12.5px">${Math.round(s * 100)}%</div></button>`).join("");
    $("#ps-scale").querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      Demo.scale.set(b.dataset.k);
       PS.renderScale(); Demo.toast("Dimensiune interfață salvată");
    });
  };

  // ---------- Profil ----------
  const kv = (l, v) => `<dt>${l}</dt><dd>${esc(v || "—")}</dd>`;
  PS.renderProfil = function (edit) {
    const me = PS.me(), el = $("#ps-profil"), act = $("#ps-prof-act");
    if (edit) {
      act.innerHTML = "";
      el.innerHTML = `<div class="card"><div class="card-body"><div class="row2"><div class="field"><label>Prenume</label><input class="input" id="pf-pre" value="${esc(me.prenume)}"></div><div class="field"><label>Nume</label><input class="input" id="pf-nu" value="${esc(me.nume)}"></div>
        <div class="field"><label>Email</label><input class="input" id="pf-em" value="${esc(me.email)}"></div><div class="field"><label>Telefon</label><input class="input" id="pf-tel" value="${esc(me.telefon)}"></div></div>
        <div class="field"><label>Specializare</label><input class="input" id="pf-sp" value="${esc(me.specializare)}"></div>
        <div class="flex gap-8"><button class="btn btn-outline" id="pf-c">Anulează</button><button class="btn btn-primary" id="pf-s">Salvează</button></div></div></div>`;
      $("#pf-c").onclick = () => PS.renderProfil();
      $("#pf-s").onclick = () => { Object.assign(me, { prenume: $("#pf-pre").value, nume: $("#pf-nu").value, email: $("#pf-em").value, telefon: $("#pf-tel").value, specializare: $("#pf-sp").value }); Demo.toast("Demo: profil salvat"); PS.renderProfil(); };
      return;
    }
    act.innerHTML = `<button class="btn btn-outline" id="pf-edit">${Demo.icon("edit", 15)} Editează profilul</button>`;
    $("#pf-edit").onclick = unlock;
    el.innerHTML = `<div class="grid-2"><div class="card"><div class="card-body flex gap-16"><span class="avatar lg">${Demo.initials(Demo.fullName(me))}</span><div><h2>${esc(Demo.fullName(me))}</h2><div class="muted">${esc(me.specializare)}</div></div></div>
      <div class="card-body" style="border-top:1px solid var(--border-2)"><dl class="kvlist">${kv("Email", me.email)}${kv("Telefon", me.telefon)}${kv("Cabinet", Demo.cabinet(me.cabinetId).nume)}${kv("Program azi", me.programAzi)}</dl></div></div>
      <div class="card"><div class="card-head"><h3>Semnătură</h3></div><div class="card-body"><div class="sigbox">Semnătura ta va apărea în PDF-uri</div><p class="muted" style="font-size:13px;margin-bottom:0">Încărcarea semnăturii nu este disponibilă în demo.</p></div></div></div>`;
  };
  function unlock() {
    let s = 1;
    const m = Demo.modal({ title: "Confirmă identitatea", body: `<div class="stepper"><div class="step" data-n="1">Parolă</div><div class="step" data-n="2">Cod</div></div>
      <div data-s="1"><div class="field"><label>Parola contului</label><input class="input" type="password" placeholder="••••••••"></div></div>
      <div data-s="2" class="hide"><div class="field"><label>Cod din 6 cifre</label><input class="input" inputmode="numeric" maxlength="6" placeholder="000000"></div><div class="muted" style="font-size:13px">Am trimis un cod pe email. În demo orice cod funcționează.</div></div>`,
      foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-go>Continuă</button>' });
    const paint = () => { m.el.querySelectorAll("[data-s]").forEach(d => d.classList.toggle("hide", +d.dataset.s !== s)); m.el.querySelectorAll(".step").forEach(x => { const n = +x.dataset.n; x.classList.toggle("is-active", n === s); x.classList.toggle("is-done", n < s); }); m.el.querySelector("[data-go]").textContent = s === 2 ? "Deblochează" : "Continuă"; };
    m.el.querySelector("[data-go]").onclick = () => { if (s === 1) { s = 2; paint(); } else { m.close(); PS.renderProfil(true); } };
    paint();
  }
})();
