/* Asistent contabil — nucleu: stare, Pacienți (listă + modale) + antet dosar. Extins de asistent-*.js */
(function () {
  const D = window.DEMO, E = Demo.esc;
  const AS = window.AS = { mods: [], me: Demo.asistent(D.users.asistentId) };
  AS.cab = AS.me.cabinetId;
  AS.q = (s, r) => (r || document).querySelector(s);
  AS.pacs = () => D.pacienti.filter(p => p.cabinetId === AS.cab);
  AS.psihs = () => D.psihologi.filter(p => p.cabinetId === AS.cab);
  AS.chips = p => `<div class="chips">${p.psihologIds.map(id => `<span class="badge">${E(Demo.fullName(Demo.psiholog(id)))}</span>`).join("") || '<span class="muted">—</span>'}</div>`;
  AS.stBadge = s => Demo.badge(s === "activ" ? "ok" : "muted", s === "activ" ? "Activ" : "Inactiv");
  AS.lastDoc = pid => {
    const all = [];
    D.prestari.forEach(d => d.pacientId === pid && all.push(["Prestări", d.data]));
    D.scrisori.forEach(d => d.pacientId === pid && all.push(["Scrisoare medicală", d.data]));
    D.fise.forEach(d => d.pacientId === pid && all.push(["Fișă de evaluare", d.dataEvaluare]));
    D.teste.forEach(d => d.pacientId === pid && all.push(["Test " + d.tip, d.data]));
    D.pip.forEach(d => d.pacientId === pid && all.push(["PIP", d.data]));
    return all.sort((a, b) => b[1].localeCompare(a[1]))[0];
  };
  AS.picker = (sel, withSearch) => `${withSearch ? '<label class="search" style="max-width:none"><span>' + Demo.icon("search", 16) + '</span><input data-pick-q placeholder="Caută psiholog..."></label>' : ""}<div class="pick">${AS.psihs().map(p => `<label data-n="${E(Demo.fullName(p))}"><input type="checkbox" value="${p.id}" ${sel.includes(p.id) ? "checked" : ""}> <span>${E(Demo.fullName(p))}<br><small class="muted">${E(p.specializare)}</small></span></label>`).join("")}</div>`;
  AS.picked = el => [...el.querySelectorAll('.pick input:checked')].map(i => i.value);
  AS.bindPick = el => { const q = el.querySelector("[data-pick-q]"); if (q) q.oninput = () => el.querySelectorAll(".pick label").forEach(l => l.classList.toggle("hide", !Demo.filter([{ n: l.dataset.n }], q.value, ["n"]).length)); };

  // ---------- Listă pacienți ----------
  function renderList() {
    const qv = AS.q("#pac-q").value, ps = AS.q("#pac-ps").value, st = AS.q("#pac-st").value;
    let rows = AS.pacs().filter(p => (!ps || p.psihologIds.includes(ps)) && (!st || p.status === st));
    rows = Demo.filter(rows, qv, [Demo.pacientName, Demo.fullName]);
    AS.q("#pac-sub").textContent = `${rows.length} pacienți · ${AS.cabName()}`;
    Demo.table(AS.q("#pac-table"), {
      rows, empty: "Niciun pacient găsit", onRow: p => AS.openDosar(p.id),
      columns: [
        { label: "Nume", render: p => `<div class="cell-name"><span class="avatar sm">${Demo.initials(Demo.fullName(p))}</span>${E(Demo.pacientName(p))}</div>` },
        { label: "Vârstă", render: p => Demo.age(p.dataNasterii) + " ani" },
        { label: "Psihologi", render: AS.chips },
        { label: "Ultimul document", render: p => { const l = AS.lastDoc(p.id); return l ? `${E(l[0])}<br><small class="muted">${Demo.fmtDate(l[1])}</small>` : '<span class="muted">—</span>'; } },
        { label: "Status", render: p => AS.stBadge(p.status) },
        { label: "", cls: "r", render: p => `<button class="btn-icon" data-menu="${p.id}" aria-label="Acțiuni" style="font-size:20px;font-weight:700">⋮</button>` }
      ]
    });
    AS.q("#pac-table").querySelectorAll("[data-menu]").forEach(b => b.onclick = () => rowMenu(Demo.pacient(b.dataset.menu)));
  }
  AS.cabName = () => Demo.cabinet(AS.cab).nume;
  AS.renderList = renderList;

  function rowMenu(p) {
    const m = Demo.modal({ title: Demo.pacientName(p), body: `<div class="list"><button class="btn btn-outline w-100" data-a="as">${Demo.icon("user-plus")}Atribuie psiholog</button><button class="btn btn-outline w-100 mt-16" data-a="st">${Demo.icon("swap")}Schimbă status</button></div>` });
    m.el.querySelector('[data-a="as"]').onclick = () => { m.close(); assignModal(p); };
    m.el.querySelector('[data-a="st"]').onclick = () => { m.close(); statusModal(p); };
  }
  function assignModal(p) {
    const m = Demo.modal({ title: "Atribuie psiholog · " + Demo.pacientName(p), body: AS.picker(p.psihologIds, true), foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-ok>Salvează</button>' });
    AS.bindPick(m.el);
    m.el.querySelector("[data-ok]").onclick = () => { p.psihologIds = AS.picked(m.el); m.close(); renderList(); Demo.toast("Demo: psihologi actualizați"); };
  }
  function statusModal(p) {
    const m = Demo.modal({ title: "Schimbă status", body: `<div class="field"><label>Status pentru ${E(Demo.pacientName(p))}</label><select class="select" id="st-sel"><option value="activ">Activ</option><option value="inactiv">Inactiv</option></select></div>`, foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-ok>Salvează</button>' });
    m.el.querySelector("#st-sel").value = p.status;
    m.el.querySelector("[data-ok]").onclick = () => { p.status = m.el.querySelector("#st-sel").value; m.close(); renderList(); Demo.toast("Demo: status actualizat"); };
  }
  function newModal() {
    const f = (id, l, t = "text", ph = "") => `<div class="field"><label>${l}</label><input class="input" id="${id}" type="${t}" placeholder="${ph}"></div>`;
    const m = Demo.modal({ wide: true, title: "Pacient nou", body: `<div class="two-col"><div><h3 style="font-size:15px;margin-bottom:12px">Date pacient</h3>${f("n-nume", "Nume")}${f("n-pre", "Prenume")}${f("n-dob", "Data nașterii", "date")}${f("n-cnp", "CNP", "text", "•••••••••••••")}${f("n-tel", "Telefon părinte", "text", "07xx xxx xxx")}</div><div><h3 style="font-size:15px;margin-bottom:12px">Atribuie psihologi</h3>${AS.picker([], true)}</div></div>`, foot: '<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-ok>Adaugă pacient</button>' });
    AS.bindPick(m.el);
    m.el.querySelector("[data-ok]").onclick = () => {
      const v = id => m.el.querySelector("#" + id).value.trim();
      if (!v("n-nume") || !v("n-pre") || !v("n-dob")) return Demo.toast("Completează nume, prenume și data nașterii", "warn");
      D.pacienti.push({ id: "pa" + (D.pacienti.length + 1), nume: v("n-nume"), prenume: v("n-pre"), dataNasterii: v("n-dob"), cabinetId: AS.cab, psihologIds: AS.picked(m.el), status: "activ", telefonParinte: v("n-tel") || null, cnpMasked: "•••••••••••••" });
      m.close(); renderList(); Demo.toast("Demo: pacient adăugat");
    };
  }

  // ---------- Dosar ----------
  AS.dosarId = null;
  AS.openDosar = (pid, tab) => {
    const p = Demo.pacient(pid); if (!p) return;
    AS.dosarId = pid; tab = tab || AS.dosarTab || "prestari";
    const c = Demo.counts(pid), host = AS.q("#pac-dosar");
    const TABS = [["prestari", "Prestări", c.prestari], ["scrisoare", "Scrisoare medicală", c.scrisori], ["fisa", "Fișă de evaluare", c.fise], ["teste", "Teste", c.teste], ["pip", "PIP", c.pip]];
    host.innerHTML = `<button class="btn btn-ghost back" id="d-back">${Demo.icon("chevron-left")}Toți pacienții</button>
      <div class="dosar-band"><span class="avatar lg">${Demo.initials(Demo.fullName(p))}</span><div class="grow"><h1>${E(Demo.fullName(p))}</h1>
      <div class="meta"><span>${Demo.age(p.dataNasterii)} ani</span><span>${E(Demo.cabinet(p.cabinetId).nume)}</span><span>CNP ${p.cnpMasked.slice(0, 3)}•••</span><span>Psihologi: ${E(p.psihologIds.map(i => Demo.fullName(Demo.psiholog(i))).join(", ") || "—")}</span></div></div>${AS.stBadge(p.status)}</div>
      <div id="d-tabs"><div class="tabs">${TABS.map(t => `<button class="tab ${t[0] === tab ? "is-active" : ""}" data-tab="${t[0]}">${t[1]}<span class="count">${t[2]}</span></button>`).join("")}</div>
      ${TABS.map(t => `<div data-panel="${t[0]}" class="ws"></div>`).join("")}</div>`;
    AS.q("#d-back").onclick = () => { AS.q("#pac-dosar").classList.add("hide"); AS.q("#pac-list").classList.remove("hide"); AS.dosarId = null; renderList(); };
    const tabs = AS.q("#d-tabs");
    tabs.addEventListener("demo:tab", e => { AS.dosarTab = e.detail.name; const w = tabs.querySelector(`[data-panel="${e.detail.name}"]`); if (!w.dataset.r) { w.dataset.r = 1; } AS.renderWs(w, pid, e.detail.name); });
    Demo.tabs(tabs);
    AS.q("#pac-list").classList.add("hide"); host.classList.remove("hide");
  };

  AS.mods.push(() => {
    AS.q("#sb-nm").textContent = Demo.fullName(AS.me);
    AS.q("#sb-av").textContent = AS.q("#top-av").textContent = Demo.initials(Demo.fullName(AS.me));
    const sel = AS.q("#pac-ps"); sel.innerHTML = '<option value="">Toți psihologii</option>' + AS.psihs().map(p => `<option value="${p.id}">${E(Demo.fullName(p))}</option>`).join("");
    ["#pac-q", "#pac-ps", "#pac-st"].forEach(s => AS.q(s).addEventListener("input", renderList));
    AS.q("#pac-new").onclick = newModal;
    renderList();
  });
  document.addEventListener("DOMContentLoaded", () => {
    AS.mods.forEach(f => f());
    Demo.initShell({ role: "asistent", defaultSection: "pacienti" });
  });
})();
