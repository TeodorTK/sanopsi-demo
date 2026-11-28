/* Asistent contabil — Setări (Afișare) și Profil */
(function () {
  const E = Demo.esc, AS = window.AS, $ = AS.q, KEY = "sp-ui-scale";
  const SC = { mica: ["Mică", .9], normala: ["Normală", 1], mare: ["Mare", 1.12] };
  const get = () => Demo.scale.get();
  function renderScale() {
    const cur = get();
    $("#scale-cards").innerHTML = Object.entries(SC).map(([k, [l, z]]) => `<button class="scale-card ${k === cur ? "is-active" : ""}" data-s="${k}"><span class="aa" style="font-size:${Math.round(z * 24)}px">Aa</span><strong>${l}</strong><div class="muted" style="font-size:12.5px">${Math.round(z * 100)}%</div></button>`).join("");
    $("#scale-cards").querySelectorAll("[data-s]").forEach(b => b.onclick = () => { Demo.scale.set(b.dataset.s); renderScale(); Demo.toast("Demo: mărime interfață " + SC[b.dataset.s][0].toLowerCase()); });
  }

  const me = AS.me;
  function renderProf() {
    const rows = [["Nume", Demo.fullName(me)], ["Email", me.email], ["Telefon", me.telefon], ["Cabinet", AS.cabName()], ["Rol", "Asistent contabil"], ["Status", "Activ"]];
    $("#prof-body").innerHTML = `<div class="card" style="max-width:640px"><div class="card-head"><div class="flex gap-16"><span class="avatar lg">${Demo.initials(Demo.fullName(me))}</span><div><h2 style="font-size:19px">${E(Demo.fullName(me))}</h2><div class="muted">Asistent contabil · ${E(AS.cabName())}</div></div></div><button class="btn btn-outline" id="p-edit">${Demo.icon("edit")}Editează</button></div><div class="card-body">${rows.map(([k, v]) => `<div class="prof-row"><span class="k">${k}</span><span>${E(v)}</span></div>`).join("")}</div></div>`;
    $("#p-edit").onclick = unlock;
    AS.q("#sb-nm").textContent = Demo.fullName(me); AS.q("#sb-av").textContent = AS.q("#top-av").textContent = Demo.initials(Demo.fullName(me));
  }
  function unlock() {
    const m = Demo.modal({ title: "Confirmă identitatea", body: "", foot: "" }), body = m.el.querySelector(".modal-body");
    const s1 = () => { body.innerHTML = `<div class="stepper"><div class="step is-active" data-n="1">Parolă</div><div class="step" data-n="2">Cod</div></div><div class="field"><label>Parola contului</label><input class="input" type="password" id="u-pw" placeholder="••••••••"></div><div class="step-foot"><button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" id="u-n">Continuă</button></div><p class="muted" style="font-size:12.5px;margin:12px 0 0">În demo orice parolă funcționează.</p>`; body.querySelector("#u-n").onclick = s2; };
    const s2 = () => { body.innerHTML = `<div class="stepper"><div class="step is-done" data-n="1">Parolă</div><div class="step is-active" data-n="2">Cod</div></div><div class="field"><label>Cod din 6 cifre trimis pe email</label><input class="input otp" id="u-c" maxlength="6" inputmode="numeric" placeholder="······"></div><div class="step-foot"><button class="btn btn-outline" id="u-b">Înapoi</button><button class="btn btn-primary" id="u-n">Verifică</button></div><p class="muted" style="font-size:12.5px;margin:12px 0 0">În demo orice cod funcționează.</p>`; body.querySelector("#u-b").onclick = s1; body.querySelector("#u-n").onclick = s3; };
    const s3 = () => { const f = (k, l) => `<div class="field"><label>${l}</label><input class="input" data-f="${k}" value="${E(me[k])}"></div>`; body.innerHTML = f("prenume", "Prenume") + f("nume", "Nume") + f("email", "Email") + f("telefon", "Telefon") + `<div class="step-foot"><button class="btn btn-outline" data-close>Anulează</button><button class="btn btn-primary" id="u-s">Salvează</button></div>`;
      body.querySelector("#u-s").onclick = () => { body.querySelectorAll("[data-f]").forEach(i => me[i.dataset.f] = i.value.trim()); m.close(); renderProf(); Demo.toast("Demo: profil actualizat"); }; };
    s1();
  }
  AS.mods.push(() => { renderScale(); renderProf(); });
})();
