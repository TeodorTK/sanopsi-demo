/* SanoPsi Demo — window.Demo helpers (vanilla). Requires data.js (window.DEMO) loaded first.
 * API:
 *  Demo.esc(s) · fmtDate("YYYY-MM-DD")→"28.11.2026" · age(dob) · initials(name) · byId(list,id)
 *  Demo.pacientName(p) · psiholog(id) · cabinet(id) · asistent(id)   (return objects; names via pacientName/fullName)
 *  Demo.fullName(person)→"Prenume Nume" · Demo.pacient(id)
 *  Demo.validity(dateStr, months)→{tone:"ok|warn|danger",label,days} · validityMissing()→{tone:"danger",label:"Lipsă"}
 *  Demo.badge(tone,text)→html · Demo.icon(name,size=18)→svg html (fills [data-icon] in initShell)
 *  Demo.initShell({role:"manager|psiholog|asistent", defaultSection}) — banner into #demo-banner, section routing
 *     (.sb-link[data-section], [data-goto]), #sec=name hash, crumbs, mobile .sb-toggle; fires document "demo:section" {detail:{name}}
 *  Demo.show(name) · Demo.toast(msg,tone) · Demo.simulate(msg?) · Demo.modal({title,body,foot,wide})→{el,close}
 *  Demo.confirm(msg,okLabel)→Promise<bool> · Demo.drawer({title,body})→{el,close}
 *     (body/foot: html string or Node; elements with [data-close] close the dialog)
 *  Demo.table(container,{columns:[{key,label,render?(row),cls?}],rows,empty,onRow?(row)})
 *  Demo.filter(rows,query,fields[]) — diacritic-insensitive; fields may be keys or fn(row)→string
 *  Demo.tabs(container) — .tab[data-tab] ↔ [data-panel]; fires "demo:tab" {detail:{name,container}}
 *  Demo.alertsFor({psihologId?,cabinetId?})→{expired,expiring,missing,birthdays}; items {pacient,doc,tone,label}
 *  Demo.scale.get()/set(key)/apply(key) — UI size "mica|normala|mare" (body zoom .9/1/1.12), localStorage "sp-ui-scale"; applied in initShell
 *  Demo.counts(pacientId)→{fise,scrisori,teste,prestari,pip}
 */
