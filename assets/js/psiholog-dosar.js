/* Psiholog — dosar view: header, tabs, scrisori / teste / prestări + generic upload modal. */
(function () {
  const D = DEMO, esc = Demo.esc, $ = PS.$;
  const mine = (list) => list.filter(x => x.pacientId === PS.pid);
  const delBtn = (id) => `<button class="btn-icon" data-del="${id}" title="Șterge">${Demo.icon("trash", 16)}</button>`;

  PS.dropzone = () => `<label class="drop"><input type="file"><div>${Demo.icon("upload", 26)}</div><div><strong>Trage fișierul aici</strong> sau apasă pentru a alege</div><div class="fn" style="font-size:12.5px;margin-top:4px">PDF, JPG sau PNG · max 10 MB</div></label>`;
  PS.bindDrop = (root) => { const d = root.querySelector(".drop"); if (!d) return; d.querySelector("input").onchange = e => { const f = e.target.files[0]; if (f) { d.classList.add("has-file"); d.querySelector(".fn").textContent = f.name; } }; };

  /* generic upload modal: fields = html, onSave(root) -> void */
  PS.uploadModal = (title, fields, onSave, drop = true) => {
    const m = Demo.modal({ title, body: (drop ? PS.dropzone() : "") + fields, foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-save>Salvează</button>' });
    PS.bindDrop(m.el);
    m.el.querySelector("[data-save]").onclick = () => { onSave(m.el); m.close(); PS.renderDosar(); Demo.toast("Demo: document adăugat (doar în memorie)"); };
  };
  const field = (l, inner) => `<div class="field"><label>${l}</label>${inner}</div>`;

  function panelHead(title, btn) { return `<div class="panel-head"><h2>${title}</h2>${btn}</div>`; }
  function wireDel(el, list, label) {
    el.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
      if (await Demo.confirm(`Ștergi ${label}? Acțiunea este simulată în demo.`, "Șterge")) { const i = list.findIndex(x => x.id === b.dataset.del); if (i > -1) list.splice(i, 1); PS.renderDosar(); Demo.toast("Demo: șters"); }
    });
  }

  function scrisori(el) {
    el.innerHTML = panelHead("Scrisori medicale", `<button class="btn btn-primary btn-sm" id="up-scr">${Demo.icon("upload", 15)} Încarcă scrisoare</button>`) + '<div id="t"></div>';
    Demo.table(el.querySelector("#t"), { rows: mine(D.scrisori).sort((a, b) => b.data.localeCompare(a.data)), empty: "Nicio scrisoare medicală încărcată", columns: [
      { label: "Diagnostic", key: "diagnostic" }, { label: "Data", render: r => Demo.fmtDate(r.data) }, { label: "Valabilitate", render: r => r.valabilitateLuni + " luni" },
      { label: "Stare", render: r => { const v = Demo.validity(r.data, r.valabilitateLuni); return Demo.badge(v.tone, v.label); } },
      { label: "", cls: "r", render: r => `<div class="row-actions"><button class="btn-icon" data-view title="Vezi">${Demo.icon("eye", 16)}</button>${delBtn(r.id)}</div>` }] });
    el.querySelectorAll("[data-view]").forEach(b => b.onclick = () => Demo.simulate("Demo: previzualizare document"));
    wireDel(el, D.scrisori, "scrisoarea");
    el.querySelector("#up-scr").onclick = () => PS.uploadModal("Încarcă scrisoare medicală",
      `<div class="row2">${field("Data scrisorii", `<input class="input" type="date" id="f-d" value="${D.today}">`)}${field("Valabilitate", `<select class="select" id="f-v">${[...Array(12)].map((_, i) => `<option value="${i + 1}" ${i === 5 ? "selected" : ""}>${i + 1} ${i ? "luni" : "lună"}</option>`).join("")}</select>`)}</div>` + field("Diagnostic", '<input class="input" id="f-g" placeholder="ex. F84.0 Autism infantil">'),
      r => D.scrisori.push({ id: "s" + Date.now(), pacientId: PS.pid, data: r.querySelector("#f-d").value || D.today, diagnostic: r.querySelector("#f-g").value || "F84.0 Autism infantil", valabilitateLuni: +r.querySelector("#f-v").value }));
  }

  function teste(el) {
    el.innerHTML = panelHead("Teste psihologice", `<button class="btn btn-primary btn-sm" id="up">${Demo.icon("upload", 15)} Încarcă test</button>`) + '<div id="t"></div>';
    Demo.table(el.querySelector("#t"), { rows: mine(D.teste).sort((a, b) => b.data.localeCompare(a.data)), empty: "Niciun test încărcat", columns: [
      { label: "Test", render: r => `<strong>${esc(r.tip)}</strong>` }, { label: "Număr", key: "numar" }, { label: "Data", render: r => Demo.fmtDate(r.data) },
      { label: "", cls: "r", render: r => `<div class="row-actions"><button class="btn-icon" data-view>${Demo.icon("eye", 16)}</button>${delBtn(r.id)}</div>` }] });
    el.querySelectorAll("[data-view]").forEach(b => b.onclick = () => Demo.simulate("Demo: previzualizare document"));
    wireDel(el, D.teste, "testul");
    el.querySelector("#up").onclick = () => PS.uploadModal("Încarcă test psihologic",
      field("Tip test", `<select class="select" id="f-t">${["Raven", "Portage", "WISC-V", "Conners", "Ostilitate", "WAIS-IV"].map(t => `<option>${t}</option>`).join("")}</select>`) + field("Data", `<input class="input" type="date" id="f-d" value="${D.today}">`),
      r => D.teste.push({ id: "t" + Date.now(), pacientId: PS.pid, tip: r.querySelector("#f-t").value, data: r.querySelector("#f-d").value, numar: "T-" + (153 + D.teste.length) }));
  }

  function prestari(el) {
    el.innerHTML = panelHead("Prestări", `<button class="btn btn-primary btn-sm" id="up">${Demo.icon("upload", 15)} Încarcă prestare</button>`) + '<div id="t"></div>';
    Demo.table(el.querySelector("#t"), { rows: mine(D.prestari).sort((a, b) => b.data.localeCompare(a.data)), empty: "Nicio prestare înregistrată", columns: [
      { label: "Descriere", render: r => `<strong>${esc(r.descriere)}</strong>` }, { label: "Data", render: r => Demo.fmtDate(r.data) }, { label: "Ședințe", key: "sedinte" },
      { label: "", cls: "r", render: r => `<div class="row-actions"><button class="btn-icon" data-view>${Demo.icon("eye", 16)}</button>${delBtn(r.id)}</div>` }] });
    el.querySelectorAll("[data-view]").forEach(b => b.onclick = () => Demo.simulate("Demo: previzualizare document"));
    wireDel(el, D.prestari, "prestarea");
    el.querySelector("#up").onclick = () => PS.uploadModal("Încarcă prestare",
      field("Descriere", `<select class="select" id="f-t">${["Terapie ABA individuală", "Intervenție logopedică", "Consiliere parentală", "Psihoterapie copii"].map(t => `<option>${t}</option>`).join("")}</select>`) + `<div class="row2">${field("Data", `<input class="input" type="date" id="f-d" value="${D.today}">`)}${field("Nr. ședințe", '<input class="input" type="number" id="f-n" min="1" value="2">')}</div>`,
      r => D.prestari.push({ id: "pr" + Date.now(), pacientId: PS.pid, data: r.querySelector("#f-d").value, descriere: r.querySelector("#f-t").value, sedinte: +r.querySelector("#f-n").value || 1 }));
  }

  PS.renderDosar = function () {
    const p = Demo.pacient(PS.pid), c = Demo.counts(p.id), root = $("#ps-dosar");
    const tab = (k, l) => `<button class="tab" data-tab="${k}">${l}<span class="count">${c[k === "fise" ? "fise" : k]}</span></button>`;
    root.innerHTML = `<button class="btn btn-ghost btn-sm back" id="ps-back">${Demo.icon("chevron-left", 16)} Toți pacienții</button>
      <div class="dosar-head">${PS.avatar(p, "lg")}<div><h1>${esc(Demo.pacientName(p))} ${PS.isBirthday(p) ? `<span class="gift" title="Zi de naștere azi">${Demo.icon("gift", 20)} La mulți ani!</span>` : ""}</h1>
      <div class="meta"><span>${Demo.age(p.dataNasterii)} ani · ${Demo.fmtDate(p.dataNasterii)}</span><span>${esc(Demo.cabinet(p.cabinetId).nume)}</span><span>CNP ${p.cnpMasked}</span>${Demo.badge(p.status === "activ" ? "ok" : "muted", p.status === "activ" ? "Activ" : "Inactiv")}</div></div></div>
      <div id="ps-tabs"><div class="tabs">${tab("fise", "Fișă de evaluare")}${tab("scrisori", "Scrisori medicale")}${tab("teste", "Teste")}${tab("prestari", "Prestări")}${tab("pip", "PIP")}</div>
      ${["fise", "scrisori", "teste", "prestari", "pip"].map(k => `<div data-panel="${k}"></div>`).join("")}</div>`;
    $("#ps-back").onclick = PS.closeDosar;
    const wrap = $("#ps-tabs"), P = k => wrap.querySelector(`[data-panel="${k}"]`);
    PS.renderFise(P("fise")); scrisori(P("scrisori")); teste(P("teste")); prestari(P("prestari")); PS.renderPip(P("pip"));
    wrap.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => { PS.tab = t.dataset.tab; }));
    wrap.querySelectorAll(".tab").forEach(t => t.classList.toggle("is-active", t.dataset.tab === PS.tab));
    Demo.tabs(wrap); // picks .is-active
    renderAlertCount();
  };
  function renderAlertCount() { const A = Demo.alertsFor({ psihologId: PS.ME }); $("#ps-alert-count").textContent = A.expired.length + A.expiring.length + A.missing.length; }
})();
