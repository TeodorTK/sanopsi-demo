/* Psiholog — PIP › FOP › FCD/FIMGP drill-down inside dosar tab. */
(function () {
  const D = DEMO, esc = Demo.esc, $ = PS.$;
  const SRC = { ai: ["info", "AI"], manual: ["muted", "Manual"], sablon: ["warn", "Șablon"] };
  const PROG = { introdus: ["warn", "Introdus"], masterat: ["info", "Masterat"], generalizat: ["ok", "Generalizat"] };
  const AI_POOL = [
    { categorie: "E", titlu: "Atenție comună", obiectiv: "Urmărește punctarea unui obiect de către adult", items: ["Urmărește direcția privirii", "Răspunde la punctare"] },
    { categorie: "F", titlu: "Cooperare", obiectiv: "Execută sarcini scurte la masă timp de 5 minute", items: ["Rămâne la masă 3 minute", "Termină o sarcină simplă"] },
    { categorie: "I", titlu: "Reglare emoțională", obiectiv: "Folosește o strategie de calmare după frustrare", items: ["Cere pauză cu cartonaș", "Respirații ghidate"] }
  ];
  let aiN = 0;
  const pct = it => it.sesiuni[it.sesiuni.length - 1];
  const spark = it => `<div class="spark" title="${it.sesiuni.join("% · ")}%">${it.sesiuni.map(s => `<span style="height:${Math.max(s, 4)}%"></span>`).join("")}</div>`;

  PS.renderPip = function (el) {
    el = el || $('[data-panel="pip"]');
    const V = PS.pipView, list = D.pip.filter(x => x.pacientId === PS.pid);
    const pip = V.pipId && list.find(x => x.id === V.pipId), fop = pip && V.fopId && pip.fop.find(o => o.id === V.fopId);
    const lvl = `<div class="lvl"><button class="${!pip ? "is-cur" : ""}" data-l="list">PIP</button><i>›</i><button class="${pip && !fop ? "is-cur" : ""}" data-l="pip" ${pip ? "" : "disabled"}>FOP</button><i>›</i><button class="${fop ? "is-cur" : ""}" disabled>FCD / FIMGP</button></div>`;
    el.innerHTML = lvl + '<div id="pv"></div>';
    el.querySelector('[data-l="list"]').onclick = () => { PS.pipView = {}; PS.renderPip(el); };
    el.querySelector('[data-l="pip"]').onclick = () => { V.fopId = null; PS.renderPip(el); };
    const pv = el.querySelector("#pv");
    if (!pip) return listView(pv, list, el); if (!fop) return pipView(pv, pip, el); fcdView(pv, pip, fop, el);
  };

  function listView(pv, list, el) {
    pv.innerHTML = '<div class="panel-head"><h2>Planuri de intervenție personalizate</h2></div><div id="t"></div>';
    Demo.table(pv.querySelector("#t"), { rows: list, empty: "Niciun PIP pentru acest pacient", onRow: r => { PS.pipView = { pipId: r.id }; PS.renderPip(el); }, columns: [
      { label: "Nr.", render: r => `<strong>${esc(r.nr)}</strong>` }, { label: "Lună", key: "luna" }, { label: "Tip intervenție", key: "tipInterventie" },
      { label: "Ședințe/săpt.", key: "sedinteSaptamana" }, { label: "Status", render: r => Demo.badge(r.status === "finalizat" ? "ok" : "warn", r.status === "finalizat" ? "Finalizat" : "Draft") },
      { label: "", cls: "r", render: () => Demo.icon("chevron-right", 16) }] });
  }

  function pipView(pv, pip, el) {
    pv.innerHTML = `<div class="card mb-16"><div class="card-body flex gap-16" style="flex-wrap:wrap"><div><div class="muted">PIP</div><h2>${esc(pip.nr)}</h2></div>
      <div><div class="muted">Data</div><strong>${Demo.fmtDate(pip.data)}</strong></div><div><div class="muted">Tip intervenție</div><strong>${esc(pip.tipInterventie)}</strong></div>
      <div><div class="muted">Ședințe / săpt.</div><strong>${pip.sedinteSaptamana}</strong></div>${Demo.badge(pip.status === "finalizat" ? "ok" : "warn", pip.status === "finalizat" ? "Finalizat" : "Draft")}
      <div class="right flex gap-8"><button class="btn btn-outline btn-sm" id="dpdf">${Demo.icon("download", 15)} PDF</button><button class="btn btn-outline btn-sm" id="dzip">${Demo.icon("download", 15)} ZIP</button></div></div></div>
      <div class="panel-head"><h2>Obiective FOP (${pip.fop.length})</h2><button class="btn btn-primary btn-sm" id="ai">${Demo.icon("sparkles", 15)} Generează FOP cu AI</button></div><div id="t"></div>`;
    pv.querySelector("#dpdf").onclick = () => Demo.simulate("Demo: PDF generat");
    pv.querySelector("#dzip").onclick = () => Demo.simulate("Demo: ZIP generat");
    Demo.table(pv.querySelector("#t"), { rows: pip.fop, empty: "Niciun FOP", onRow: o => { PS.pipView.fopId = o.id; PS.renderPip(el); }, columns: [
      { label: "Cat.", render: o => `<span class="badge">${o.categorie}</span>` }, { label: "Titlu", render: o => `<strong>${esc(o.titlu)}</strong>` }, { label: "Obiectiv", key: "obiectiv" },
      { label: "Sursa", render: o => Demo.badge(...SRC[o.sursa]) }, { label: "", cls: "r", render: () => Demo.icon("chevron-right", 16) }] });
    const ai = pv.querySelector("#ai");
    ai.onclick = () => {
      ai.disabled = true; ai.innerHTML = '<span class="spin"></span> Se generează…';
      setTimeout(() => {
        for (let k = 0; k < 2; k++) { const t = AI_POOL[aiN++ % AI_POOL.length], s = Date.now() + k;
          pip.fop.push({ id: "o" + s, categorie: t.categorie, titlu: t.titlu, obiectiv: t.obiectiv, sursa: "ai", fcd: { itemi: t.items.map((x, i) => ({ id: "i" + s + i, text: x, progres: "introdus", sesiuni: [10] })) } }); }
        Demo.toast("2 obiective FOP generate cu AI"); PS.renderDosar();
      }, 2000);
    };
  }

  function fcdView(pv, pip, fop, el) {
    const items = fop.fcd.itemi;
    pv.innerHTML = `<div class="card mb-16"><div class="card-body"><div class="flex gap-8" style="flex-wrap:wrap"><span class="badge">${fop.categorie}</span><h2>${esc(fop.titlu)}</h2>${Demo.badge(...SRC[fop.sursa])}
      <div class="right flex gap-8"><button class="btn btn-outline btn-sm" id="zip">${Demo.icon("download", 15)} Descarcă ZIP</button><button class="btn btn-primary btn-sm" id="fim">${Demo.icon("plus", 15)} FIMGP — sesiune nouă</button></div></div><p class="muted" style="margin:8px 0 0">${esc(fop.obiectiv)}</p></div></div>
      <div class="panel-head"><h2>FCD — itemi (${items.length})</h2></div><div id="t"></div>`;
    pv.querySelector("#zip").onclick = () => Demo.simulate("Demo: ZIP generat");
    pv.querySelector("#fim").onclick = () => sessionModal(items, el);
    Demo.table(pv.querySelector("#t"), { rows: items, empty: "Niciun item", columns: [
      { label: "Item", render: i => `<strong>${esc(i.text)}</strong>` }, { label: "Progres", render: i => Demo.badge(...PROG[i.progres]) },
      { label: "Sesiuni", render: spark }, { label: "Ultima", render: i => `<div style="min-width:110px"><b>${pct(i)}%</b><div class="progress"><span style="width:${pct(i)}%"></span></div></div>` }, { label: "Nr.", render: i => i.sesiuni.length + " ses." }] });
  }

  function sessionModal(items, el) {
    const st = Array(10).fill(0); // 0 unset, 1 plus, 2 minus
    const m = Demo.modal({ title: "FIMGP — sesiune nouă", foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-save>Salvează sesiunea</button>',
      body: `<div class="field"><label>Item</label><select class="select" id="it">${items.map((i, k) => `<option value="${k}">${esc(i.text)}</option>`).join("")}</select></div>
      <div class="muted" style="font-size:13px">Apasă pe fiecare încercare: + (corect) / − (incorect) / gol.</div><div class="trials">${st.map((_, i) => `<button class="trial" data-i="${i}">·</button>`).join("")}</div>
      <div class="flex gap-16"><div><div class="muted">Rezultat</div><div class="pct" id="pc">0%</div></div><div class="grow progress" style="flex:1"><span id="pb" style="width:0"></span></div></div>` });
    const upd = () => { const p = st.filter(x => x === 1).length * 10; m.el.querySelector("#pc").textContent = p + "%"; m.el.querySelector("#pb").style.width = p + "%"; return p; };
    m.el.querySelectorAll(".trial").forEach(b => b.onclick = () => { const i = +b.dataset.i; st[i] = (st[i] + 1) % 3; b.className = "trial " + ["", "plus", "minus"][st[i]]; b.textContent = ["·", "+", "−"][st[i]]; upd(); });
    m.el.querySelector("[data-save]").onclick = () => {
      const p = upd(), it = items[+m.el.querySelector("#it").value]; it.sesiuni.push(p);
      if (p >= 90 && it.progres === "masterat") it.progres = "generalizat"; else if (p >= 80 && it.progres === "introdus") it.progres = "masterat";
      m.close(); Demo.toast(`Demo: sesiune salvată (${p}%)`); PS.renderPip(el);
    };
  }
})();
