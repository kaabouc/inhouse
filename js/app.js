/* INhouse : logique commune + une fonction par page (voir PAGES en bas). */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Stockage local ---------- */
const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem("inhouse." + cle)) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, v) => { try { localStorage.setItem("inhouse." + cle, JSON.stringify(v)); return true; } catch { return false; } };
const mesAnnonces = () => lire("annonces", []);
const toutes = () => [...mesAnnonces(), ...EXEMPLES].sort((a, b) => b.date - a.date);
const trouver = id => toutes().find(a => a.id === id);

/* ---------- Langue ---------- */
let langue = lire("langue", "fr") === "ar" ? "ar" : "fr";
const t = (cle, v = {}) => (TEXTES[langue][cle] ?? TEXTES.fr[cle] ?? cle).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const nom = o => o[langue];
const texte = v => (v && typeof v === "object" ? v[langue] : v) || "";
const nb = n => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

function traduirePage() {
  document.documentElement.lang = langue;
  document.documentElement.dir = langue === "ar" ? "rtl" : "ltr";
  $$("[data-i18n]").forEach(el => {
    el.dataset.fr ??= el.textContent;
    el.textContent = langue === "ar" ? TEXTES.ar[el.dataset.i18n] ?? el.dataset.fr : el.dataset.fr;
  });
  $$("[data-i18n-ph]").forEach(el => {
    el.dataset.frPh ??= el.placeholder;
    el.placeholder = langue === "ar" ? TEXTES.ar[el.dataset.i18nPh] : el.dataset.frPh;
  });
}

/* ---------- En-tête, navigation, pied ---------- */
const ICONES = {
  accueil: '<path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z"/>',
  annonces: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  publier: '<path d="M12 4v16M4 12h16"/>',
  profil: '<circle cx="12" cy="8" r="4.5"/><path d="M3 21c1-5 5-7 9-7s8 2 9 7"/>',
};
const LIENS = { accueil: "index.html", annonces: "annonces.html", publier: "publier.html", profil: "profil.html" };

function basculerMenu(ouvert = !$("#menu").classList.contains("ouvert")) {
  $("#menu").classList.toggle("ouvert", ouvert);
  $(".ouvrir").setAttribute("aria-expanded", ouvert);
}
document.addEventListener("click", e => { if (!e.target.closest("#entete")) basculerMenu(false); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && $("#menu").classList.contains("ouvert")) { basculerMenu(false); $(".ouvrir").focus(); }
});

