/* INhouse : données d'exemple. Tout est fictif et modifiable ici. */
const TYPES = {
  don:       { fr: "Don",       ar: "هبة" },
  vente:     { fr: "Vente",     ar: "بيع" },
  location:  { fr: "Location",  ar: "كراء" },
  recyclage: { fr: "Recyclage", ar: "إعادة تدوير" },
};

/* kg : poids moyen estimé. prix : fourchette (DH) pour un objet en bon état. */
const CATEGORIES = {
  meubles:      { fr: "Meubles",        ar: "أثاث",            kg: 15,  prix: [150, 500] },
  electromenager:{ fr: "Électroménager", ar: "أجهزة منزلية",    kg: 20,  prix: [200, 800] },
  electronique: { fr: "Électronique",   ar: "إلكترونيات",      kg: 2,   prix: [150, 900] },
  cuisine:      { fr: "Cuisine",        ar: "أدوات المطبخ",    kg: 2,   prix: [30, 120] },
  deco:         { fr: "Déco",           ar: "ديكور",           kg: 2,   prix: [40, 180] },
  vetements:    { fr: "Vêtements",      ar: "ملابس",           kg: 0.7, prix: [40, 150] },
  livres:       { fr: "Livres",         ar: "كتب",             kg: 1,   prix: [15, 60] },
  sport:        { fr: "Sport et loisirs", ar: "رياضة وترفيه",  kg: 6,   prix: [100, 600] },
  bricolage:    { fr: "Bricolage",      ar: "أدوات الإصلاح",   kg: 3,   prix: [100, 400] },
  enfants:      { fr: "Enfants",        ar: "أطفال",           kg: 2,   prix: [30, 200] },
};

const ETATS = {
  neuf:    { fr: "Comme neuf",  ar: "كالجديد",       coef: 1.35 },
  bon:     { fr: "Bon état",    ar: "حالة جيدة",     coef: 1 },
  use:     { fr: "Usé",         ar: "مستعمل",        coef: 0.6 },
  reparer: { fr: "À réparer",   ar: "يحتاج إصلاحا",  coef: 0.3 },
};

const QUARTIERS = {
  gueliz:    { fr: "Guéliz",               ar: "جليز" },
  medina:    { fr: "Médina",               ar: "المدينة القديمة" },
  daoudiate: { fr: "Daoudiate",            ar: "الداوديات" },
  semlalia:  { fr: "Semlalia",             ar: "السملالية" },
  massira:   { fr: "Massira",              ar: "المسيرة" },
  mhamid:    { fr: "M'hamid",              ar: "المحاميد" },
  syba:      { fr: "Sidi Youssef Ben Ali", ar: "سيدي يوسف بن علي" },
  safi:      { fr: "Safi",                 ar: "آسفي" },
  essaouira: { fr: "Essaouira",            ar: "الصويرة" },
};