(function () {
  const D = window.DEMO, Demo = {};
  const MS = 864e5;
  const ROLES = { manager: ["Manager", "manager.html"], psiholog: ["Psiholog", "psiholog.html"], asistent: ["Asistent", "asistent.html"] };
  const ROLE_LABEL = { manager: "Manager clinică", psiholog: "Psiholog", asistent: "Asistent contabil" };
  const pd = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  const pad = n => String(n).padStart(2, "0");
  const html = (x) => typeof x === "string" ? x : "";

  Demo.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  Demo.fmtDate = s => { if (!s) return "—"; const [y, m, d] = s.split("-"); return `${d}.${m}.${y}`; };
  Demo.age = dob => { const t = new Date(pd(D.today)), b = new Date(pd(dob)); let a = t.getUTCFullYear() - b.getUTCFullYear(); if (t.getUTCMonth() < b.getUTCMonth() || (t.getUTCMonth() === b.getUTCMonth() && t.getUTCDate() < b.getUTCDate())) a--; return a; };
  Demo.initials = n => String(n || "").trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase();
  Demo.byId = (list, id) => list.find(x => x.id === id);
  Demo.pacientName = p => p ? `${p.nume} ${p.prenume}` : "—";
  Demo.fullName = p => p ? `${p.prenume} ${p.nume}` : "—";
  Demo.pacient = id => Demo.byId(D.pacienti, id);
  Demo.psiholog = id => Demo.byId(D.psihologi, id);
  Demo.cabinet = id => Demo.byId(D.cabinete, id);
  Demo.asistent = id => Demo.byId(D.asistenti, id);

  Demo.validity = (dateStr, months) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    const exp = Date.UTC(y, m - 1 + months, d), days = Math.round((exp - pd(D.today)) / MS);
    const e = new Date(exp), until = `${pad(e.getUTCDate())}.${pad(e.getUTCMonth() + 1)}.${e.getUTCFullYear()}`;
    if (days < 0) return { tone: "danger", label: "Expirat", days, until };
    if (days < 30 || days < (months * 30.4) / 6) return { tone: "warn", label: `Expiră în ${days} ${days === 1 ? "zi" : "zile"}`, days, until };
    return { tone: "ok", label: `Valabil până la ${until}`, days, until };
  };
  Demo.validityMissing = () => ({ tone: "danger", label: "Lipsă" });
  Demo.badge = (tone, text) => `<span class="badge ${tone || ""}">${Demo.esc(text)}</span>`;

  const P = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>', building: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14c2 .8 3.5 2.7 3.5 6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/>',
    "user-plus": '<circle cx="10" cy="8" r="4"/><path d="M2.5 21c0-4 3.5-7 7.5-7s5 1 6 2"/><path d="M19 14v6M16 17h6"/>', brain: '<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 006 1V5a3 3 0 00-3-1zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-6 1"/>',
    file: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/>', "file-text": '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    folder: '<path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>', database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.300 8-3v-13M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>',
    bell: '<path d="M6 17V11a6 6 0 0112 0v6l2 2H4z"/><path d="M10 21h4"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.500 6.500l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.500l4.500 4.500L19 7"/>',
    "chevron-right": '<path d="M9 6l6 6-6 6"/>', "chevron-left": '<path d="M15 6l-6 6 6 6"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>', gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8S9 8 8.500 5.500 12 3.500 12 8zm0 0s3 0 3.500-2.500S12 3.500 12 8z"/>',
    swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>', sparkles: '<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.8 2.200L22 19l-2.200.8L19 22l-.8-2.200L16 19l2.200-.8z"/>',
    logout: '<path d="M9 4H5a2 2 0 00-2 2v12a2 2 0 002 2h4M16 8l4 4-4 4M20 12H9"/>', filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>', chart: '<path d="M4 20V4M4 20h16M8 16v-4M13 16V8M18 16v-7"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h6"/>', layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 115 .5c0 1.500-2.500 2-2.500 3.500M12 17v.01"/>'
  };
  Demo.icon = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.help}</svg>`;

  // ---------- Shell ----------
  Demo.show = name => {
    const sec = document.getElementById("sec-" + name);
    if (!sec) return;
    document.querySelectorAll(".sec").forEach(s => s.classList.toggle("is-active", s === sec));
    document.querySelectorAll(".sb-link[data-section]").forEach(l => l.classList.toggle("is-active", l.dataset.section === name));
    const link = document.querySelector(`.sb-link[data-section="${name}"]`);
    const title = sec.dataset.title || (link ? link.textContent.trim() : name);
    const cr = document.querySelector(".crumbs");
    if (cr) cr.innerHTML = `${Demo.esc(ROLE_LABEL[Demo._role] || "")} › <strong>${Demo.esc(title)}</strong>`;
    if (location.hash !== "#sec=" + name) history.replaceState(null, "", "#sec=" + name);
    document.body.classList.remove("sb-open");
    window.scrollTo(0, 0);
    document.dispatchEvent(new CustomEvent("demo:section", { detail: { name } }));
  };
  const ZOOM = { mica: .9, normala: 1, mare: 1.12 };
  Demo.scale = {
    get() { try { const v = localStorage.getItem("sp-ui-scale"); return ZOOM[v] ? v : "normala"; } catch (e) { return "normala"; } },
    apply(k) { const z = ZOOM[k] || 1; document.body.style.zoom = z === 1 ? "" : z; },
    set(k) { if (!ZOOM[k]) k = "normala"; try { localStorage.setItem("sp-ui-scale", k); } catch (e) { /* ignore */ } Demo.scale.apply(k); }
  };
  Demo.initShell = ({ role, defaultSection } = {}) => {
    Demo._role = role;
    Demo.scale.apply(Demo.scale.get());
    const b = document.getElementById("demo-banner");
    if (b) b.outerHTML = `<div class="demo-banner" id="demo-banner"><span class="db-title">Mod demo · date fictive</span><a href="index.html">← Prezentare</a><span class="db-switch">${Object.entries(ROLES).map(([k, [l, h]]) => `<a href="${h}" class="${k === role ? "is-current" : ""}">${l}</a>`).join("")}</span></div>`;
    document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = Demo.icon(el.dataset.icon, +el.dataset.size || 18); });
    document.addEventListener("click", e => {
      const t = e.target.closest(".sb-link[data-section],[data-goto]");
      if (t) { e.preventDefault(); Demo.show(t.dataset.section || t.dataset.goto); }
      if (e.target.closest(".sb-toggle")) document.body.classList.toggle("sb-open");
      if (e.target.closest(".sb-overlay")) document.body.classList.remove("sb-open");
    });
    if (!document.querySelector(".sb-overlay")) document.body.insertAdjacentHTML("beforeend", '<div class="sb-overlay"></div>');
    const fromHash = (location.hash.match(/sec=([\w-]+)/) || [])[1];
    const first = document.querySelector(".sb-link[data-section]");
    Demo.show([fromHash, defaultSection, first && first.dataset.section].find(n => n && document.getElementById("sec-" + n)));
    window.addEventListener("hashchange", () => { const n = (location.hash.match(/sec=([\w-]+)/) || [])[1]; if (n) Demo.show(n); });
  };

  // ---------- Toast / modal / drawer ----------
  Demo.toast = (msg, tone = "ok") => {
    let st = document.querySelector(".toast-stack");
    if (!st) { st = document.createElement("div"); st.className = "toast-stack"; document.body.appendChild(st); }
    const t = document.createElement("div"); t.className = "toast " + tone; t.textContent = msg; st.appendChild(t);
    setTimeout(() => { t.remove(); }, 3200);
  };
  Demo.simulate = msg => Demo.toast(msg || "Demo: acțiune simulată");
  const fill = (el, c) => { if (c instanceof Node) el.appendChild(c); else el.innerHTML = c || ""; };
  function overlay(cls, panelCls, headTitle, body, foot) {
    const ov = document.createElement("div"); ov.className = cls;
    ov.innerHTML = `<div class="${panelCls}" role="dialog" aria-modal="true"><div class="${cls.replace("-overlay", "")}-head"><h3>${Demo.esc(headTitle)}</h3><button class="btn-icon" data-close aria-label="Închide">${Demo.icon("x")}</button></div><div class="${cls.replace("-overlay", "")}-body"></div>${foot !== undefined ? '<div class="modal-foot"></div>' : ""}</div>`;
    fill(ov.querySelector("[class$=-body]"), body);
    if (foot !== undefined) fill(ov.querySelector(".modal-foot"), foot);
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add("is-open"));
    const close = () => { document.removeEventListener("keydown", onKey); ov.classList.remove("is-open"); setTimeout(() => ov.remove(), 220); };
    const onKey = e => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    ov.addEventListener("click", e => { if (e.target === ov || e.target.closest("[data-close]")) close(); });
    return { el: ov.firstElementChild, overlay: ov, close };
  }
  Demo.modal = ({ title, body, foot, wide } = {}) => {
    const m = overlay("modal-overlay", "modal" + (wide ? " wide" : ""), title, body, foot === undefined ? "" : foot);
    if (foot === "") m.el.querySelector(".modal-foot").remove();
    return m;
  };
  Demo.drawer = ({ title, body } = {}) => overlay("drawer-overlay", "drawer", title, body);
  Demo.confirm = (msg, okLabel = "Confirmă") => new Promise(res => {
    let done = false;
    const m = Demo.modal({ title: "Confirmare", body: `<p style="margin:0">${Demo.esc(msg)}</p>`, foot: `<button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" data-ok>${Demo.esc(okLabel)}</button>` });
    m.el.querySelector("[data-ok]").onclick = () => { done = true; res(true); m.close(); };
    m.overlay.addEventListener("click", () => setTimeout(() => { if (!done) { done = true; res(false); } }, 0));
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { document.removeEventListener("keydown", k); if (!done) { done = true; res(false); } } });
  });

  // ---------- Tables / filter / tabs ----------
  const norm = s => String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  Demo.filter = (rows, query, fields) => {
    const q = norm(query).trim(); if (!q) return rows;
    return rows.filter(r => norm(fields.map(f => typeof f === "function" ? f(r) : r[f]).join(" ")).includes(q));
  };
  Demo.table = (container, { columns, rows, empty = "Niciun rezultat", onRow } = {}) => {
    if (!rows || !rows.length) { container.innerHTML = `<div class="table-wrap"><div class="empty">${Demo.icon("search", 28)}<p>${Demo.esc(empty)}</p></div></div>`; return; }
    const th = columns.map(c => `<th class="${c.cls || ""}">${Demo.esc(c.label)}</th>`).join("");
    const body = rows.map((r, i) => `<tr data-i="${i}" class="${onRow ? "is-click" : ""}">${columns.map(c => `<td class="${c.cls || ""}">${c.render ? c.render(r) : Demo.esc(r[c.key])}</td>`).join("")}</tr>`).join("");
    container.innerHTML = `<div class="table-wrap"><table class="tbl"><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>`;
    if (onRow) container.querySelectorAll("tbody tr").forEach(tr => tr.addEventListener("click", e => { if (!e.target.closest("button,a,input")) onRow(rows[+tr.dataset.i]); }));
  };
  Demo.tabs = container => {
    const tabs = container.querySelectorAll(".tab[data-tab]"), panels = container.querySelectorAll("[data-panel]");
    const set = name => {
      tabs.forEach(t => t.classList.toggle("is-active", t.dataset.tab === name));
      panels.forEach(p => p.classList.toggle("hide", p.dataset.panel !== name));
      container.dispatchEvent(new CustomEvent("demo:tab", { bubbles: true, detail: { name, container } }));
    };
    tabs.forEach(t => t.addEventListener("click", () => set(t.dataset.tab)));
    const a = container.querySelector(".tab.is-active[data-tab]") || tabs[0]; if (a) set(a.dataset.tab);
  };

  // ---------- Domain helpers ----------
  const latest = (list, id) => list.filter(x => x.pacientId === id).sort((a, b) => (b.dataEvaluare || b.data).localeCompare(a.dataEvaluare || a.data))[0];
  Demo.alertsFor = ({ psihologId, cabinetId } = {}) => {
    const out = { expired: [], expiring: [], missing: [], birthdays: [] };
    D.pacienti.filter(p => p.status === "activ" && (!psihologId || p.psihologIds.includes(psihologId)) && (!cabinetId || p.cabinetId === cabinetId)).forEach(p => {
      [["Fișă de evaluare", D.fise, f => Demo.validity(f.dataEvaluare, 6)], ["Scrisoare medicală", D.scrisori, s => Demo.validity(s.data, s.valabilitateLuni)]].forEach(([doc, list, fn]) => {
        const d = latest(list, p.id), v = d ? fn(d) : Demo.validityMissing();
        const item = { pacient: p, doc, tone: v.tone, label: v.label };
        if (!d) out.missing.push(item); else if (v.tone === "danger") out.expired.push(item); else if (v.tone === "warn") out.expiring.push(item);
      });
      if (p.dataNasterii.slice(5) === D.today.slice(5)) out.birthdays.push({ pacient: p, doc: "Zi de naștere", tone: "ok", label: `Împlinește ${Demo.age(p.dataNasterii)} ani` });
    });
    return out;
  };
  Demo.counts = id => ({ fise: D.fise.filter(x => x.pacientId === id).length, scrisori: D.scrisori.filter(x => x.pacientId === id).length, teste: D.teste.filter(x => x.pacientId === id).length, prestari: D.prestari.filter(x => x.pacientId === id).length, pip: D.pip.filter(x => x.pacientId === id).length });

  window.Demo = Demo;
})();