function cadre() {
  const page = document.body.dataset.page;
  const liens = icone => Object.entries(LIENS).map(([k, h]) =>
    `<a href="${h}"${k === page ? ' aria-current="page"' : ""}>${icone ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[k]}</svg>` : ""}${t(k)}</a>`).join("");
  $("#entete").innerHTML = `<div class="boite"><a class="logo" href="index.html" aria-label="INhouse"><b>IN</b>house</a>
    <nav class="liens" id="menu" aria-label="${t("menu")}">${liens(false)}</nav>
    <button class="langue" type="button" lang="${langue === "fr" ? "ar" : "fr"}" aria-label="${t("langue_aria")}">${t("langue")}</button>
    <button class="ouvrir" type="button" aria-expanded="false" aria-controls="menu" aria-label="${t("menu")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-menu" d="M3 6h18M3 12h18M3 18h18"/><path class="i-croix" d="M5 5l14 14M19 5 5 19"/></svg></button></div>`;
  $(".ouvrir").onclick = () => basculerMenu();
  $("#barre").innerHTML = liens(true);
  $("#pied").innerHTML = `<div class="boite"><p>${t("pied")}</p></div>`;
  $(".langue").onclick = () => { langue = langue === "fr" ? "ar" : "fr"; ecrire("langue", langue); afficher(); $(".langue").focus(); };
}

/* ---------- Éléments d'annonce ---------- */
const svgArt = art => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="600" height="600" stroke="#141414" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ART[art] || ""}</svg>`;
const prixTexte = a => a.type === "don" ? t("gratuit") : a.type === "recyclage" ? t("a_recycler") : t(a.type === "location" ? "dh_jour" : "dh", { n: nb(a.prix) });
const visuel = a => `<div class="visuel" style="--teinte:${a.fond || "#FFE03D"}">${a.photo ? `<img src="${esc(a.photo)}" alt="${esc(texte(a.titre))}">` : svgArt(a.art)}<span class="tag t-${a.type}">${nom(TYPES[a.type])}</span></div>`;
const lienObjet = a => `objet.html?id=${encodeURIComponent(a.id)}`;
const carte = a => `<a class="carte" href="${lienObjet(a)}">${visuel(a)}<div class="infos"><span class="prix">${prixTexte(a)}</span><h3 dir="auto">${esc(texte(a.titre))}</h3><span class="lieu">${nom(QUARTIERS[a.quartier])}</span></div></a>`;

function options(sel, source, premier) {
  const v = sel.value;
  sel.innerHTML = `<option value="">${premier}</option>` + Object.entries(source).map(([k, o]) => `<option value="${k}">${nom(o)}</option>`).join("");
  sel.value = v;
}

/* ---------- Objets interdits (filtre par mots-clés, volontairement simple) ---------- */
const INTERDITS = [
  "medicaments?", "doliprane", "paracetamol", "antibiotiques?", "insuline", "ibuprofene", "somniferes?",
  "aliments?", "alimentaires?", "nourriture", "viande", "poulet", "fromage", "yaourts?", "farine", "lait en poudre", "huile d'(?:olive|argan)", "biere", "alcool",
  "produits? dangereux", "produits? chimiques?", "pesticides?", "insecticides?", "acide", "petards?", "feux? d'artifice", "explosifs?", "butane", "bouteilles? de gaz", "javel", "mercure", "drogues?", "cannabis",
  "armes?", "fusils?", "pistolets?(?! a (?:colle|peinture|eau))", "revolvers?", "munitions?", "grenades?", "poignards?", "machettes?",
  "دواء", "أدوية", "طعام", "أغذية", "مواد غذائية", "لحم", "دجاج", "زيت الزيتون", "خمر", "مبيد", "مبيدات", "مواد خطيرة", "مواد كيميائية", "متفجرات", "مفرقعات", "قنينة غاز", "مخدرات",
  "سلاح", "أسلحة", "مسدس", "بندقية", "ذخيرة", "خنجر",
];
const simplifier = s => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/œ/g, "oe").replace(/’/g, "'").replace(/\s+/g, " ");
const REGEX_INTERDITS = new RegExp(`(?<!\\p{L})(?:[وبل]?ال|لل|[وبل])?(${INTERDITS.map(simplifier).join("|")})(?!\\p{L})`, "u");
const motInterdit = s => simplifier(s).match(REGEX_INTERDITS)?.[1];

/* ---------- IA simulée : prix conseillé ---------- */
function prixConseille(cat, etat, type) {
  if (!CATEGORIES[cat] || !ETATS[etat]) return null;
  const coef = ETATS[etat].coef * (type === "location" ? 0.08 : 1);
  return CATEGORIES[cat].prix.map(p => Math.max(5, Math.round(p * coef / 5) * 5)).map((p, i, r) => i && p <= r[0] ? r[0] + 5 : p);
}

/* ---------- IA simulée : visuel « Booster » ---------- */
const chargerImage = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });

/* Ouvert par double-clic, le navigateur interdit d'exporter une affiche contenant un fichier image :
   pour les exemples, on charge donc la copie intégrée images/<nom>.js. */
const PHOTOS = {};
const sourcePhoto = a => !a.photo || a.photo.startsWith("data:") || PHOTOS[a.art] ? Promise.resolve(PHOTOS[a.art] || a.photo)
  : new Promise((ok, ko) => { const s = document.createElement("script"); s.src = `images/${a.art}.js`; s.onload = () => ok(PHOTOS[a.art]); s.onerror = ko; document.head.append(s); });