/* Illustrations dessinées (viewBox 200 x 200) */
const ART = {
  chaise: `<path fill="#FF5C39" d="M62 30h76v66H62z"/><path fill="none" d="M87 30v66M113 30v66"/><path fill="#FFE03D" d="M50 96h100v22H50z"/><path fill="none" d="M60 118v58M140 118v58M60 148h80"/>`,
  frigo: `<rect fill="#fff" x="55" y="22" width="90" height="150" rx="8"/><path fill="none" d="M55 74h90M70 42v18M70 90v34M66 172v10M134 172v10"/><path fill="#FF5C39" d="M108 92h22v22h-22z"/>`,
  perceuse: `<path fill="#FFE03D" d="M48 52h92v44H48z"/><path fill="#141414" d="M140 62h18v24h-18z"/><path fill="none" d="M158 74h30"/><path fill="#FFE03D" d="M58 96h36l-6 50H52z"/><path fill="#FF5C39" d="M38 146h64v26H38z"/><path fill="none" d="M96 100c14 0 14 18 0 20M64 64v20M76 64v20"/>`,
  velo: `<circle fill="#fff" cx="48" cy="130" r="34"/><circle fill="#fff" cx="152" cy="130" r="34"/><path fill="none" stroke="#141414" stroke-width="8" d="M48 130 76 76h58l18 54M76 76l22 54h-50M98 130l36-54-6-24h20M70 62h-14M76 76l-6-14h14"/><circle fill="#FF5C39" cx="98" cy="130" r="9"/>`,
  livres: `<path fill="#FF5C39" d="M36 134h124v30H36z"/><path fill="#fff" d="M48 104h120v30H48z"/><path fill="#9BE564" d="M34 74h112v30H34z"/><path fill="#FFE03D" d="m62 48 104-14 4 28-104 12z"/><path fill="none" d="M56 134v30M148 104v30M54 74v30"/>`,
  lampe: `<path fill="#FFE03D" d="M70 28h60l28 66H42z"/><path fill="none" d="M100 94v66M134 94v26"/><circle fill="#FF5C39" cx="134" cy="126" r="6"/><path fill="#141414" d="M62 160h76v14H62z"/>`,
  tajine: `<circle fill="#FFE03D" cx="100" cy="34" r="11"/><path fill="#FF5C39" d="M90 44h20c4 42 26 60 50 78H40c24-18 46-36 50-78z"/><path fill="none" d="m64 104 12-12 12 12 12-12 12 12 12-12 12 12"/><path fill="#fff" d="M26 122h148c-4 28-24 40-44 40H70c-20 0-40-12-44-40z"/>`,
  table: `<ellipse fill="#FF5C39" cx="100" cy="76" rx="82" ry="28"/><path fill="none" d="M46 98 34 166M154 98l12 68M100 104v66"/><path fill="none" stroke="#FFE03D" d="m100 60 24 16-24 16-24-16z"/>`,
  tente: `<path fill="#9BE564" d="M100 40 182 160H18z"/><path fill="#141414" d="m100 78 28 82H72z"/><path fill="#FFE03D" d="m100 78-28 82H54z"/><path fill="none" d="M100 40V24M18 160l-8 10M182 160l8 10"/>`,
  portable: `<path fill="#141414" d="M44 44h112v82H44z"/><path fill="#fff" d="M54 54h92v62H54z"/><path fill="none" stroke="#FF5C39" d="m112 54-16 24 18 8-16 30"/><path fill="#FFE03D" d="M44 126h112l22 32H22z"/><path fill="none" d="M84 146h32"/>`,
  cubes: `<path fill="#FFE03D" d="M26 104h64v64H26z"/><path fill="#9BE564" d="M106 104h64v64h-64z"/><path fill="#FF5C39" d="M66 40h64v64H66z"/><path fill="none" d="m84 88 14-30 14 30M89 78h18M46 122v28h12c12 0 12-14 0-14 10 0 10-14 0-14zM152 126c-18-10-28 0-28 10s10 20 28 10"/>`,
  veste: `<path fill="#FFE03D" d="M70 34 32 58 20 130l26 6 8-34v68h92v-68l8 34 26-6-12-72-38-24-30 20z"/><path fill="none" d="M100 54v116M70 34l14 40 16-20 16 20 14-40"/><path fill="#FF5C39" d="M64 120h24v24H64zM112 120h24v24h-24z"/>`,
};

const jours = n => Date.now() - n * 864e5;

