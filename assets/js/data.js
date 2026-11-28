/* SanoPsi Demo — date fictive. window.DEMO. "Azi" = DEMO.today (2026-11-28). Fără CNP real. */
(function () {
  const T = (arr, keys) => arr.map(r => Object.fromEntries(keys.map((k, i) => [k, r[i]])));
  const D = {};
  D.today = "2026-11-28";
  D.clinic = { nume: "Clinica Armonia Psy SRL", cui: "RO 41 208 733", adresa: "Str. Memorandumului 14, Cluj-Napoca", telefon: "0264 555 010", email: "contact@armonia-demo.ro", persoanaContact: "Elena Marinescu" };
  D.users = { manager: { nume: "Elena Marinescu", email: "elena.marinescu@armonia-demo.ro", rol: "Manager clinică" }, psihologId: "p1", asistentId: "a1" };
  D.cabinete = T([
    ["c1", "Cabinet Central", "Str. Memorandumului 14, Cluj-Napoca", "CJ-01", "RUP-10452", "activ"],
    ["c2", "Cabinet Mărăști", "Calea Dorobanților 92, Cluj-Napoca", "CJ-02", "RUP-10453", "activ"],
    ["c3", "Cabinet Florești", "Str. Eroilor 7, Florești", "CJ-03", "RUP-10458", "inactiv"]
  ], ["id", "nume", "adresa", "cod", "rup", "status"]);
  D.psihologi = T([
    ["p1", "Pop", "Andreea", "andreea.pop@armonia-demo.ro", "0740 111 201", "c1", "activ", "Psiholog clinician · Autism & ADHD", "09:00–15:00"],
    ["p2", "Rus", "Mihai", "mihai.rus@armonia-demo.ro", "0740 111 202", "c1", "activ", "Psihoterapeut copii", "10:00–18:00"],
    ["p3", "Câmpean", "Ioana", "ioana.campean@armonia-demo.ro", "0740 111 203", "c2", "activ", "Terapie ABA", "08:00–14:00"],
    ["p4", "Văduva", "Radu", "radu.vaduva@armonia-demo.ro", "0740 111 204", "c2", "activ", "Logoped & psiholog", null],
    ["p5", "Szabó", "Kinga", "kinga.szabo@armonia-demo.ro", "0740 111 205", "c1", "activ", "Psihologie clinică adulți", "12:00–19:00"],
    ["p6", "Moldovan", "Tudor", "tudor.moldovan@armonia-demo.ro", "0740 111 206", "c3", "inactiv", "Consiliere școlară", null]
  ], ["id", "nume", "prenume", "email", "telefon", "cabinetId", "status", "specializare", "programAzi"]);
  D.asistenti = T([
    ["a1", "Dobre", "Carmen", "carmen.dobre@armonia-demo.ro", "0740 222 301", "c1", "activ"],
    ["a2", "Neagu", "Sorin", "sorin.neagu@armonia-demo.ro", "0740 222 302", "c2", "activ"]
  ], ["id", "nume", "prenume", "email", "telefon", "cabinetId", "status"]);

  // pacienti: id, nume, prenume, dataNasterii, cabinetId, psihologIds, status, telefonParinte
  D.pacienti = T([
    ["pa1", "Munteanu", "David", "2018-03-14", "c1", ["p1"], "activ", "0741 300 001"],
    ["pa2", "Ardelean", "Sofia", "2017-09-02", "c1", ["p1", "p2"], "activ", "0741 300 002"],
    ["pa3", "Cristea", "Matei", "2019-11-28", "c1", ["p1"], "activ", "0741 300 003"],
    ["pa4", "Lazăr", "Ana-Maria", "2016-06-21", "c1", ["p1"], "activ", "0741 300 004"],
    ["pa5", "Toma", "Gabriel", "2020-01-30", "c1", ["p1"], "activ", "0741 300 005"],
    ["pa6", "Bălan", "Irina", "2015-12-05", "c1", ["p1"], "activ", "0741 300 006"],
    ["pa7", "Oprea", "Luca", "2018-08-17", "c1", ["p1"], "activ", "0741 300 007"],
    ["pa8", "Pașca", "Daria", "2019-04-09", "c1", ["p1"], "activ", "0741 300 008"],
    ["pa9", "Fărcaș", "Andrei", "2014-10-11", "c1", ["p1", "p5"], "activ", "0741 300 009"],
    ["pa10", "Rațiu", "Elena", "2021-02-19", "c1", ["p1"], "activ", "0741 300 010"],
    ["pa11", "Sabău", "Tudor", "2017-05-27", "c1", ["p1"], "activ", "0741 300 011"],
    ["pa12", "Vlad", "Maria", "2016-07-08", "c1", ["p1"], "inactiv", "0741 300 012"],
    ["pa13", "Hațegan", "Cosmin", "2018-02-23", "c1", ["p2"], "activ", "0741 300 013"],
    ["pa14", "Suciu", "Antonia", "2019-09-15", "c1", ["p2"], "activ", "0741 300 014"],
    ["pa15", "Nistor", "Alex", "2015-03-03", "c1", ["p2"], "activ", "0741 300 015"],
    ["pa16", "Man", "Teodora", "2020-06-12", "c2", ["p3"], "activ", "0741 300 016"],
    ["pa17", "Pintea", "Ștefan", "2012-11-28", "c2", ["p3"], "activ", "0741 300 017"],
    ["pa18", "Câmpan", "Bianca", "2017-01-16", "c2", ["p3"], "activ", "0741 300 018"],
    ["pa19", "Moga", "Rareș", "2018-10-04", "c2", ["p3", "p4"], "activ", "0741 300 019"],
    ["pa20", "Dan", "Larisa", "2016-04-25", "c2", ["p4"], "activ", "0741 300 020"],
    ["pa21", "Coroian", "Vlad", "2019-12-01", "c2", ["p4"], "activ", "0741 300 021"],
    ["pa22", "Iuga", "Sara", "2014-08-30", "c2", ["p4"], "inactiv", "0741 300 022"],
    ["pa23", "Rotar", "Paul", "1989-05-18", "c1", ["p5"], "activ", null],
    ["pa24", "Barbu", "Cristina", "1994-09-07", "c1", ["p5"], "activ", null],
    ["pa25", "Gherman", "Adrian", "1982-12-22", "c1", ["p5"], "activ", null],
    ["pa26", "Zaharia", "Mara", "1998-03-29", "c1", ["p5"], "activ", null],
    ["pa27", "Crișan", "Dragoș", "2013-07-14", "c1", ["p2"], "activ", "0741 300 027"],
    ["pa28", "Lupu", "Eva", "2020-10-10", "c2", ["p3"], "activ", "0741 300 028"],
    ["pa29", "Sima", "Noah", "2017-02-06", "c3", ["p6"], "inactiv", "0741 300 029"],
    ["pa30", "Ienciu", "Ioana", "2015-05-01", "c2", ["p4"], "activ", "0741 300 030"]
  ], ["id", "nume", "prenume", "dataNasterii", "cabinetId", "psihologIds", "status", "telefonParinte"]).map(p => (p.cnpMasked = "•••••••••••••", p));

  // fise de evaluare (valabilitate fixă 6 luni): id, pacientId, psihologId, nr, dataEvaluare, sursa
  D.fise = T([
    ["f1", "pa1", "p1", "FE-2026-001", "2026-10-05", "digital"], ["f2", "pa2", "p1", "FE-2026-002", "2026-06-10", "digital"],
    ["f3", "pa3", "p1", "FE-2026-003", "2026-05-20", "manual"], ["f4", "pa4", "p1", "FE-2026-004", "2026-09-01", "digital"],
    ["f6", "pa6", "p1", "FE-2026-006", "2026-04-15", "manual"], ["f7", "pa7", "p1", "FE-2026-007", "2026-11-03", "digital"],
    ["f8", "pa8", "p1", "FE-2026-008", "2026-06-02", "digital"], ["f9", "pa9", "p1", "FE-2026-009", "2026-08-12", "digital"],
    ["f10", "pa10", "p1", "FE-2026-010", "2026-10-20", "digital"], ["f12", "pa12", "p1", "FE-2026-012", "2026-03-10", "manual"],
    ["f13", "pa13", "p2", "FE-2026-013", "2026-09-18", "digital"], ["f14", "pa14", "p2", "FE-2026-014", "2026-05-29", "digital"],
    ["f15", "pa15", "p2", "FE-2026-015", "2026-07-07", "manual"], ["f16", "pa16", "p3", "FE-2026-016", "2026-11-10", "digital"],
    ["f17", "pa17", "p3", "FE-2026-017", "2026-06-11", "digital"], ["f18", "pa18", "p3", "FE-2026-018", "2026-02-02", "digital"],
    ["f20", "pa20", "p4", "FE-2026-020", "2026-08-25", "digital"], ["f23", "pa23", "p5", "FE-2026-023", "2026-10-14", "digital"],
    ["f24", "pa24", "p5", "FE-2026-024", "2026-06-05", "manual"], ["f27", "pa27", "p2", "FE-2026-027", "2026-09-30", "digital"]
  ], ["id", "pacientId", "psihologId", "nr", "dataEvaluare", "sursa"]);
  // scrisori medicale: id, pacientId, data, diagnostic, valabilitateLuni
  const dg = { a: "F84.0 Autism infantil", b: "F90.0 ADHD", c: "F80.1 Tulburare de limbaj expresiv", d: "F84.5 Sindrom Asperger", e: "F41.1 Anxietate generalizată" };
  D.scrisori = T([
    ["s1", "pa1", "2026-09-10", dg.a, 12], ["s2", "pa2", "2026-03-01", dg.b, 6], ["s3", "pa3", "2026-05-28", dg.a, 6],
    ["s4", "pa4", "2026-08-20", dg.c, 3], ["s6", "pa6", "2026-11-05", dg.d, 12], ["s7", "pa7", "2026-02-10", dg.a, 9],
    ["s8", "pa8", "2026-10-01", dg.c, 12], ["s9", "pa9", "2026-07-15", dg.b, 6], ["s10", "pa10", "2026-11-20", dg.a, 12],
    ["s11", "pa11", "2026-05-30", dg.b, 6], ["s13", "pa13", "2026-09-02", dg.a, 12], ["s14", "pa14", "2026-06-25", dg.c, 6],
    ["s16", "pa16", "2026-10-28", dg.a, 12], ["s17", "pa17", "2026-01-15", dg.d, 12], ["s20", "pa20", "2026-04-04", dg.b, 6],
    ["s23", "pa23", "2026-08-08", dg.e, 12], ["s24", "pa24", "2026-06-01", dg.e, 6]
  ], ["id", "pacientId", "data", "diagnostic", "valabilitateLuni"]);
  // teste: id, pacientId, tip, data, numar
  D.teste = T([
    ["t1", "pa1", "Raven", "2026-10-05", "T-0141"], ["t2", "pa1", "Portage", "2026-10-06", "T-0142"], ["t3", "pa2", "WISC-V", "2026-06-10", "T-0097"],
    ["t4", "pa3", "Portage", "2026-05-20", "T-0083"], ["t5", "pa4", "Conners", "2026-09-01", "T-0125"], ["t6", "pa6", "Ostilitate", "2026-04-15", "T-0061"],
    ["t7", "pa7", "Raven", "2026-11-03", "T-0150"], ["t8", "pa9", "WISC-V", "2026-08-12", "T-0118"], ["t9", "pa10", "Portage", "2026-10-20", "T-0146"],
    ["t10", "pa13", "Raven", "2026-09-18", "T-0129"], ["t11", "pa16", "Portage", "2026-11-10", "T-0152"], ["t12", "pa23", "Ostilitate", "2026-10-14", "T-0144"]
  ], ["id", "pacientId", "tip", "data", "numar"]);
  // prestări: id, pacientId, data, descriere, sedinte
  D.prestari = T([
    ["pr1", "pa1", "2026-11-25", "Terapie ABA individuală", 4], ["pr2", "pa1", "2026-11-18", "Terapie ABA individuală", 4], ["pr3", "pa2", "2026-11-24", "Intervenție logopedică", 2],
    ["pr4", "pa3", "2026-11-26", "Terapie ABA individuală", 3], ["pr5", "pa4", "2026-11-20", "Consiliere parentală", 1], ["pr6", "pa7", "2026-11-27", "Terapie ABA individuală", 5],
    ["pr7", "pa8", "2026-11-21", "Intervenție logopedică", 2], ["pr8", "pa9", "2026-11-19", "Psihoterapie copii", 2], ["pr9", "pa10", "2026-11-26", "Terapie ABA individuală", 4],
    ["pr10", "pa13", "2026-11-22", "Terapie ABA individuală", 3], ["pr11", "pa16", "2026-11-25", "Terapie ABA individuală", 4], ["pr12", "pa23", "2026-11-23", "Psihoterapie adulți", 1]
  ], ["id", "pacientId", "data", "descriere", "sedinte"]);

  // PIP / FOP / FCD
  const it = (id, text, progres, sesiuni) => ({ id, text, progres, sesiuni });
  const fop = (id, categorie, titlu, obiectiv, sursa, itemi) => ({ id, categorie, titlu, obiectiv, sursa, fcd: { itemi } });
  const pip = (id, pac, nr, data, tip, sed, status, fops) => ({ id, pacientId: pac, psihologId: "p1", nr, data, luna: "Noiembrie", tipInterventie: tip, sedinteSaptamana: sed, status, fop: fops });
  const cv = fop("o1", "A", "Contact vizual", "Menține contactul vizual 3 secunde la apelarea numelui", "ai", [
    it("i1", "Contact vizual la apelarea numelui", "introdus", [20, 30, 40]), it("i2", "Contact vizual în timpul cererii", "introdus", [10, 20])]);
  const im = fop("o2", "B", "Imitație", "Imită acțiuni motorii grosiere la comandă", "sablon", [
    it("i3", "Imitație motorie grosieră", "masterat", [60, 80, 90]), it("i4", "Imitație cu obiecte", "introdus", [30, 40, 50])]);
  const lm = fop("o3", "C", "Limbaj receptiv", "Răspunde la instrucțiuni simple într-un pas", "manual", [
    it("i5", "Execută instrucțiuni simple", "generalizat", [90, 100, 100]), it("i6", "Identifică obiecte comune", "masterat", [70, 85, 90])]);
  const cm = fop("o4", "D", "Comunicare funcțională", "Cere obiectele dorite folosind cuvinte sau imagini", "ai", [
    it("i7", "Cere obiecte prin PECS", "introdus", [25, 35]), it("i8", "Cere ajutorul", "introdus", [15, 30, 45])]);
  const au = fop("o5", "H", "Autonomie personală", "Se spală pe mâini cu ghidaj minim", "sablon", [
    it("i9", "Spălatul pe mâini", "masterat", [65, 80, 85]), it("i10", "Îmbrăcatul tricoului", "introdus", [20, 30])]);
  const so = fop("o6", "G", "Joc social", "Participă la joc alternativ cu un coleg", "manual", [
    it("i11", "Joc paralel", "masterat", [70, 80, 90]), it("i12", "Joc alternativ (rând)", "introdus", [25, 40, 50])]);
  D.pip = [
    pip("pip1", "pa1", "PIP-2026-101", "2026-11-03", "Terapie ABA intensivă", 4, "finalizat", [cv, im, lm]),
    pip("pip2", "pa2", "PIP-2026-102", "2026-11-04", "ABA + logopedie", 3, "finalizat", [lm, cm]),
    pip("pip3", "pa3", "PIP-2026-103", "2026-11-05", "Terapie ABA", 3, "draft", [cv, cm, au]),
    pip("pip4", "pa4", "PIP-2026-104", "2026-11-06", "Intervenție comportamentală", 2, "finalizat", [so, lm]),
    pip("pip5", "pa7", "PIP-2026-105", "2026-11-10", "Terapie ABA intensivă", 5, "draft", [im, cm, au]),
    pip("pip6", "pa8", "PIP-2026-106", "2026-11-11", "Logopedie + ABA", 2, "finalizat", [lm, so]),
    pip("pip7", "pa9", "PIP-2026-107", "2026-11-12", "Psihoterapie copii", 2, "draft", [so, au]),
    pip("pip8", "pa10", "PIP-2026-108", "2026-11-17", "Terapie ABA timpurie", 4, "draft", [cv, im, cm])
  ];
  D.transferuri = T([
    ["tr1", "p1", "p5", "2026-12-15", "2026-12-31", "planned", ["pa9", "pa6"]],
    ["tr2", "p3", "p4", "2026-11-20", "2026-12-05", "active", ["pa16", "pa18"]]
  ], ["id", "fromId", "toId", "start", "end", "status", "pacientIds"]);
  D.categoriiDb = [
    { key: "fise", label: "Fișe de evaluare" }, { key: "scrisori", label: "Scrisori medicale" }, { key: "teste", label: "Teste psihologice" },
    { key: "prestari", label: "Prestări" }, { key: "pip", label: "PIP / FOP" }
  ];
  window.DEMO = D;
})();