async function dessinerAffiche(cv, a) {
  const L = 1080, H = 1350, c = cv.getContext("2d"), ar = langue === "ar";
  cv.width = L; cv.height = H;
  const titre = texte(a.titre), police = /[\u0600-\u06FF]/.test(titre) || ar ? "Lalezar, Anton" : "Anton, Lalezar";
  await Promise.allSettled([document.fonts.load("80px Anton", "INhouse"), document.fonts.load("80px Lalezar", "سلام")]);
  const img = await chargerImage(await sourcePhoto(a) || "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgArt(a.art)));
  const ecrireTexte = (s, x, y, taille, max, couleur, align = "center") => {
    c.textAlign = align; c.textBaseline = "middle"; c.fillStyle = couleur; c.direction = ar ? "rtl" : "ltr";
    do c.font = `${taille}px ${police}, sans-serif`; while (c.measureText(s).width > max && (taille -= 4) > 34);
    c.fillText(s, x, y, max);
  };
  const x0 = ar ? L - 80 : 80, x1 = ar ? 80 : L - 80, debut = ar ? "right" : "left", fin = ar ? "left" : "right";
  c.fillStyle = "#fff"; c.fillRect(0, 0, L, H);
  const P = { x: 80, y: 80, l: 920, h: 780 };
  c.save(); c.beginPath(); c.roundRect(P.x, P.y, P.l, P.h, 32); c.clip();
  c.fillStyle = "#EEF0FD"; c.fillRect(P.x, P.y, P.l, P.h);
  const e = a.photo ? Math.max(P.l / img.width, P.h / img.height) : P.h * .8 / img.height;
  c.drawImage(img, P.x + (P.l - img.width * e) / 2, P.y + (P.h - img.height * e) / 2, img.width * e, img.height * e);
  c.restore();
  ecrireTexte(titre, x0, 945, 84, 920, "#141414", debut);
  ecrireTexte(prixTexte(a), x0, 1062, 84, 540, "#2430C9", debut);
  ecrireTexte(nom(QUARTIERS[a.quartier]), x1, 1062, 50, 340, "#5C5C66", fin);
  c.fillStyle = "#2430C9"; c.fillRect(0, 1170, L, H - 1170);
  ecrireTexte(ar ? "ما ترميهاش. إنهاوسيها." : "Jette pas. INhouse-le.", L / 2, 1262, 80, 920, "#fff");
}

/* ---------- Formulaires ---------- */
function erreur(id, cle, vars) {
  const el = $("#" + id), zone = $("#err-" + id);
  zone.dataset.cle = cle || ""; zone._vars = vars; zone.textContent = cle ? t(cle, vars) : "";
  if (el) { cle ? el.setAttribute("aria-invalid", "true") : el.removeAttribute("aria-invalid"); el.setAttribute("aria-describedby", "err-" + id); }
  return !cle;
}
const retraduireErreurs = () => $$(".erreur[data-cle]").forEach(z => z.dataset.cle && (z.textContent = t(z.dataset.cle, z._vars)));
const telephone = s => { const m = s.replace(/[\s.\-()]/g, "").match(/^(?:\+212|00212|212|0)0?([5-7]\d{8})$/); return m ? "212" + m[1] : null; };
const dateLocale = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

/* Redimensionne la photo pour tenir dans la mémoire du navigateur */
async function reduirePhoto(fichier) {
  const url = URL.createObjectURL(fichier);
  try {
    const img = await chargerImage(url), e = Math.min(1, 900 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
    cv.width = Math.round(img.width * e); cv.height = Math.round(img.height * e);
    const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL("image/jpeg", .78);
  } finally { URL.revokeObjectURL(url); }
}

/* ================= PAGES =================
   Chaque page : init() une fois, rendu() à chaque changement de langue. */
const PAGES = {
  accueil: {
    rendu() {
      $("#etagere").innerHTML = ["chaise", "tajine", "lampe", "velo"].map(n => `<img src="images/${n}.jpg" alt="">`).join("");
      $("#recentes").innerHTML = toutes().filter(a => !a.fini).slice(0, 4).map(carte).join("");
    },
  },

  annonces: {
    init() {
      const q = new URLSearchParams(location.search);
      this.rendu();
      $("#q").value = q.get("q") || "";
      ["quartier", "cat"].forEach(k => { $("#" + k).value = q.get(k) || ""; if ($("#" + k).selectedIndex < 0) $("#" + k).value = ""; });
      this.type = TYPES[q.get("type")] ? q.get("type") : "";
      $("#filtres").addEventListener("input", e => { if (e.target.name === "type") this.type = e.target.value; this.liste(); });
      $("#filtres").onsubmit = e => e.preventDefault();
      $("#reset").onclick = () => { $("#q").value = $("#quartier").value = $("#cat").value = this.type = ""; this.rendu(); $("#q").focus(); };
    },
    rendu() {
      options($("#quartier"), QUARTIERS, t("tous_quartiers")); options($("#cat"), CATEGORIES, t("toutes_cat"));
      $("#types").innerHTML = [["", { [langue]: t("tout") }], ...Object.entries(TYPES)].map(([k, o]) =>
        `<label><input type="radio" name="type" value="${k}"${k === (this.type || "") ? " checked" : ""}><span>${nom(o)}</span></label>`).join("");
      this.liste();
    },
    liste() {
      const q = $("#q").value.trim(), quartier = $("#quartier").value, cat = $("#cat").value, type = this.type || "", mots = simplifier(q).split(" ").filter(Boolean);
      const r = toutes().filter(a => {
        if (a.fini || (type && a.type !== type) || (quartier && a.quartier !== quartier) || (cat && a.cat !== cat)) return false;
        const foin = simplifier([...[a.titre, a.desc].flatMap(v => v && typeof v === "object" ? Object.values(v) : [v || ""]), CATEGORIES[a.cat].fr, CATEGORIES[a.cat].ar].join(" "));
        return mots.every(m => foin.includes(m));
      });
      $("#compte").textContent = r.length === 1 ? t("resultat") : t("resultats", { n: r.length });
      $("#resultats").innerHTML = r.map(carte).join(""); $("#vide").hidden = r.length > 0;
      if (this.pret) {
        const p = new URLSearchParams(Object.entries({ q, type, quartier, cat }).filter(([, v]) => v));
        try { history.replaceState(null, "", location.pathname + (p.size ? "?" + p : "")); } catch {}
      }
    },
  },

  publier: {
    init() {
      const f = $("#form"), type = new URLSearchParams(location.search).get("type");
      this.type = TYPES[type] ? type : "don";
      this.rendu();
      $("#photo").onchange = async e => {
        const fichier = e.target.files[0]; if (!fichier) return;
        try { this.photo = await reduirePhoto(fichier); $("#apercu").src = this.photo; $("#apercu").hidden = false; $("#photo-vide").hidden = true; erreur("photo"); }
        catch { erreur("photo", "err_photo_lire"); }
      };
      f.addEventListener("input", e => {
        if (e.target.name === "type") this.type = e.target.value;
        if ($("#err-" + e.target.id) && e.target.id !== "photo") erreur(e.target.id);
        this.prix();
      });
      $("#utiliser").onclick = () => { $("#prix").value = Math.round((this.fourchette[0] + this.fourchette[1]) / 10) * 5; erreur("prix"); this.prix(); };
      f.onsubmit = e => { e.preventDefault(); this.envoyer(); };
    },
    rendu() {
      $("#types").innerHTML = Object.entries(TYPES).map(([k, o]) => `<label><input type="radio" name="type" value="${k}"${k === this.type ? " checked" : ""}><span>${nom(o)}</span></label>`).join("");
      options($("#cat"), CATEGORIES, t("choisir")); options($("#etat"), ETATS, t("choisir")); options($("#quartier"), QUARTIERS, t("choisir"));
      this.prix();
    },
    payant() { return this.type === "vente" || this.type === "location"; },
    prix() {
      const loc = this.type === "location", r = this.fourchette = prixConseille($("#cat").value, $("#etat").value, this.type), p = +$("#prix").value;
      $("#zone-prix").hidden = !this.payant();
      $("#lbl-prix").textContent = t(loc ? "prix_location" : "prix_vente");
      $("#fourchette").textContent = r ? t(loc ? "conseil_jour" : "conseil", { a: r[0], b: r[1] }) : t("conseil_attente");
      $("#utiliser").hidden = !r;
      $("#commission").textContent = p > 0 ? t("commission", { n: nb(p * .9) }) : "";
      $("#zone-tel").hidden = !$("#accord").checked;
    },
    envoyer() {
      const v = id => $("#" + id).value.trim(), titre = v("titre"), desc = v("desc"), accord = $("#accord").checked, tel = telephone(v("tel")), interdit = motInterdit(titre), interditDesc = motInterdit(desc);
      const ok = [
        erreur("photo", this.photo ? "" : "err_photo"),
        erreur("titre", titre.length < 3 ? "err_titre" : interdit ? "err_interdit" : "", { mot: interdit }),
        ...["cat", "etat", "quartier"].map(k => erreur(k, v(k) ? "" : "err_choix")),
        erreur("prix", this.payant() && !(+v("prix") > 0) ? "err_prix" : ""),
        erreur("desc", interditDesc ? "err_interdit" : "", { mot: interditDesc }),
        erreur("prenom", v("prenom") ? "" : "err_nom"),
        erreur("tel", accord && !tel ? "err_tel" : ""),
      ].every(Boolean);
      if (!ok) return $("[aria-invalid=true]").focus();
      const a = { id: "m" + Date.now(), date: Date.now(), photo: this.photo, titre, desc, type: this.type, cat: v("cat"), etat: v("etat"), quartier: v("quartier"),
        prix: this.payant() ? +v("prix") : 0, vendeur: v("prenom"), accord, tel: accord ? tel : null };
      if (!ecrire("annonces", [a, ...mesAnnonces()])) { erreur("envoi", "err_stock"); return; }
      location.href = lienObjet(a) + "&nouveau=1";
    },
  },

  objet: {
    init() {
      const q = new URLSearchParams(location.search);
      this.a = trouver(q.get("id")); this.nouveau = q.has("nouveau"); this.rendu();
      if (!this.a) return;
      $$("[data-fermer]").forEach(b => b.onclick = () => b.closest("dialog").close());
      $("#r-date").min = dateLocale();
      $("#f-res").addEventListener("input", e => $("#err-" + e.target.id) && erreur(e.target.id));
      $("#f-res").onsubmit = e => {
        e.preventDefault();
        const nomR = $("#r-nom").value.trim(), date = $("#r-date").value;
        if (![erreur("r-nom", nomR ? "" : "err_nom"), erreur("r-date", date && date >= dateLocale() ? "" : "err_date")].every(Boolean)) return $("#f-res [aria-invalid]").focus();
        const ok = ecrire("reservations", [{ id: "r" + Date.now(), annonce: this.a.id, titre: this.a.titre, nom: nomR, date, message: $("#r-msg").value.trim() }, ...lire("reservations", [])]);
        $("#d-res").close(); this.info(ok ? "reserve_ok" : "err_stock");
      };
      $("#f-sig").onsubmit = e => {
        e.preventDefault();
        const ok = ecrire("signalements", [...lire("signalements", []), { annonce: this.a.id, motif: new FormData(e.target).get("motif"), date: Date.now() }]);
        $("#d-sig").close(); this.rendu(); this.info(ok ? "signale_ok" : "err_stock");
      };
      $("#telecharger").onclick = () => { const l = document.createElement("a"); l.download = "inhouse-affiche.png"; l.href = $("#affiche").toDataURL("image/png"); l.click(); };
      $("#partager").onclick = () => $("#affiche").toBlob(b => navigator.share({ files: [new File([b], "inhouse-affiche.png", { type: "image/png" })] }).catch(() => {}));
      const essai = new File([""], "a.png", { type: "image/png" });
      $("#partager").hidden = !(navigator.canShare && navigator.canShare({ files: [essai] }));
    },
    info(cle) { this.message = cle; const z = $("#info"); z.textContent = t(cle); z.hidden = false; z.scrollIntoView({ block: "center" }); },
    rendu() {
      const a = this.a, z = $("#fiche");
      if (!a) { z.innerHTML = `<div class="vide"><h1>${t("introuvable")}</h1><a class="btn bleu" href="annonces.html">${t("voir_annonces")}</a></div>`; return; }
      const mienne = a.id.startsWith("m"), signale = lire("signalements", []).some(s => s.annonce === a.id);
      document.title = `${texte(a.titre)} | INhouse`;
      if (this.nouveau && !this.message) this.message = "publiee";
      const contact = mienne ? `<p><strong>${t("mienne")}</strong> <a href="profil.html">${t("profil")}</a></p>` : `
        ${a.accord ? `<button class="btn plein" id="wa" type="button">${t("whatsapp")}</button>` : `<p>${t("wa_non")}</p>`}
        <button class="btn bleu plein" id="reserver" type="button">${t("reserver")}</button>`;
      const ligne = (k, v) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`;
      z.innerHTML = `<div class="fiche">${visuel(a)}<div class="corps">
        <p class="info" id="info" role="status"${this.message ? "" : " hidden"}>${this.message ? t(this.message) : ""}</p>
        <h1 dir="auto">${esc(texte(a.titre))}</h1><p class="prix">${prixTexte(a)}</p>
        ${a.desc ? `<p class="desc" dir="auto">${esc(texte(a.desc))}</p>` : ""}
        <dl>${ligne("etat", nom(ETATS[a.etat]))}${ligne("quartier", nom(QUARTIERS[a.quartier]))}${ligne("categorie", nom(CATEGORIES[a.cat]))}${ligne("poids", t("kg", { n: nb(CATEGORIES[a.cat].kg) }))}</dl>
        <p>${t("par", { nom: `<bdi>${esc(a.vendeur)}</bdi>` })}${mienne ? "" : ` (${t("exemple")})`}</p>
        <div class="achat">${contact}<button class="btn jaune plein" id="booster" type="button">${t("booster")}</button></div>
        ${mienne ? "" : `<button class="lien" id="signaler" type="button"${signale ? " disabled" : ""}>${t(signale ? "signale" : "signaler")}</button>`}</div></div>`;
      $("#booster").onclick = () => { $("#d-boost").showModal(); dessinerAffiche($("#affiche"), a); };
      if (mienne) return;
      if (a.accord) $("#wa").onclick = () => a.tel ? window.open(`https://wa.me/${a.tel}?text=${encodeURIComponent(t("wa_msg", { titre: texte(a.titre) }))}`, "_blank", "noopener") : this.info("wa_demo");
      $("#reserver").onclick = () => $("#d-res").showModal();
      $("#signaler").onclick = () => $("#d-sig").showModal();
    },
  },

  profil: {
    rendu() {
      const l = mesAnnonces(), finis = l.filter(a => a.fini), kg = finis.reduce((s, a) => s + CATEGORIES[a.cat].kg, 0);
      $("#n-obj").textContent = nb(finis.length); $("#n-kg").textContent = nb(kg); $("#impact-note").textContent = t(finis.length ? "impact_ok" : "impact_vide");
      $("#mes").innerHTML = l.length ? `<div class="liste">${l.map(a => `<div class="ligne${a.fini ? " fini" : ""}" data-id="${esc(a.id)}">${visuel(a)}<div>
        <a href="${lienObjet(a)}" dir="auto">${esc(texte(a.titre))}</a><p>${prixTexte(a)}</p>
        <div class="gestes"><button class="btn ${a.fini ? "" : "vert"}" data-geste="fini" type="button">${t(a.fini ? "remettre" : "preneur")}</button><button class="btn" data-geste="suppr" type="button">${t("supprimer")}</button></div></div></div>`).join("")}</div>`
        : `<div class="vide"><p>${t("mes_vide")}</p><a class="btn bleu" href="publier.html">${t("publier")}</a></div>`;
      const r = lire("reservations", []);
      $("#demandes").innerHTML = r.length ? `<div class="liste">${r.map(x => `<div class="ligne" style="grid-template-columns:1fr"><div><a href="${lienObjet({ id: x.annonce })}" dir="auto">${esc(texte(x.titre))}</a><p>${t("pour_le", { d: esc(x.date.split("-").reverse().join("/")) })}</p></div></div>`).join("")}</div>` : `<p>${t("res_vide")}</p>`;
      $$("[data-geste]").forEach(b => b.onclick = () => {
        const id = b.closest("[data-id]").dataset.id;
        if (b.dataset.geste === "suppr" && !b.dataset.sur) { b.dataset.sur = 1; b.textContent = t("confirmer"); b.classList.add("orange"); return; }
        ecrire("annonces", b.dataset.geste === "suppr" ? mesAnnonces().filter(a => a.id !== id) : mesAnnonces().map(a => a.id === id ? { ...a, fini: !a.fini } : a));
        this.rendu();
      });
    },
  },
};

const page = PAGES[document.body.dataset.page];
function afficher() { traduirePage(); cadre(); page.rendu(); retraduireErreurs(); }
traduirePage(); cadre();
page.init ? page.init() : page.rendu();
page.pret = true;