/* accord : le vendeur accepte d'être contacté par WhatsApp */
const EXEMPLES = [
  { id: "ex1", art: "chaise", photo: "images/chaise.jpg", fond: "#9BE564", type: "don", cat: "meubles", etat: "bon", quartier: "gueliz", prix: 0, vendeur: "Salma", accord: true, date: jours(0),
    titre: { fr: "Chaise en bois", ar: "كرسي خشبي" }, desc: { fr: "Solide, juste une petite rayure sur le dossier. À venir chercher au 2e étage.", ar: "متين، به خدش صغير على الظهر. الاستلام من الطابق الثاني." } },
  { id: "ex2", art: "frigo", photo: "images/frigo.jpg", fond: "#FFE03D", type: "vente", cat: "electromenager", etat: "bon", quartier: "daoudiate", prix: 650, vendeur: "Yassine", accord: true, date: jours(1),
    titre: { fr: "Mini-frigo d'étudiant", ar: "ثلاجة صغيرة للطلبة" }, desc: { fr: "Il a tenu toute ma licence. Fonctionne très bien, faible bruit.", ar: "رافقتني طوال الإجازة. تعمل جيدا وصوتها منخفض." } },
  { id: "ex3", art: "perceuse", photo: "images/perceuse.jpg", fond: "#2430C9", type: "location", cat: "bricolage", etat: "neuf", quartier: "massira", prix: 40, vendeur: "Hamid", accord: false, date: jours(1),
    titre: { fr: "Perceuse avec mèches", ar: "مثقاب مع الريشات" }, desc: { fr: "Pourquoi acheter pour trois trous ? Louée à la journée avec son coffret.", ar: "لماذا تشتري من أجل ثلاثة ثقوب؟ للكراء باليوم مع العلبة." } },
  { id: "ex4", art: "portable", photo: "images/portable.jpg", fond: "#9BE564", type: "recyclage", cat: "electronique", etat: "reparer", quartier: "semlalia", prix: 0, vendeur: "Imane", accord: true, date: jours(2),
    titre: { fr: "PC portable en panne", ar: "حاسوب محمول معطل" }, desc: { fr: "Écran cassé, ne démarre plus. Idéal pour récupérer des pièces.", ar: "الشاشة مكسورة ولا يشتغل. مناسب لاسترجاع القطع." } },
  { id: "ex5", art: "velo", photo: "images/velo.jpg", fond: "#FF5C39", type: "vente", cat: "sport", etat: "use", quartier: "medina", prix: 450, vendeur: "Omar", accord: true, date: jours(3),
    titre: { fr: "Vélo de ville", ar: "دراجة هوائية" }, desc: { fr: "Freins neufs, peinture fatiguée. Parfait pour aller à la fac.", ar: "فرامل جديدة وصباغة قديمة. ممتازة للذهاب إلى الكلية." } },
  { id: "ex6", art: "livres", photo: "images/livres.jpg", fond: "#2430C9", type: "don", cat: "livres", etat: "bon", quartier: "daoudiate", prix: 0, vendeur: "Nadia", accord: false, date: jours(3),
    titre: { fr: "Lot de livres d'économie", ar: "مجموعة كتب الاقتصاد" }, desc: { fr: "Quatre manuels de première et deuxième année, quelques pages surlignées.", ar: "أربعة كتب للسنتين الأولى والثانية، بعض الصفحات مسطرة." } },
  { id: "ex7", art: "tajine", photo: "images/tajine.jpg", fond: "#9BE564", type: "vente", cat: "cuisine", etat: "neuf", quartier: "safi", prix: 90, vendeur: "Khadija", accord: true, date: jours(4),
    titre: { fr: "Tajine en terre cuite", ar: "طاجين من الطين" }, desc: { fr: "Poterie de Safi, reçue en double. Jamais utilisée.", ar: "من فخار آسفي، هدية مكررة. لم يستعمل قط." } },
  { id: "ex8", art: "tente", photo: "images/tente.jpg", fond: "#FFE03D", type: "location", cat: "sport", etat: "bon", quartier: "essaouira", prix: 60, vendeur: "Anas", accord: true, date: jours(5),
    titre: { fr: "Tente 3 places", ar: "خيمة لثلاثة أشخاص" }, desc: { fr: "Montage en dix minutes, sardines comprises. Prix par jour.", ar: "تركيب في عشر دقائق مع الأوتاد. الثمن لليوم الواحد." } },
  { id: "ex9", art: "lampe", photo: "images/lampe.jpg", fond: "#2430C9", type: "vente", cat: "deco", etat: "bon", quartier: "gueliz", prix: 80, vendeur: "Lina", accord: true, date: jours(6),
    titre: { fr: "Lampe de chevet", ar: "مصباح سرير" }, desc: { fr: "Interrupteur à tirette, ampoule fournie.", ar: "مفتاح بخيط، والمصباح متوفر." } },
  { id: "ex10", art: "cubes", photo: "images/cubes.jpg", fond: "#FFE03D", type: "don", cat: "enfants", etat: "bon", quartier: "syba", prix: 0, vendeur: "Mehdi", accord: true, date: jours(7),
    titre: { fr: "Cubes en bois", ar: "مكعبات خشبية" }, desc: { fr: "Le petit a grandi. Sac complet de cubes lettres, nettoyés.", ar: "كبر الصغير. كيس كامل من مكعبات الحروف، نظيفة." } },
  { id: "ex11", art: "table", photo: "images/table.jpg", fond: "#9BE564", type: "vente", cat: "meubles", etat: "use", quartier: "mhamid", prix: 180, vendeur: "Zineb", accord: false, date: jours(8),
    titre: { fr: "Table basse ronde", ar: "طاولة صغيرة مستديرة" }, desc: { fr: "Bois massif, à poncer si vous aimez le neuf. 80 cm de diamètre.", ar: "خشب صلب يمكن صقله. القطر 80 سم." } },
  { id: "ex12", art: "veste", photo: "images/veste.jpg", fond: "#FF5C39", type: "vente", cat: "vetements", etat: "bon", quartier: "massira", prix: 100, vendeur: "Reda", accord: true, date: jours(9),
    titre: { fr: "Veste mi-saison, taille M", ar: "سترة خفيفة، مقاس M" }, desc: { fr: "Portée un hiver. Deux grandes poches, aucune tache.", ar: "استعملت شتاء واحدا. جيبان كبيران وبدون بقع." } },
];
