/* Kilo, prototype du tableau de bord pour coachs sportifs.
   Données d'exemple uniquement : rien n'est envoyé nulle part.
   JavaScript sans dépendance ; SheetJS est chargé à la demande pour lire les fichiers Excel. */
(() => {
'use strict';
document.documentElement.lang = 'fr';

/* =========================================================
   Outils
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const NF = {};
const fmtN = (v, d = 1) => (NF[d] ??= new Intl.NumberFormat('fr-FR', {minimumFractionDigits:d, maximumFractionDigits:d})).format(v);
const sgn = (v, d = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + fmtN(Math.abs(v), d);
const plural = (n, w, ws) => `${n} ${n > 1 ? (ws || w + 's') : w}`;
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.').replace(/[^\d.\-]/g, '')); return Number.isFinite(n) ? n : NaN; };
const DAY = 864e5;
const T0 = new Date(2026, 11, 3);          // jeudi 3 décembre 2026, la journée de la démo
const NOW_MIN = 12 * 60 + 52;              // il est 12 h 52 dans la démo
const MOIS = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const MOIS_L = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const JOURS = ['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
const JOURS_L = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dd = d => d.getDate() === 1 ? '1er' : d.getDate();
const dShort = d => `${dd(d)} ${MOIS[d.getMonth()]}`;
const dLong = d => `${dd(d)} ${MOIS_L[d.getMonth()]}${d.getFullYear() !== 2026 ? ' ' + d.getFullYear() : ''}`;
const hh = t => t.replace(/^0/, '').replace(':', ' h ');
const relDay = n => n == null ? 'Aucune' : n === 0 ? "Aujourd'hui" : n === 1 ? 'Hier' : n < 7 ? `Il y a ${n} jours` : n < 14 ? 'Il y a 1 semaine' : `Il y a ${Math.floor(n / 7)} semaines`;
const rng = seed => { let s = Math.abs(Math.floor(seed * 9301 + 49297)) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const clock = ms => { const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60, p = x => String(x).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`; };
const mss = sec => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const size = b => b < 1e6 ? `${Math.max(1, Math.round(b / 1e3))} Ko` : `${fmtN(b / 1e6, 1)} Mo`;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* =========================================================
   Icônes (tracées à la main, 24 × 24)
   ========================================================= */
const IC = {
  today:'<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  users:'<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 5.2a3.5 3.5 0 0 1 0 6.6M18.5 14.8c1.7.8 2.7 2.5 3 5.2"/>',
  timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M12 2.5V6M18.5 6.5 20 5"/>',
  upload:'<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M4 15v4.5h16V15"/>',
  chart:'<path d="M4 4v16h16"/><path d="m7.5 15 4-5 3 3 5-6.5"/>',
  card:'<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M3 10h18M7 15h3"/>',
  out:'<path d="M14 4H5v16h9M10 12h10M16.5 8.5 20 12l-3.5 3.5"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/>',
  left:'<path d="m14.5 6-6 6 6 6"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  trash:'<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 13.5h9l1-13.5"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  pause:'<path d="M9 5.5v13M15 5.5v13"/>',
  play:'<path d="M7.5 5v14l11-7z"/>',
  phone:'<path d="M6.5 3.5h3l1.5 4-2 1.5a10 10 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
  mail:'<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  video:'<rect x="3" y="6.5" width="12.5" height="11" rx="1.5"/><path d="m15.5 10.5 5-3v9l-5-3"/>',
  home:'<path d="M4 11 12 4l8 7M6 9.5V20h12V9.5"/>',
  gym:'<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  tree:'<path d="M12 21v-5"/><path d="M12 3c3.5 0 5.5 3 5 6.5 1.6 1 1.8 4-.5 5.5h-9C5.2 13.5 5.4 10.5 7 9.5 6.5 6 8.5 3 12 3z"/>',
  alert:'<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17v.3"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V4H4v12h4"/>',
  heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  arrow:'<path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5"/>',
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const LOGO = '<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#fff"/><circle cx="16" cy="16" r="10.6" fill="none" stroke="#111" stroke-opacity=".14" stroke-width="1.4"/><circle cx="16" cy="16" r="5.2" fill="#c7cbd1"/><circle cx="16" cy="16" r="2.7" fill="currentColor"/></svg>';

/* =========================================================
   Données d'exemple
   ========================================================= */
// Le code couleur des disques olympiques : 25 kg rouge, 20 bleu, 15 jaune, 10 vert, 5 blanc.
const TYPES = {
  force:{l:'Force', kg:25, c:'var(--red)'},
  hyper:{l:'Hypertrophie', kg:20, c:'var(--blue)'},
  endu:{l:'Endurance', kg:15, c:'var(--yellow)'},
  mobi:{l:'Mobilité', kg:10, c:'var(--green)'},
  recup:{l:'Récupération', kg:5, c:'var(--plate5)'},
};
const METRICS = {
  poids:{l:'Poids', s:'Poids', u:'kg', d:1, step:7, how:'une pesée par semaine'},
  mg:{l:'Masse grasse', s:'MG', u:'%', d:1, step:28, r:.1, how:'mesurée à chaque bilan mensuel'},
  taille:{l:'Tour de taille', s:'Taille', u:'cm', d:0, step:28, r:1, how:'mesuré à chaque bilan mensuel'},
  squat:{l:'Squat', s:'Squat', u:'kg', d:1, step:28, r:2.5, how:'1RM estimé, testé toutes les 4 semaines'},
  dc:{l:'Développé couché', s:'DC', u:'kg', d:1, step:28, r:2.5, how:'1RM estimé, testé toutes les 4 semaines'},
  sdt:{l:'Soulevé de terre', s:'SDT', u:'kg', d:1, step:28, r:2.5, how:'1RM estimé, testé toutes les 4 semaines'},
  hip:{l:'Hip thrust', s:'Hip thrust', u:'kg', d:0, step:28, r:5, how:'1RM estimé, testé toutes les 4 semaines'},
  vma:{l:'VMA', s:'VMA', u:'km/h', d:1, step:28, r:.1, how:'test demi-Cooper toutes les 4 semaines'},
  planche:{l:'Gainage planche', s:'Planche', u:'s', d:0, step:14, r:5, how:'maintien maximal, tous les 15 jours'},
  chaise:{l:'Chaise', s:'Chaise', u:'s', d:0, step:14, r:5, how:'chaise contre le mur, tous les 15 jours'},
  luc:{l:'Luc-Léger', s:'Palier', u:'paliers', d:1, step:28, r:.5, how:'palier atteint, test mensuel'},
  tractions:{l:'Tractions', s:'Tractions', u:'rép.', d:0, step:28, r:1, how:'répétitions maximales, test mensuel'},
  unipodal:{l:'Appui unipodal', s:'Unipodal', u:'s', d:0, step:14, r:1, how:'jambe gauche, yeux ouverts, tous les 15 jours'},
  chairstand:{l:'Lever de chaise', s:'Levers', u:'rép.', d:0, step:28, r:1, how:'nombre de levers en 30 s, test mensuel'},
  detente:{l:'Détente', s:'Détente', u:'cm', d:0, step:28, r:1, how:'saut vertical, test mensuel'},
  sprint:{l:'Sprint 30 m', s:'30 m', u:'s', d:2, step:28, r:.01, how:'meilleur de 3 essais, test mensuel'},
};
const PLACE_IC = {'Salle du Parc':'gym', 'À domicile':'home', 'Visio':'video', 'Parc du Château':'tree'};

// m : { mesure : [départ, actuel, objectif] }
const CLIENTS = [
  {id:'camille', first:'Camille', last:'Roussel', age:34, h:168, goal:'Perte de poids', formule:'Individuel', rythme:'2 séances par semaine', status:'actif', since:'2026-03-05', pack:[7,10], place:'Salle du Parc', types:['hyper','endu','hyper','recup'], main:'poids', ago:0,
    m:{poids:[78.4,72.0,68], mg:[34.2,29.6,27], taille:[92,84,80], squat:[35,62.5,70]}, health:"Ménisque du genou gauche opéré en 2022. Pas de fentes profondes ; squat validé jusqu'à la parallèle.", phone:'06 39 98 12 34', mail:'camille.roussel@example.com', seed:11, summer:.9},
  {id:'hugo', first:'Hugo', last:'Martin', age:27, h:181, goal:'Prise de masse', formule:'Individuel', rythme:'2 séances par semaine', status:'actif', since:'2025-09-15', pack:[9,10], place:'Salle du Parc', types:['force','hyper'], main:'poids', ago:2,
    m:{poids:[71.0,76.8,78], dc:[60,82.5,90], squat:[80,115,120]}, health:'Épaule droite raide le matin : échauffement long des rotateurs avant tout développé.', phone:'06 39 98 20 41', mail:'hugo.martin@example.com', seed:23, summer:-.6},
  {id:'sophie', first:'Sophie', last:'Lambert', age:45, h:165, goal:'Remise en forme', formule:'Duo', rythme:'Avec Marc, 2 fois par semaine', status:'actif', since:'2026-01-12', pack:null, place:'Salle du Parc', types:['endu','hyper'], main:'poids', ago:2,
    m:{poids:[69.5,65.8,62], taille:[86,80,78]}, health:"Tendinite d'Achille droite en 2024 : pas de sauts répétés.", phone:'06 39 98 33 17', mail:'sophie.lambert@example.com', seed:37, summer:.7},
  {id:'marc', first:'Marc', last:'Lambert', age:47, h:178, goal:'Remise en forme', formule:'Duo', rythme:'Avec Sophie, 2 fois par semaine', status:'actif', since:'2026-01-12', pack:null, place:'Salle du Parc', types:['endu','hyper'], main:'poids', ago:2,
    m:{poids:[92.0,86.1,80], taille:[102,95,92]}, health:"Hypertension traitée. Pas d'apnée sur les efforts lourds, contrôle de la respiration.", phone:'06 39 98 33 18', mail:'marc.lambert@example.com', seed:41, summer:1.1},
  {id:'yasmine', first:'Yasmine', last:'Belkadi', age:31, h:170, goal:'Trail de 80 km en avril', formule:'À distance', rythme:'Plan hebdomadaire et une visio', status:'actif', since:'2026-02-02', pack:null, place:'Visio', types:['endu'], main:'vma', ago:2,
    m:{vma:[13.5,15.2,17], poids:[61.0,59.4,59]}, health:'Entorse de la cheville gauche en 2025 : proprioception chaque semaine.', phone:'06 39 98 41 02', mail:'yasmine.belkadi@example.com', seed:53},
  {id:'thomas', first:'Thomas', last:'Garnier', age:52, h:183, goal:'Dos plus solide', formule:'Individuel', rythme:'3 séances courtes par semaine', status:'actif', since:'2026-06-08', pack:[4,10], place:'Salle du Parc', types:['mobi','force','recup'], main:'planche', ago:1,
    m:{planche:[40,150,180], poids:[88.0,85.2,82]}, health:'Lombalgie chronique, hernie L4-L5 non opérée. Pas de flexion lombaire chargée.', phone:'06 39 98 52 66', mail:'thomas.garnier@example.com', seed:61},
  {id:'lea', first:'Léa', last:'Moreau', age:23, h:166, goal:'Concours de sapeur-pompier', formule:'Small group', rythme:'Groupe du lundi, jeudi et samedi', status:'actif', since:'2026-04-20', pack:[12,20], place:'Parc du Château', types:['endu','force'], main:'luc', ago:3,
    m:{luc:[8,11,12], tractions:[3,9,12]}, health:'Rien à signaler.', phone:'06 39 98 60 23', mail:'lea.moreau@example.com', seed:71},
  {id:'nadia', first:'Nadia', last:'Haddad', age:38, h:162, goal:'Reprise après grossesse', formule:'Individuel', rythme:'En pause', status:'pause', since:'2026-05-11', pack:[3,10], place:'À domicile', types:['mobi','hyper'], main:'poids', ago:23,
    m:{poids:[74.0,70.9,66]}, health:'Diastasis des grands droits ; rééducation du périnée validée par la sage-femme. Pas de crunchs.', phone:'06 39 98 71 90', mail:'nadia.haddad@example.com', seed:79},
  {id:'julien', first:'Julien', last:'Petit', age:29, h:176, goal:'Force athlétique, régionaux en mars', formule:'Individuel', rythme:'3 séances par semaine', status:'actif', since:'2025-11-03', pack:null, place:'Salle du Parc', types:['force'], main:'squat', ago:1,
    m:{squat:[140,172.5,180], dc:[100,117.5,125], sdt:[180,215,230]}, health:'Coude gauche sensible au développé : prise un peu plus large.', phone:'06 39 98 84 35', mail:'julien.petit@example.com', seed:83},
  {id:'chloe', first:'Chloé', last:'Fabre', age:36, h:171, goal:'Perte de poids', formule:'À distance', rythme:'Séance découverte lundi 7 décembre', status:'prospect', since:'2026-11-28', pack:null, place:'Visio', types:['endu'], main:'poids', ago:null, single:true,
    m:{poids:[81.2,81.2,72]}, health:'À compléter lors du bilan.', phone:'06 39 98 90 12', mail:'chloe.fabre@example.com', seed:89},
  {id:'antoine', first:'Antoine', last:'Leroy', age:41, h:180, goal:'Préparation ski', formule:'Small group', rythme:'Groupe du lundi, jeudi et samedi', status:'actif', since:'2026-09-14', pack:[6,20], place:'Parc du Château', types:['endu','force'], main:'chaise', ago:3,
    m:{chaise:[45,110,120], poids:[79.0,77.1,76]}, health:'Ligament croisé du genou droit opéré en 2019.', phone:'06 39 98 13 57', mail:'antoine.leroy@example.com', seed:97},
  {id:'manon', first:'Manon', last:'Girard', age:26, h:163, goal:'Renforcement bas du corps', formule:'Individuel', rythme:'2 séances par semaine', status:'actif', since:'2026-10-05', pack:[2,10], place:'Salle du Parc', types:['hyper'], main:'hip', ago:2,
    m:{hip:[60,105,120], poids:[58.0,59.1,60]}, health:'Rien à signaler.', phone:'06 39 98 24 68', mail:'manon.girard@example.com', seed:101},
  {id:'paul', first:'Paul', last:'Mercier', age:68, h:172, goal:'Équilibre et autonomie', formule:'Individuel', rythme:'2 séances par semaine à domicile', status:'actif', since:'2026-04-07', pack:null, place:'À domicile', types:['mobi'], main:'unipodal', ago:0,
    m:{unipodal:[8,26,30], chairstand:[9,14,15]}, health:'Prothèse de hanche droite (2023), chute en janvier. Toujours un appui à portée de main.', phone:'06 39 98 35 79', mail:'paul.mercier@example.com', seed:107},
  {id:'rayan', first:'Rayan', last:'Bouzid', age:19, h:179, goal:'Explosivité pour le foot', formule:'Small group', rythme:'Groupe du lundi, jeudi et samedi', status:'actif', since:'2026-08-31', pack:[3,20], place:'Parc du Château', types:['force','endu'], main:'detente', ago:3,
    m:{detente:[48,56,66], sprint:[4.45,4.21,4.10]}, health:'Pubalgie la saison passée : gainage et adducteurs en prévention.', phone:'06 39 98 46 80', mail:'rayan.bouzid@example.com', seed:113},
  {id:'elodie', first:'Élodie', last:'Marchand', age:33, h:168, goal:'Premier 10 km', formule:'À distance', rythme:'En pause', status:'pause', since:'2026-03-23', pack:null, place:'Visio', types:['endu'], main:'vma', ago:41,
    m:{vma:[11.0,12.4,13]}, health:'Rien à signaler.', phone:'06 39 98 57 91', mail:'elodie.marchand@example.com', seed:127},
  {id:'ines', first:'Inès', last:'Carpentier', age:29, h:160, goal:'Prise de muscle', formule:'Individuel', rythme:'A demandé les tarifs', status:'prospect', since:'2026-12-01', pack:null, place:'Salle du Parc', types:['hyper'], main:'poids', ago:null, single:true,
    m:{poids:[57.5,57.5,60]}, health:'À compléter lors du bilan.', phone:'06 39 98 68 02', mail:'ines.carpentier@example.com', seed:131},
];
const C = Object.fromEntries(CLIENTS.map(c => [c.id, c]));
const fullName = c => `${c.first} ${c.last}`;

// Semaine 49 : lundi 30 novembre (d = 0) au dimanche 6 décembre (d = 6). Aujourd'hui, d = 3.
const WEEK = [
  {d:0,t:'07:30',who:['camille'],k:'hyper',min:60,s:'done',ti:'Renfo bas du corps',pl:'Salle du Parc'},
  {d:0,t:'12:15',who:['thomas'],k:'mobi',min:45,s:'done',ti:'Mobilité du dos',pl:'Salle du Parc'},
  {d:0,t:'17:00',who:['lea','antoine','rayan'],k:'endu',min:60,s:'done',ti:'Circuit cardio',pl:'Parc du Château'},
  {d:0,t:'19:00',who:['julien'],k:'force',min:75,s:'done',ti:'Squat lourd',pl:'Salle du Parc'},
  {d:1,t:'09:00',who:['paul'],k:'mobi',min:45,s:'done',ti:'Équilibre',pl:'À domicile'},
  {d:1,t:'12:30',who:['hugo'],k:'hyper',min:60,s:'done',ti:'Jambes',pl:'Salle du Parc'},
  {d:1,t:'18:00',who:['sophie','marc'],k:'endu',min:60,s:'done',ti:'Cardio en duo',pl:'Salle du Parc'},
  {d:1,t:'19:15',who:['manon'],k:'hyper',min:60,s:'done',ti:'Fessiers et ischios',pl:'Salle du Parc'},
  {d:1,t:'20:30',who:['yasmine'],k:'endu',min:45,s:'done',ti:'Seuil en côte',pl:'Visio'},
  {d:2,t:'07:30',who:['camille'],k:'endu',min:45,s:'cancel',ti:'Cardio',pl:'Salle du Parc'},
  {d:2,t:'12:15',who:['thomas'],k:'force',min:60,s:'done',ti:'Renfo du dos',pl:'Salle du Parc'},
  {d:2,t:'18:30',who:['julien'],k:'force',min:75,s:'done',ti:'Développé couché lourd',pl:'Salle du Parc'},
  {d:3,t:'07:30',who:['camille'],k:'hyper',min:60,s:'done',ti:'Renfo bas du corps',pl:'Salle du Parc'},
  {d:3,t:'10:00',who:['paul'],k:'mobi',min:45,s:'done',ti:'Mobilité et équilibre',pl:'À domicile'},
  {d:3,t:'12:30',who:['hugo'],k:'force',min:60,s:'live',ti:'Force haut du corps',pl:'Salle du Parc'},
  {d:3,t:'17:00',who:['lea','antoine','rayan'],k:'endu',min:60,s:'plan',ti:'Circuit cardio',pl:'Parc du Château'},
  {d:3,t:'18:30',who:['yasmine'],k:'endu',min:45,s:'plan',ti:'Fractionné 30/30',pl:'Visio'},
  {d:4,t:'07:30',who:['manon'],k:'hyper',min:60,s:'plan',ti:'Fessiers et ischios',pl:'Salle du Parc'},
  {d:4,t:'12:15',who:['thomas'],k:'recup',min:30,s:'plan',ti:'Récupération active',pl:'Salle du Parc'},
  {d:4,t:'18:00',who:['sophie','marc'],k:'hyper',min:60,s:'plan',ti:'Renfo en duo',pl:'Salle du Parc'},
  {d:4,t:'19:30',who:['julien'],k:'force',min:90,s:'plan',ti:'Simulation de compétition',pl:'Salle du Parc'},
  {d:5,t:'09:30',who:['lea','antoine','rayan'],k:'force',min:60,s:'plan',ti:'Force et pliométrie',pl:'Parc du Château'},
  {d:5,t:'11:00',who:['camille'],k:'recup',min:30,s:'plan',ti:'Étirements',pl:'Visio'},
];
const RECAPS = [
  {who:['camille'], d:0, t:'07:30', k:'hyper', ti:'Renfo bas du corps', dur:58, sets:16, vol:6240, rpe:7, note:'Premier squat à 60 kg × 8 sans douleur au genou. On passe à 62,5 kg lundi.',
    ex:[['Squat barre','4 × 8 à 60 kg'],['Soulevé de terre roumain','4 × 10 à 50 kg'],['Fentes arrière','4 × 10 avec 2 × 12 kg'],['Gainage planche','4 × 55 s']]},
  {who:['paul'], d:0, t:'10:00', k:'mobi', ti:'Mobilité et équilibre', dur:45, sets:12, vol:0, rpe:4, note:"Appui unipodal gauche tenu 26 s, son record. Toujours une gêne à la montée d'escalier.",
    ex:[['Appui unipodal','3 × 26 s'],['Lever de chaise','3 × 12'],['Montée de marche','3 × 8 par jambe'],['Rotation thoracique','3 × 10']]},
  {who:['julien'], d:1, t:'18:30', k:'force', ti:'Développé couché lourd', dur:78, sets:18, vol:9870, rpe:9, note:'Single à 117,5 kg propre. Coude gauche sans douleur avec la prise élargie.',
    ex:[['Développé couché','1 × 1 à 117,5 kg'],['Développé couché pause','4 × 4 à 100 kg'],['Rowing barre','4 × 8 à 80 kg'],['Dips lestés','3 × 8 à +15 kg']]},
];
const ATTN = [
  {id:'hugo', tone:'warn', icon:'card', t:'Carte de 10 séances terminée', d:'La séance de ce midi est la dernière. Lui proposer la suite.', act:'Proposer la suite'},
  {id:'nadia', tone:'bad', icon:'alert', t:'Aucune séance depuis 23 jours', d:'En pause depuis le 10 novembre.', act:'Prendre des nouvelles'},
  {id:'thomas', tone:'info', icon:'chart', t:'Bilan mensuel en retard', d:'Dernier bilan le 29 octobre.', act:'Proposer une date'},
];
const MSG = {
  hugo:{title:'Proposer la suite à Hugo', text:"Salut Hugo, ta carte de 10 séances se termine aujourd'hui. Depuis septembre tu as pris 5,8 kg et ton développé couché est passé de 60 à 82,5 kg. Je te propose de repartir sur une carte de 10, même tarif, ou de passer en mensuel à deux séances par semaine. Dis-moi ce qui t'arrange."},
  nadia:{title:'Prendre des nouvelles de Nadia', text:"Bonjour Nadia, j'espère que tout va bien pour toi et le bébé. Aucune pression pour reprendre : quand tu te sens prête, on peut caler une séance douce à la maison, 45 minutes, centrée sur le dos et le périnée. Je garde ton créneau du mardi jusqu'à fin décembre."},
  thomas:{title:'Proposer une date à Thomas', text:"Bonjour Thomas, notre dernier bilan date du 29 octobre. Je te propose de le faire au début de ta séance de vendredi, 12 h 15 : pesée, test de gainage et questionnaire douleur. Compte 15 minutes de plus."},
};
const LIB = [
  ['Jambes',[['Squat barre'],['Front squat'],['Presse à cuisses'],['Fentes bulgares'],['Soulevé de terre roumain'],['Hip thrust'],['Leg curl'],['Mollets debout'],['Step-up lesté']]],
  ['Poussée',[['Développé couché'],['Développé incliné haltères'],['Développé militaire'],['Développé militaire haltères'],['Dips'],['Pompes']]],
  ['Tirage',[['Tractions'],['Tractions lestées'],['Rowing barre'],['Rowing haltère'],['Tirage vertical'],['Face pull']]],
  ['Gainage',[['Planche','time'],['Planche latérale','time'],['Dead bug'],['Pallof press'],['Roue abdominale']]],
  ['Cardio',[['Rameur','time'],['Vélo assault','time'],['Corde à sauter','time'],['Burpees'],['Fractionné 30/30','time']]],
  ['Mobilité',[['90/90 hanches','time'],['Rotation thoracique'],['Étirement des fléchisseurs','time'],['Chevilles au mur']]],
];
const LIBX = LIB.flatMap(([g, xs]) => xs.map(([n, mode]) => ({n, g, mode: mode || 'reps'})));
const exDef = n => LIBX.find(x => x.n === n) || {n, g:'Exercice libre', mode:'reps'};
const TPL = [
  {id:'haut', n:'Force haut du corps', k:'force', ex:['Développé couché','Rowing barre','Développé militaire haltères','Tractions lestées']},
  {id:'bas', n:'Force bas du corps', k:'force', ex:['Squat barre','Soulevé de terre roumain','Fentes bulgares','Planche']},
  {id:'full', n:'Full body', k:'hyper', ex:['Squat barre','Développé couché','Rowing haltère','Hip thrust','Dead bug']},
  {id:'cardio', n:'Cardio fractionné', k:'endu', ex:['Rameur','Vélo assault','Burpees','Corde à sauter']},
  {id:'mobi', n:'Mobilité', k:'mobi', ex:['90/90 hanches','Rotation thoracique','Étirement des fléchisseurs','Chevilles au mur']},
  {id:'vide', n:'Séance vide', k:'hyper', ex:[]},
];
const DOCS = {
  camille:[['bilan_initial_camille_roussel.pdf','pdf',284e3,'5 mars 2026','Taille, poids, antécédent au genou et objectif repris dans la fiche'],['photos_posture_mars.jpg','img',1.8e6,'5 mars 2026','Photos de face et de profil, rangées sans lecture'],['programme_cycle_3.pdf','pdf',96e3,'2 novembre 2026','Programme remis à Camille']],
  hugo:[['questionnaire_sante_hugo.pdf','pdf',120e3,'15 septembre 2025','Questionnaire de santé signé']],
  paul:[['consignes_kine_paul.pdf','pdf',210e3,'7 avril 2026','Consignes du kinésithérapeute après la prothèse de hanche'],['questionnaire_sante_paul.pdf','pdf',118e3,'7 avril 2026','Questionnaire de santé signé']],
};
const NOTES0 = {
  camille:[['2 décembre','A repris le vélo pour aller au travail, 25 minutes par trajet.'],['18 novembre',"Vise 70 kg pour février, puis 68 kg avant l'été."],['5 mars',"Premier rendez-vous. Ancienne handballeuse, a arrêté après l'opération du genou."]],
  hugo:[['25 novembre','Veut tester son max au développé couché avant Noël.'],['15 septembre','Premier rendez-vous. Mange peu le midi, on travaille sur des collations faciles.']],
};
const POOL = {
  force:[['Squat barre','kg'],['Développé couché','kg'],['Soulevé de terre','kg'],['Rowing barre','kg'],['Tractions lestées','kg'],['Développé militaire','kg']],
  hyper:[['Presse à cuisses','kg'],['Fentes bulgares','kg'],['Hip thrust','kg'],['Rowing haltère','kg'],['Développé incliné haltères','kg'],['Leg curl','kg']],
  endu:[['Rameur','min'],['Vélo assault','s'],['Fractionné 30/30','min'],['Corde à sauter','s'],['Burpees','r']],
  mobi:[['90/90 hanches','s'],['Rotation thoracique','r'],['Chevilles au mur','r'],['Appui unipodal','s'],['Étirement des fléchisseurs','s']],
  recup:[['Respiration et étirements','min'],['Vélo léger','min'],['Mobilité globale','min']],
};
const TT = {force:['Force haut du corps','Force bas du corps'], hyper:['Renfo bas du corps','Renfo haut du corps','Full body'], endu:['Fractionné','Cardio continu','Circuit cardio'], mobi:['Mobilité et équilibre','Mobilité du dos'], recup:['Récupération active','Étirements']};
const NOTE_POOL = ["Bonne séance, technique propre jusqu'à la dernière série.", 'Fatigue en fin de séance, on garde les mêmes charges la prochaine fois.', 'Nuit courte, séance allégée de deux séries.', 'Progression nette, on monte de 2,5 kg.', 'Légère gêne signalée, à surveiller la semaine prochaine.', 'Très bonne énergie, on a ajouté un bloc de gainage.'];
const HUGO_ROWS = [
  ['15/09/2025','71,0','60','80','Premier bilan, technique à reprendre au squat'],
  ['29/09/2025','71,4','62,5','82,5',''],
  ['13/10/2025','71,9','62,5','85','Mange plus le soir, bien'],
  ['27/10/2025','72,1','65','87,5',''],
  ['10/11/2025','72,6','65','90','Épaule D légèrement douloureuse'],
  ['24/11/2025','72,4','67,5','90',''],
  ['08/12/2025','73,0','67,5','92,5',''],
  ['22/12/2025','73,3','70','95','Vacances, 2 semaines sans salle'],
  ['12/01/2026','73,1','70','92,5','Reprise'],
  ['26/01/2026','73,8','72,5','95',''],
  ['09/02/2026','74,2','72,5','97,5','Record au squat'],
  ['23/02/2026','74,5','75','100',''],
];
const FIELDS = {date:'Date', first:'Prénom', last:'Nom', poids:'Poids', mg:'Masse grasse', taille:'Tour de taille', squat:'Squat', dc:'Développé couché', sdt:'Soulevé de terre', vma:'VMA', note:'Note', skip:'Ignorer'};
const KIND = {pdf:'PDF', xls:'XLS', csv:'CSV', img:'JPG', doc:'DOC', txt:'TXT'};
const KIND_L = {pdf:'Document PDF', xls:'Classeur Excel', csv:'Fichier CSV', img:'Photo', doc:'Document Word', txt:'Fichier texte'};
const MONTHS_N = [58, 61, 70, 66, 72, 64, 41, 38, 74, 81, 92, 14];

/* =========================================================
   État
   ========================================================= */
function hugoSession() {
  const s = (kg, reps, prev, done = false) => ({kg, reps, prev, done});
  return {
    who:'hugo', ti:'Force haut du corps', k:'force', start: Date.now() - (21 * 60 + 12) * 1000, paused:0, pauseAt:0, rpe:null, note:'',
    ex:[
      {n:'Développé couché', g:'Poussée', mode:'reps', rest:150, sets:[s(80,6,'77,5 × 6',true), s(80,6,'77,5 × 6',true), s(80,5,'77,5 × 6',true), s(80,6,'77,5 × 5')]},
      {n:'Rowing barre', g:'Tirage', mode:'reps', rest:120, sets:[s(70,8,'67,5 × 8'), s(70,8,'67,5 × 8'), s(70,8,'67,5 × 8'), s(70,8,'67,5 × 7')]},
      {n:'Développé militaire haltères', g:'Poussée', mode:'reps', rest:90, sets:[s(22,10,'20 × 10'), s(22,10,'20 × 10'), s(22,10,'20 × 9')]},
      {n:'Tractions lestées', g:'Tirage', mode:'reps', rest:120, sets:[s(10,6,'+7,5 × 6'), s(10,6,'+7,5 × 6'), s(10,6,'+7,5 × 5')]},
    ],
  };
}
const S = {
  plan:'trial', previews:2, peek:false,
  cf:{q:'', st:'tous', formule:'', sort:'last', view:'liste'},
  ctab:{}, chart:{}, notes:{}, docs:{},
  live: hugoSession(), rest:null, saved:[],
  libq:'', libg:'Tout', startFor:null, loginMode:'in',
  imports:[
    {id:1, name:'bilan_initial_camille_roussel.pdf', kind:'pdf', size:284e3, st:'done', target:'camille', sum:'Importé le 5 mars dans la fiche de Camille Roussel : taille, poids de départ, antécédent au genou et objectif.'},
    {id:2, name:'suivi_hugo_2025.xlsx', kind:'xls', size:41e3, st:'review', target:'hugo', match:96, head:['Date','Poids (kg)','DC max','Squat max','Remarques'], map:['date','poids','dc','squat','note'], rows:HUGO_ROWS},
    {id:3, name:'carnet_paul_IMG_2231.jpg', kind:'img', size:2.3e6, st:'review', target:'paul', match:88, found:[
      {sel:true, k:'Mesure, appui unipodal', txt:'12/10 : unipodal G 14 s, D 19 s'},
      {sel:true, k:'Mesure, lever de chaise', txt:'12/10 : lever de chaise 30 s = 11'},
      {sel:true, k:'Note', txt:"Douleur hanche D en montant l'escalier, surveiller"},
      {sel:true, k:'Objectif', txt:'Remarcher 1 h en forêt sans canne'},
      {sel:false, k:'Ligne illisible, ignorée', txt:'… prévoir ??? avec sa fille'},
    ]},
  ],
  isel:2, seq:3, importFor:null,
};
const canPro = () => S.plan !== 'free' || S.peek;
const elapsed = () => S.live ? (S.live.pauseAt || Date.now()) - S.live.start - S.live.paused : 0;

/* =========================================================
   Calculs
   ========================================================= */
function series(c, k) {
  c._s ??= {};
  if (c._s[k]) return c._s[k];
  const M = METRICS[k], [a, b] = c.m[k];
  const r = rng(c.seed * 31 + k.charCodeAt(0) * 7 + k.length);
  const start = pd(c.since), end = addD(T0, c.status === 'pause' ? -c.ago : 0);
  const pts = [];
  if (c.single || end <= start) { pts.push({d:start, v:a}); return (c._s[k] = pts); }
  const total = end - start;
  const noise = k === 'poids' ? .45 : Math.abs(b - a) * .05;
  const rd = v => M.r ? Math.round(v / M.r) * M.r : +v.toFixed(M.d);
  for (let i = 0; ; i += M.step) {
    const d = addD(start, i);
    if (d > end) break;
    const x = (d - start) / total;
    let v = a + (b - a) * (1 - Math.pow(1 - x, 1.7));
    if (c.summer && k === 'poids') {
      const ph = (d - new Date(d.getFullYear(), 6, 1)) / (62 * DAY);
      if (ph > 0 && ph < 1) v += c.summer * Math.sin(Math.PI * ph);
    }
    if (i > 0) v += (r() - .5) * 2 * noise;
    pts.push({d, v:rd(v)});
  }
  const last = pts[pts.length - 1];
  if (end - last.d > M.step * DAY / 2) pts.push({d:end, v:b});
  else { last.d = end; last.v = b; }
  return (c._s[k] = pts);
}
const current = (c, k) => series(c, k).at(-1).v;
function progress(c, k = c.main) {
  const [a, , g] = c.m[k];
  if (c.single || g === a) return 0;
  return Math.max(0, Math.min(1, (current(c, k) - a) / (g - a)));
}
function sessionDates(c) {
  if (c._sd) return c._sd;
  const out = [], start = pd(c.since), end = addD(T0, c.status === 'pause' ? -c.ago : 0);
  for (let i = 0, n = 0; ; n++) {
    const d = addD(start, i);
    if (d > end) break;
    if (!(d.getMonth() === 7 && d.getDate() < 22)) out.push(d.getTime());
    i += n % 2 ? 4 : 3;
  }
  return (c._sd = out);
}
function genSession(c, k, date, r) {
  const pool = POOL[k];
  const picks = [...pool].sort(() => r() - .5).slice(0, k === 'recup' ? 2 : 4);
  let vol = 0, sets = 0;
  const base = c.m.squat ? c.m.squat[1] * .6 : c.m.dc ? c.m.dc[1] * .6 : 30;
  const ex = picks.map(([n, u]) => {
    const s = 3 + Math.floor(r() * 2); sets += s;
    if (u === 'kg') { const kg = Math.round(base * (.5 + r() * .6) / 2.5) * 2.5, reps = [5, 6, 8, 10, 12][Math.floor(r() * 5)]; vol += s * reps * kg; return [n, `${s} × ${reps} à ${fmtN(kg, kg % 1 ? 1 : 0)} kg`]; }
    if (u === 'min') return [n, `${s} × ${2 + Math.floor(r() * 4)} min`];
    if (u === 's') return [n, `${s} × ${[20, 30, 40, 45][Math.floor(r() * 4)]} s`];
    return [n, `${s} × ${[8, 10, 12, 15][Math.floor(r() * 4)]}`];
  });
  return {who:[c.id], date, k, ti:TT[k][Math.floor(r() * TT[k].length)], dur:[45, 50, 55, 60, 60, 75][Math.floor(r() * 6)], sets, vol:Math.round(vol / 10) * 10, rpe:5 + Math.floor(r() * 4), note:NOTE_POOL[Math.floor(r() * NOTE_POOL.length)], ex};
}
function history(c) {
  const out = [];
  S.saved.filter(x => x.who.includes(c.id)).forEach(x => out.push(x));
  RECAPS.filter(x => x.who.includes(c.id)).forEach(x => out.push({...x, date:addD(T0, -x.d)}));
  if (c.ago == null) return out.sort((a, b) => b.date - a.date);
  const r = rng(c.seed * 13 + 5), since = pd(c.since);
  let d = addD(T0, -(c._origAgo ?? c.ago));
  if (out.some(o => +o.date === +d)) d = addD(d, -(3 + Math.floor(r() * 2)));
  while (out.length < 8 && d >= since) {
    out.push(genSession(c, c.types[out.length % c.types.length], d, r));
    d = addD(d, -(3 + Math.floor(r() * 2)));
  }
  return out.sort((a, b) => b.date - a.date);
}
function liveStats() {
  const L = S.live; let done = 0, total = 0, vol = 0;
  if (!L) return {done, total, vol};
  L.ex.forEach(e => e.sets.forEach(s => {
    total++;
    if (s.done) { done++; if (e.mode === 'reps') { const kg = num(s.kg), reps = num(s.reps); if (kg > 0 && reps > 0) vol += kg * reps; } }
  }));
  return {done, total, vol};
}
function bestSet(e) {
  const ds = e.sets.filter(s => s.done);
  if (!ds.length) return 'non faite';
  if (e.mode === 'time') return `${ds.length} × ${esc(ds[0].reps)} s`;
  const b = ds.reduce((m, s) => (num(s.kg) || 0) > (num(m.kg) || 0) ? s : m, ds[0]);
  const kg = num(b.kg);
  return `${plural(ds.length, 'série')}, meilleure ${kg > 0 ? fmtN(kg, kg % 1 ? 1 : 0) + ' kg × ' : ''}${esc(b.reps)}`;
}

/* =========================================================
   Petits composants
   ========================================================= */
const tone = id => [...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 4;
const av = (c, sz = '') => `<span class="av ${sz} t${tone(c.id)}" aria-hidden="true">${esc((c.first[0] || '') + (c.last[0] || ''))}</span>`;
const plate = k => `<span class="plate" data-k="${k}" title="${TYPES[k].l} : disque de ${TYPES[k].kg} kg"></span>`;
const statusChip = c => c.status === 'actif' ? '<span class="chip ok">Actif</span>' : c.status === 'pause' ? '<span class="chip">En pause</span>' : '<span class="chip info">Prospect</span>';
const fv = (k, v) => `${fmtN(v, METRICS[k].d)} ${METRICS[k].u}`;
function lockCard(t, p) {
  return `<div class="lock"><div class="lock-card"><span class="tag">${ic('lock')}Pro</span><h3>${t}</h3><p>${p}</p><div class="acts">${S.previews > 0 ? `<button class="btn ink" data-act="peek">Utiliser un aperçu (${plural(S.previews, 'restant')})</button>` : ''}<a class="btn" href="#offres">Voir les offres</a></div></div></div>`;
}
function spark(c) {
  const pts = series(c, c.main);
  if (pts.length < 2) return '<svg viewBox="0 0 72 24" aria-hidden="true"><line x1="1" x2="71" y1="12" y2="12" style="stroke:var(--rule2)" stroke-dasharray="2 3"/></svg>';
  const vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs);
  const X = i => 1 + i / (pts.length - 1) * 70, Y = v => hi === lo ? 12 : 21 - (v - lo) / (hi - lo) * 18;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.v).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 72 24" aria-hidden="true"><path d="${d}" fill="none" style="stroke:var(--ink3)" stroke-width="1.5" stroke-linejoin="round"/><circle cx="${X(pts.length - 1).toFixed(1)}" cy="${Y(vs.at(-1)).toFixed(1)}" r="2.8" style="fill:var(--blue)"/></svg>`;
}
function trendCell(c) {
  const k = c.main, [a, , g] = c.m[k];
  if (c.single) return `<span class="trend">${spark(c)}<span class="flat">Bilan à faire</span></span>`;
  const dv = current(c, k) - a, good = Math.sign(dv) === Math.sign(g - a);
  return `<span class="trend">${spark(c)}<span class="${good ? 'good' : 'flat'} num">${sgn(dv, METRICS[k].d)} ${METRICS[k].u}</span></span>`;
}
function packCell(c) {
  if (!c.pack) return `<span class="muted">${c.status === 'prospect' ? 'Aucun' : 'Mensuel'}</span>`;
  const [u, t] = c.pack, left = t - u, n = Math.min(10, t), on = Math.round(u / t * n);
  return `<span class="pack" title="${u} séances faites sur ${t}"><span class="cells">${Array.from({length:n}, (_, i) => `<i class="${i < on ? (left <= 1 ? 'end' : 'on') : ''}"></i>`).join('')}</span><span class="num">${u}/${t}</span></span>`;
}

/* =========================================================
   Coquille : rail latéral et barre du haut
   ========================================================= */
function sideHTML(route) {
  const cur = (...n) => n.includes(route) ? ' aria-current="page"' : '';
  let box;
  if (S.plan === 'trial') box = `<a class="plan-box" href="#offres"><b>Essai Pro, jour 12 sur 30</b>Encore 18 jours pour tout tester.<div class="days" aria-hidden="true">${Array.from({length:30}, (_, i) => `<i class="${i < 11 ? 'on' : i === 11 ? 'now' : ''}"></i>`).join('')}</div></a>`;
  else if (S.plan === 'free') box = `<a class="plan-box" href="#offres"><b>Plan Gratuit</b>${plural(S.previews, 'aperçu')} Pro ce mois-ci. Voir Pro.</a>`;
  else box = '<a class="plan-box" href="#offres"><b>Pro</b>Prochain prélèvement le 3 janvier 2027.</a>';
  return `<a class="brand" href="#aujourdhui" aria-label="Kilo, aujourd'hui">${LOGO}<b>kilo</b></a>
  <nav class="nav" aria-label="Navigation principale">
    <a href="#aujourdhui"${cur('aujourdhui')}>${ic('today')}Aujourd'hui</a>
    <a href="#clients"${cur('clients', 'client')}>${ic('users')}Clients<span class="count num">${CLIENTS.length}</span></a>
    <a href="#seance"${cur('seance')}>${ic('timer')}Séance${S.live ? `<span class="live-dot"></span><span class="count num" data-clock>${clock(elapsed())}</span>` : ''}</a>
    <a href="#import"${cur('import')}>${ic('upload')}Importer</a>
    <a href="#stats"${cur('stats')}>${ic('chart')}Statistiques${S.plan === 'free' && !S.peek ? '<span class="pro">Pro</span>' : ''}</a>
    <a href="#offres"${cur('offres')}>${ic('card')}Offres</a>
  </nav>
  <div class="side-foot">${box}
    <div class="coach"><span class="av sm">MD</span><div><b>Malik Durand</b><span>Coach indépendant</span></div><a class="icon-btn" href="#connexion" aria-label="Se déconnecter" title="Se déconnecter">${ic('out')}</a></div>
    <p class="demo-note">Prototype, données d'exemple.</p>
  </div>`;
}
function topHTML() {
  const chip = S.plan === 'trial' ? '<a class="chip trial" href="#offres"><span>Essai Pro<span class="long">&nbsp;: 18 jours restants</span></span></a>'
    : S.plan === 'free' ? '<a class="chip line" href="#offres">Plan Gratuit</a>' : '<a class="chip info" href="#offres">Pro</a>';
  return `<div class="top-in">
    <button class="icon-btn menu" data-act="nav-open" aria-label="Ouvrir le menu">${ic('menu')}</button>
    <a class="brand-m" href="#aujourdhui" aria-label="Kilo">${LOGO}<b>kilo</b></a>
    <div class="top-search">${ic('search')}<input id="q" type="search" placeholder="Rechercher un client" autocomplete="off" aria-label="Rechercher un client"><div class="q-res" id="q-res" hidden></div></div>
    <div class="top-r">${chip}<a class="btn pri sm" href="#seance">${ic('timer')}${S.live ? 'Séance en cours' : 'Nouvelle séance'}</a></div>
  </div>`;
}

/* =========================================================
   Vue : Aujourd'hui
   ========================================================= */
function vToday() {
  const today = WEEK.filter(s => s.d === 3);
  const done = today.filter(s => s.s === 'done').length;
  const next = today.find(s => s.s === 'plan');
  let lede = `${plural(today.length, 'séance')} aujourd'hui, ${done} déjà ${done > 1 ? 'faites' : 'faite'}.`;
  if (S.live) lede += ` ${esc(C[S.live.who].first)} est en séance en ce moment.`;
  else if (next) lede += ` Prochaine à ${hh(next.t)} avec ${esc(next.who.map(id => C[id].first).join(', '))}.`;
  const wk = WEEK.filter(s => s.s !== 'cancel');
  const wkDone = WEEK.filter(s => s.s === 'done').length, wkNext = WEEK.filter(s => s.s === 'plan').length;
  const mins = wk.reduce((a, s) => a + s.min, 0), minsDone = WEEK.filter(s => s.s === 'done').reduce((a, s) => a + s.min, 0);
  const cnt = st => CLIENTS.filter(c => c.status === st).length;
  const recaps = [...S.saved.map(x => ({...x, when:"Aujourd'hui"})), ...RECAPS.map(x => ({...x, when:(x.d === 0 ? "Aujourd'hui, " : 'Hier, ') + x.t}))].slice(0, 2);
  return `<div class="head">
    <div class="head-t"><h1>Jeudi 3 décembre</h1><p class="lede">${lede}</p></div>
    <div class="head-a"><button class="btn" data-act="add-client">${ic('plus')}Ajouter un client</button><a class="btn pri" href="#seance">${ic('timer')}${S.live ? 'Reprendre la séance' : 'Nouvelle séance'}</a></div>
  </div>
  <div class="grid">
    <section class="panel c8">
      <div class="panel-h"><div><h2>Semaine 49</h2><p>Du lundi 30 novembre au dimanche 6 décembre</p></div><span class="muted">${wkDone} faites, ${S.live ? '1 en cours, ' : ''}${wkNext} à venir</span></div>
      <div class="panel-b">
        <div class="fig barbell" data-chart="week" role="img" aria-label="Semaine 49 : ${WEEK.length} séances, une barre chargée de disques, un disque par séance."></div>
        <div class="legend">${Object.entries(TYPES).map(([k, t]) => `<span><i class="sw ${k === 'recup' ? 'w' : ''}" style="--c:${t.c}"></i>${t.l}</span>`).join('')}<i class="sw-gap"></i><span><i class="sw" style="--c:var(--ink)"></i>Faite</span><span><i class="sw plan"></i>Prévue</span><span><i class="sw cancel"></i>Annulée</span></div>
      </div>
    </section>
    <section class="panel c4 kpis" aria-label="Chiffres de la semaine">
      <div class="kpi"><span class="kpi-l">Clients actifs</span><b class="kpi-n">${cnt('actif')}</b><span class="kpi-s">${cnt('pause')} en pause, ${cnt('prospect')} prospects</span></div>
      <div class="kpi"><span class="kpi-l">Séances cette semaine</span><b class="kpi-n">${wk.length}</b><span class="kpi-s up">+4 sur la semaine 48</span></div>
      <div class="kpi"><span class="kpi-l">Présence sur 30 jours</span><b class="kpi-n">94<small>%</small></b><span class="kpi-s">5 annulations sur 86</span></div>
      <div class="kpi"><span class="kpi-l">Heures coachées</span><b class="kpi-n">${Math.floor(mins / 60)}<small>h</small>${String(mins % 60).padStart(2, '0')}</b><span class="kpi-s">dont ${Math.floor(minsDone / 60)} h ${String(minsDone % 60).padStart(2, '0')} faites</span></div>
    </section>
    <section class="panel c8">
      <div class="panel-h"><div><h2>Programme du jour</h2><p>Il est 12 h 52</p></div><a class="link" href="#clients">Tous les clients</a></div>
      <ul class="slots">${today.map(slotHTML).join('')}</ul>
    </section>
    <div class="c4 col">
      <section class="panel"><div class="panel-h"><h2>À relancer</h2><span class="chip bad">${ATTN.length}</span></div>
        <ul class="alerts">${ATTN.map(a => `<li><span class="ic ${a.tone}">${ic(a.icon)}</span><div><b>${esc(fullName(C[a.id]))}</b><p>${a.t}. ${a.d}</p><button class="link" data-act="attn" data-id="${a.id}">${a.act}</button></div></li>`).join('')}</ul></section>
      <section class="panel"><div class="panel-h"><h2>Derniers récaps</h2></div>
        <ul class="recaps">${recaps.map(r => { const c = C[r.who[0]]; return `<li><div class="recap-h">${plate(r.k)}<a href="#client-${c.id}" data-tab="seances">${esc(fullName(c))}</a><span>${r.when}</span></div><div class="recap-nums"><span><b>${r.dur}</b> min</span><span><b>${r.sets}</b> séries</span>${r.vol ? `<span><b>${fmtN(r.vol, 0)}</b> kg soulevés</span>` : ''}<span>RPE <b>${r.rpe ?? '–'}</b></span></div><p class="recap-note">${esc(r.note)}</p></li>`; }).join('')}</ul></section>
    </div>
  </div>`;
}
function slotHTML(s) {
  const cs = s.who.map(id => C[id]), group = cs.length > 1;
  const nm = group ? (cs.length === 2 ? `${cs[0].first} et ${cs[1].first} ${cs[1].last}` : 'Groupe prépa physique') : fullName(cs[0]);
  const href = group ? '#clients' : `#client-${cs[0].id}`;
  const sub = group ? (cs.length === 2 ? 'Duo' : cs.map(c => c.first).join(', ')) : cs[0].goal;
  const avs = group ? `<span class="av-stack">${cs.map(c => av(c, 'sm')).join('')}</span>` : av(cs[0]);
  let act = '';
  if (s.s === 'done') act = `<span class="state">${ic('check')}Faite</span>${group ? '' : `<a class="link" href="${href}" data-tab="seances">Récap</a>`}`;
  else if (s.s === 'live') act = `<span class="chip live"><i></i><span data-clock>${clock(elapsed())}</span></span><a class="btn pri sm" href="#seance">Reprendre</a>`;
  else if (s.s === 'plan') { const [h, m] = s.t.split(':').map(Number), dm = h * 60 + m - NOW_MIN; act = `<span class="when">dans ${dm >= 60 ? `${Math.floor(dm / 60)} h ${String(dm % 60).padStart(2, '0')}` : dm + ' min'}</span><button class="btn sm" data-act="start-for" data-id="${s.who[0]}" data-k="${s.k}" data-ti="${esc(s.ti)}">Lancer</button>`; }
  return `<li class="slot ${s.s}">
    <div class="slot-time"><b>${s.t}</b><span>${s.min} min</span></div>
    <div class="slot-who">${avs}<div><a href="${href}">${esc(nm)}</a> <small>${esc(sub)}</small>
      <div class="slot-meta"><span>${plate(s.k)}${esc(s.ti)}</span><span>${ic(PLACE_IC[s.pl] || 'gym')}${esc(s.pl)}</span></div></div></div>
    <div class="slot-act">${act}</div>
  </li>`;
}
function drawWeek(el) {
  const W = el.clientWidth, H = el.clientHeight;
  if (W < 40) return;
  const ml = 4, mr = 4, mt = 26, mb = 46, cw = (W - ml - mr) / 7, pH = H - mt - mb, by = mt + pH / 2;
  const pw = Math.max(7, Math.min(15, cw / 8)), gap = Math.max(2, pw * .3);
  const hOf = min => pH * (.4 + .6 * (Math.min(90, Math.max(30, min)) - 30) / 60);
  let g = `<defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.5" height="4" style="fill:var(--ink3)"/></pattern></defs>`;
  g += `<rect x="${ml + 3 * cw + 2}" y="0" width="${cw - 4}" height="${H}" rx="7" style="fill:var(--yellow-t)"/>`;
  g += `<rect x="${ml + 10}" y="${by - 2.5}" width="${W - ml - mr - 20}" height="5" rx="2.5" style="fill:var(--steel)"/>`;
  g += `<rect x="${ml}" y="${by - 10}" width="7" height="20" rx="2" style="fill:var(--ink2)"/><rect x="${W - mr - 7}" y="${by - 10}" width="7" height="20" rx="2" style="fill:var(--ink2)"/>`;
  for (let d = 0; d < 7; d++) {
    const ss = WEEK.filter(s => s.d === d).sort((a, b) => a.t.localeCompare(b.t));
    const cx = ml + cw * d + cw / 2, gw = ss.length * pw + Math.max(0, ss.length - 1) * gap;
    let x = cx - gw / 2;
    ss.forEach(s => {
      const h = hOf(s.min), y = by - h / 2, col = TYPES[s.k].c, w = s.k === 'recup';
      const names = s.who.map(id => C[id].first).join(', ');
      const lab = { done:'faite', live:'en cours', plan:'prévue', cancel:'annulée' }[s.s];
      const to = s.who.length > 1 ? 'clients' : 'client-' + s.who[0];
      let p = '';
      if (s.s === 'cancel') p = `<rect x="${x}" y="${y}" width="${pw}" height="${h}" rx="${pw * .35}" style="fill:url(#hatch);stroke:var(--ink3)" stroke-width="1"/>`;
      else if (s.s === 'plan') p = `<rect x="${x + .75}" y="${y + .75}" width="${pw - 1.5}" height="${h - 1.5}" rx="${pw * .35}" style="fill:var(--raise);stroke:${w ? 'var(--ink2)' : col}" stroke-width="1.75"/>`;
      else {
        p = `<rect x="${x}" y="${y}" width="${pw}" height="${h}" rx="${pw * .35}" style="fill:${col}${w ? ';stroke:var(--ink)' : ''}" stroke-width="1.5"/><rect x="${x + pw * .2}" y="${y + 4}" width="${pw * .16}" height="${h - 8}" rx="1" fill="#fff" opacity=".28"/>`;
        if (s.s === 'live') p += `<circle cx="${x + pw / 2}" cy="${y - 8}" r="4" style="fill:var(--yellow);stroke:var(--ink)" stroke-width="1.5"/>`;
      }
      g += `<g data-act="go" data-to="${to}" style="cursor:pointer"><title>${JOURS_L[addD(T0, d - 3).getDay()]} ${s.t}, ${esc(names)} : ${TYPES[s.k].l}, ${s.min} min, ${lab}</title>${p}</g>`;
      x += pw + gap;
    });
    const n = ss.filter(s => s.s !== 'cancel').length, date = addD(T0, d - 3), isT = d === 3;
    if (n) g += `<text x="${cx}" y="${mt - 11}" text-anchor="middle" style="fill:var(--ink2);font-size:13px;stroke:none">${n}</text>`;
    g += `<text x="${cx}" y="${H - 25}" text-anchor="middle" style="fill:${isT ? 'var(--ink)' : 'var(--ink2)'};font-size:13px;stroke:none;font-weight:${isT ? 700 : 400}">${isT && cw > 84 ? "aujourd'hui" : JOURS[date.getDay()]}</text>`;
    g += `<text x="${cx}" y="${H - 6}" text-anchor="middle" style="fill:var(--ink);font-size:15px;font-weight:700;stroke:none">${date.getDate()}</text>`;
  }
  el.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true">${g}</svg>`;
}

/* =========================================================
   Vue : Clients
   ========================================================= */
function vClients() {
  const cnt = st => CLIENTS.filter(c => c.status === st).length, act = cnt('actif');
  const formules = ['Individuel', 'Duo', 'Small group', 'À distance'];
  return `<div class="head">
    <div class="head-t"><h1>Clients</h1><p class="lede">${act} actifs, ${cnt('pause')} en pause et ${cnt('prospect')} prospects.</p></div>
    <div class="head-a"><a class="btn" href="#import">${ic('upload')}Importer des fichiers</a><button class="btn pri" data-act="add-client">${ic('plus')}Ajouter un client</button></div>
  </div>
  ${S.plan === 'free' && act > 5 ? `<div class="banner">${ic('lock')}<p><b>Plan Gratuit : 5 clients actifs inclus.</b> Vous en suivez ${act}. Les fiches restent consultables, mais seules les 5 plus récentes peuvent recevoir de nouvelles séances.</p><a class="btn sm ink" href="#offres">Passer à Pro</a></div>` : ''}
  <div class="toolbar">
    <label class="search">${ic('search')}<input class="inp" id="cl-q" type="search" placeholder="Nom, objectif…" value="${esc(S.cf.q)}" aria-label="Filtrer les clients"></label>
    <div class="seg" role="group" aria-label="Statut">${[['tous','Tous'],['actif','Actifs'],['pause','En pause'],['prospect','Prospects']].map(([v, l]) => `<button data-act="cf-st" data-v="${v}" aria-pressed="${S.cf.st === v}">${l}</button>`).join('')}</div>
    <select class="inp" id="cl-formule" aria-label="Formule"><option value="">Toutes les formules</option>${formules.map(f => `<option ${S.cf.formule === f ? 'selected' : ''}>${f}</option>`).join('')}</select>
    <select class="inp" id="cl-sort" aria-label="Trier par">${[['last','Dernière séance'],['name','Nom'],['prog','Avancement'],['pack','Forfait presque fini']].map(([v, l]) => `<option value="${v}" ${S.cf.sort === v ? 'selected' : ''}>Tri : ${l}</option>`).join('')}</select>
    <span class="sp"></span>
    <div class="seg" role="group" aria-label="Affichage">${[['liste','Liste'],['formule','Par formule']].map(([v, l]) => `<button data-act="cf-view" data-v="${v}" aria-pressed="${S.cf.view === v}">${l}</button>`).join('')}</div>
  </div>
  <div id="cl-list">${clientList()}</div>`;
}
function filteredClients() {
  const q = norm(S.cf.q), f = S.cf;
  let list = CLIENTS.filter(c => (f.st === 'tous' || c.status === f.st) && (!f.formule || c.formule === f.formule) && (!q || norm(`${c.first} ${c.last} ${c.goal} ${c.formule}`).includes(q)));
  const left = c => c.pack ? c.pack[1] - c.pack[0] : 999;
  const sorters = {
    last:(a, b) => (a.ago ?? 999) - (b.ago ?? 999),
    name:(a, b) => a.last.localeCompare(b.last, 'fr'),
    prog:(a, b) => progress(b) - progress(a),
    pack:(a, b) => left(a) - left(b),
  };
  return list.sort(sorters[f.sort] || sorters.last);
}
function clientList() {
  const list = filteredClients();
  if (!list.length) return `<section class="panel"><div class="empty">Aucun client ne correspond. <button class="link" data-act="cf-reset">Effacer les filtres</button></div></section>`;
  if (S.cf.view === 'formule') {
    return `<div class="board-cols">${['Individuel', 'Duo', 'Small group', 'À distance'].map(f => {
      const xs = list.filter(c => c.formule === f);
      return `<div class="bcol"><div class="bcol-h"><h3>${f}</h3><span>${xs.length}</span></div>${xs.map(c => `<a class="ccard" href="#client-${c.id}"><div class="who">${av(c)}<div><b>${esc(fullName(c))}</b><small>${esc(c.goal)}</small></div></div><div class="ccard-f"><span>${relDay(c.ago)}</span>${statusChip(c)}</div>${c.pack ? `<div class="ccard-f">${packCell(c)}</div>` : ''}</a>`).join('') || '<p class="muted" style="padding:4px">Aucun client</p>'}</div>`;
    }).join('')}</div>`;
  }
  return `<section class="panel"><div class="tbl"><table class="stack">
    <thead><tr><th>Client</th><th>Objectif</th><th>Formule</th><th>Dernière séance</th><th>Forfait</th><th>Évolution</th><th>Statut</th></tr></thead>
    <tbody>${list.map(c => `<tr class="rowlink" data-act="go" data-to="client-${c.id}" tabindex="0">
      <td><div class="who">${av(c)}<div><b>${esc(fullName(c))}</b><small>${c.age ? c.age + ' ans' : 'Âge à compléter'}</small></div></div></td>
      <td data-l="Objectif">${esc(c.goal)}</td>
      <td data-l="Formule" class="hide-s nowrap">${esc(c.formule)}</td>
      <td data-l="Dernière séance" class="nowrap">${relDay(c.ago)}</td>
      <td data-l="Forfait">${packCell(c)}</td>
      <td data-l="Évolution">${trendCell(c)}</td>
      <td data-l="Statut">${statusChip(c)}</td>
    </tr>`).join('')}</tbody></table></div></section>`;
}
const renderList = () => { const el = $('#cl-list'); if (el) el.innerHTML = clientList(); };

/* =========================================================
   Vue : fiche client
   ========================================================= */
const RANGES = [['1m','1 mois',31],['3m','3 mois',92],['6m','6 mois',183],['tout','Tout',1e5]];
const chartState = c => (S.chart[c.id] ??= {k:c.main, range:'tout', goal:true, ses:true});
function rangePts(c, st) {
  const all = series(c, st.k), days = RANGES.find(r => r[0] === st.range)[2], end = all.at(-1).d;
  let pts = all.filter(p => p.d >= addD(end, -days));
  if (pts.length < 2) pts = all.slice(-2);
  return pts;
}
function chartTitle(c, st) {
  const pts = rangePts(c, st), M = METRICS[st.k];
  if (pts.length < 2) return `Première mesure le ${dLong(pts[0].d)}`;
  const dv = pts.at(-1).v - pts[0].v;
  if (Math.abs(dv) < Math.pow(10, -M.d) / 2) return `Stable depuis le ${dLong(pts[0].d)}`;
  return `${sgn(dv, M.d)} ${M.u} depuis le ${dLong(pts[0].d)}`;
}
function chartSub(c, st) {
  const M = METRICS[st.k], [a, , g] = c.m[st.k], cur = current(c, st.k);
  const done = g === a || (cur - a) / (g - a) >= 1;
  return `${M.l}, ${M.how}. ${done ? 'Objectif atteint.' : `Objectif ${fv(st.k, g)}, encore ${fv(st.k, Math.abs(g - cur))}.`}`;
}
function vClient(id) {
  const c = C[id];
  if (!c) return `<div class="empty">Ce client n'existe pas ou plus. <a class="link" href="#clients">Retour aux clients</a></div>`;
  const tab = S.ctab[id] || 'suivi';
  const facts = [
    ['Âge', c.age ? `${c.age} ans` : '—'], ['Taille', c.h ? `${fmtN(c.h / 100, 2)} m` : '—'], ['Rythme', c.rythme], ['Lieu', c.place],
    ['Suivi depuis le', dLong(pd(c.since))], ['Forfait', c.pack ? `${c.pack[0]} séances sur ${c.pack[1]}` : c.status === 'prospect' ? 'Aucun' : 'Abonnement mensuel'],
    ['Téléphone', c.phone], ['Email', c.mail],
  ];
  const tabs = [['suivi', 'Suivi'], ['seances', 'Séances'], ['docs', 'Documents'], ['notes', 'Notes']];
  return `<a class="back" href="#clients">${ic('left')}Clients</a>
  <div class="profile">${av(c, 'lg')}
    <div class="profile-t"><h1>${esc(fullName(c))}</h1><div class="chips">${statusChip(c)}<span class="chip">${esc(c.goal)}</span><span class="chip line">${esc(c.formule)}</span></div></div>
    <div class="head-a"><button class="btn" data-act="import-for" data-id="${c.id}">${ic('upload')}Ajouter un document</button><button class="btn pri" data-act="start-for" data-id="${c.id}" data-k="${c.types[0]}">${ic('timer')}Lancer une séance</button></div>
  </div>
  <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <div class="tabs" role="tablist" aria-label="Sections de la fiche">${tabs.map(([v, l]) => `<button role="tab" aria-selected="${tab === v}" data-act="ctab" data-id="${c.id}" data-v="${v}">${l}${v === 'suivi' && !canPro() ? ic('lock', 'lockmini') : ''}</button>`).join('')}</div>
  <div id="ctab">${({suivi:tabSuivi, seances:tabSeances, docs:tabDocs, notes:tabNotes})[tab](c)}</div>`;
}
function tabSuivi(c) {
  const st = chartState(c), locked = !canPro();
  const nx = WEEK.find(w => w.who.includes(c.id) && (w.s === 'plan' || (w.s === 'live' && S.live)));
  const foot = S.plan === 'trial' ? '<div class="chart-foot trial">Fonction Pro, ouverte pendant votre essai. Encore 18 jours.</div>'
    : S.plan === 'free' && S.peek ? '<div class="chart-foot trial">Aperçu Pro ouvert jusqu’à la fin de votre visite.</div>' : '';
  return `<div class="grid">
    <section class="panel c8 lockable ${locked ? 'locked' : ''}">
      <div class="blurme" style="display:flex;flex-direction:column;flex:1">
        <div class="panel-h"><div><h2 id="ch-title">${esc(chartTitle(c, st))}</h2><p id="ch-sub">${esc(chartSub(c, st))}</p></div>
          <div class="seg" role="group" aria-label="Période">${RANGES.map(([v, l]) => `<button data-act="ch-range" data-id="${c.id}" data-v="${v}" aria-pressed="${st.range === v}">${l}</button>`).join('')}</div></div>
        <div class="panel-b">
          <div class="chart-ctrl"><div class="pills" role="group" aria-label="Mesure affichée">${Object.keys(c.m).map(k => `<button class="pill" data-act="ch-k" data-id="${c.id}" data-v="${k}" aria-pressed="${st.k === k}">${METRICS[k].l}</button>`).join('')}</div><span class="sp"></span>
            <button class="tgl" data-act="ch-goal" data-id="${c.id}" aria-pressed="${st.goal}"><b>${ic('check')}</b>Objectif</button>
            <button class="tgl" data-act="ch-ses" data-id="${c.id}" aria-pressed="${st.ses}"><b>${ic('check')}</b>Séances</button></div>
          <div class="fig chart-line" data-chart="line" data-id="${c.id}"></div>
        </div>
        ${foot}
      </div>
      ${locked ? lockCard("Graphiques d'évolution", `Les mesures de ${esc(c.first)} sont déjà enregistrées. Pro les met en courbe : poids, mensurations ou charges, sur la période de votre choix.`) : ''}
    </section>
    <div class="c4 col">
      <section class="panel health"><div class="panel-h"><h2>Santé et précautions</h2>${ic('heart')}</div><div class="panel-b"><p>${esc(c.health)}</p></div></section>
      <section class="panel"><div class="panel-h"><h2>Derniers bilans</h2></div>${bilans(c)}</section>
      <section class="panel"><div class="panel-h"><h2>Prochaine séance</h2></div><div class="panel-b">${nx ? `<div class="next"><b class="big">${nx.t}</b><div><b>${nx.s === 'live' ? 'En cours' : JOURS_L[addD(T0, nx.d - 3).getDay()] + ' ' + dLong(addD(T0, nx.d - 3))}</b><div class="muted" style="display:flex;gap:6px;align-items:center">${plate(nx.k)}${esc(nx.ti)}, ${esc(nx.pl)}</div></div></div>` : `<p class="muted">${c.status === 'prospect' ? esc(c.rythme) + '.' : 'Rien de prévu cette semaine.'}</p>`}</div></section>
    </div>
  </div>`;
}
function bilans(c) {
  const keys = Object.keys(c.m).slice(0, 3);
  const ref = keys.map(k => series(c, k)).sort((a, b) => a.length - b.length)[0];
  const dates = ref.slice(-4).reverse().map(p => p.d);
  const near = (k, d) => series(c, k).reduce((b, p) => Math.abs(p.d - d) < Math.abs(b.d - d) ? p : b);
  return `<div class="tbl"><table class="mini"><thead><tr><th>Date</th>${keys.map(k => `<th class="r">${METRICS[k].s} (${METRICS[k].u})</th>`).join('')}</tr></thead>
    <tbody>${dates.map(d => `<tr><td class="nowrap">${dShort(d)}${d.getFullYear() !== 2026 ? ' ' + d.getFullYear() : ''}</td>${keys.map(k => `<td class="r num">${fmtN(near(k, d).v, METRICS[k].d)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function tabSeances(c) {
  const hs = history(c);
  if (!hs.length) return `<section class="panel"><div class="empty">Pas encore de séance avec ${esc(c.first)}. <button class="link" data-act="start-for" data-id="${c.id}" data-k="${c.types[0]}">Lancer la première</button></div></section>`;
  const weeks = Math.max(1, Math.round((T0 - pd(c.since)) / (7 * DAY)));
  const total = Math.max(hs.length, Math.round(weeks * 1.8));
  return `<section class="panel"><div class="panel-h"><div><h2>${total} séances depuis le ${dLong(pd(c.since))}</h2><p>Les ${hs.length} dernières, de la plus récente à la plus ancienne</p></div></div>
  <ul class="hist">${hs.map((h, i) => `<li><details ${i === 0 ? 'open' : ''}><summary>
    <div class="d"><b>${dShort(h.date)}</b><span>${JOURS_L[h.date.getDay()]}</span></div>
    <div><div class="t">${plate(h.k)}${esc(h.ti)}</div><p class="n">${esc(h.note)}</p></div>
    <div class="nums"><span><b>${h.dur}</b> min</span><span><b>${h.sets}</b> séries</span>${h.vol ? `<span><b>${fmtN(h.vol, 0)}</b> kg</span>` : ''}<span>RPE <b>${h.rpe ?? '–'}</b></span></div>
  </summary><ul class="body">${h.ex.map(([n, v]) => `<li><span>${esc(n)}</span><span class="muted">${v}</span></li>`).join('')}</ul></details></li>`).join('')}</ul></section>`;
}
function clientDocs(c) {
  const base = DOCS[c.id] || [['questionnaire_sante.pdf', 'pdf', 118e3, dLong(pd(c.since)), 'Questionnaire de santé signé']];
  return [...(S.docs[c.id] || []), ...base];
}
function tabDocs(c) {
  const docs = clientDocs(c);
  return `<section class="panel"><div class="panel-h"><div><h2>${plural(docs.length, 'document')}</h2><p>Bilans, anciens suivis, photos et programmes rangés dans la fiche</p></div><button class="btn sm" data-act="import-for" data-id="${c.id}">${ic('upload')}Ajouter</button></div>
  <ul class="docs">${docs.map(([n, k, sz, when, what]) => `<li><span class="ficon ${k}">${KIND[k]}</span><div><b>${esc(n)}</b><small>${size(sz)}, ajouté le ${esc(when)}. ${esc(what)}</small></div><span class="chip line">${KIND[k]}</span></li>`).join('')}</ul></section>`;
}
function tabNotes(c) {
  const list = [...(S.notes[c.id] || []), ...(NOTES0[c.id] || [[dLong(pd(c.since)), 'Premier rendez-vous, bilan initial fait.']])];
  return `<div class="grid">
    <section class="panel c5"><div class="panel-h"><h2>Nouvelle note</h2></div>
      <form class="panel-b" id="f-note" data-id="${c.id}"><label class="sr" for="note-txt">Note</label><textarea class="inp ruled" id="note-txt" rows="6" placeholder="Ce que ${esc(c.first)} vous a dit, ce que vous voulez tester la prochaine fois…"></textarea>
      <div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn pri" type="submit">Ajouter la note</button></div></form></section>
    <section class="panel c7"><div class="panel-h"><h2>Historique</h2><span class="muted">${plural(list.length, 'note')}</span></div>
      <ul class="notes-list">${list.map(([d, t]) => `<li><span>${esc(d)}</span><p>${esc(t)}</p></li>`).join('')}</ul></section>
  </div>`;
}
function ticks(lo, hi, n) {
  const raw = (hi - lo) / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
  const step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag, out = [];
  for (let v = Math.floor(lo / step) * step; v <= Math.ceil(hi / step) * step + step / 1e6; v += step) out.push(Math.round(v / step) * step);
  return out;
}
function drawLine(el) {
  const c = C[el.dataset.id];
  if (!c) return;
  const st = chartState(c), M = METRICS[st.k], g = c.m[st.k][2];
  const W = el.clientWidth, H = el.clientHeight;
  if (W < 40) return;
  const pts = rangePts(c, st);
  const ml = 46, mr = W < 520 ? 62 : 78, mt = 14, mb = 30, pw = W - ml - mr, ph = H - mt - mb;
  const vals = pts.map(p => p.v);
  if (st.goal) vals.push(g);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * .08, tk = ticks(lo - pad, hi + pad, H < 300 ? 4 : 5);
  lo = tk[0]; hi = tk.at(-1);
  const t0 = +pts[0].d, t1 = +pts.at(-1).d;
  const X = t => ml + (t1 === t0 ? pw / 2 : (t - t0) / (t1 - t0) * pw), Y = v => mt + (hi - v) / (hi - lo) * ph;
  const stp = tk.length > 1 ? tk[1] - tk[0] : 1, tdec = stp >= 1 ? 0 : stp >= .1 ? 1 : 2;
  let s = '';
  tk.forEach(v => { const y = Y(v).toFixed(1); s += `<line x1="${ml}" x2="${W - mr + 8}" y1="${y}" y2="${y}" style="stroke:var(--rule)"/><text x="${ml - 10}" y="${+y + 4.5}" text-anchor="end" style="fill:var(--ink2);font-size:13px">${fmtN(v, tdec)}</text>`; });
  const span = (t1 - t0) / DAY, xl = [];
  if (span > 50) { for (let d = new Date(pts[0].d.getFullYear(), pts[0].d.getMonth() + 1, 1); +d <= t1; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) xl.push([+d, MOIS[d.getMonth()] + (d.getMonth() === 0 ? ' ' + String(d.getFullYear()).slice(2) : '')]); }
  else { for (let d = pts[0].d; +d <= t1; d = addD(d, 7)) xl.push([+d, dShort(d)]); }
  const every = Math.max(1, Math.ceil(xl.length / Math.max(2, Math.floor(pw / 66))));
  xl.forEach(([t, l], i) => { if (i % every) return; const x = X(t).toFixed(1); s += `<line x1="${x}" x2="${x}" y1="${mt + ph}" y2="${mt + ph + 5}" style="stroke:var(--rule2)"/><text x="${x}" y="${H - 6}" text-anchor="middle" style="fill:var(--ink2);font-size:13px">${l}</text>`; });
  s += `<line x1="${ml}" x2="${W - mr + 8}" y1="${mt + ph}" y2="${mt + ph}" style="stroke:var(--rule2)"/>`;
  if (st.ses) sessionDates(c).filter(t => t >= t0 && t <= t1).forEach(t => { const x = X(t).toFixed(1); s += `<line x1="${x}" x2="${x}" y1="${mt + ph - 8}" y2="${mt + ph - 1}" style="stroke:var(--ink3)" stroke-width="1.5"/>`; });
  if (st.goal) { const y = Y(g).toFixed(1); s += `<line x1="${ml}" x2="${W - mr + 8}" y1="${y}" y2="${y}" style="stroke:var(--green)" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${ml + 8}" y="${+y - 8}" style="fill:var(--green-ink);font-size:13px;font-weight:600">Objectif ${fv(st.k, g)}</text>`; }
  const P = pts.map(p => [X(+p.d), Y(p.v)]);
  if (P.length > 1) {
    const line = P.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
    s += `<path d="${line}L${P.at(-1)[0].toFixed(1)} ${mt + ph}L${P[0][0].toFixed(1)} ${mt + ph}Z" style="fill:var(--blue);fill-opacity:.09"/>`;
    s += `<path d="${line}" fill="none" style="stroke:var(--blue)" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  const L = P.at(-1);
  s += `<circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="5" style="fill:var(--blue);stroke:var(--raise)" stroke-width="2.5"/>`;
  s += `<text x="${(L[0] + 10).toFixed(1)}" y="${(L[1] + 5).toFixed(1)}" style="fill:var(--ink);font-size:14px;font-weight:700">${fv(st.k, pts.at(-1).v)}</text>`;
  s += `<g class="hov" style="display:none"><line y1="${mt}" y2="${mt + ph}" style="stroke:var(--ink2)" stroke-dasharray="3 3"/><circle r="4.5" style="fill:var(--raise);stroke:var(--blue)" stroke-width="2.5"/></g>`;
  s += `<rect class="hit" x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="transparent"/>`;
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(chartTitle(c, st))}">${s}</svg><div class="tip" hidden></div>`;
  const hit = $('.hit', el), hov = $('.hov', el), tip = $('.tip', el), hl = $('line', hov), hc = $('circle', hov);
  const move = e => {
    const x = e.clientX - el.getBoundingClientRect().left;
    let bi = 0;
    P.forEach((p, i) => { if (Math.abs(p[0] - x) < Math.abs(P[bi][0] - x)) bi = i; });
    const p = P[bi];
    hov.style.display = '';
    hl.setAttribute('x1', p[0]); hl.setAttribute('x2', p[0]); hc.setAttribute('cx', p[0]); hc.setAttribute('cy', p[1]);
    tip.hidden = false; tip.style.left = Math.min(Math.max(p[0], 64), W - 64) + 'px'; tip.style.top = p[1] + 'px';
    tip.innerHTML = `<b>${fv(st.k, pts[bi].v)}</b><br>${dLong(pts[bi].d)}`;
  };
  hit.addEventListener('pointermove', move);
  hit.addEventListener('pointerdown', move);
  hit.addEventListener('pointerleave', () => { hov.style.display = 'none'; tip.hidden = true; });
}

/* =========================================================
   Vue : séance en direct
   ========================================================= */
function vSession() {
  if (!S.live) return vStart();
  const L = S.live, c = C[L.who], st = liveStats();
  return `<div class="board ${L.pauseAt ? 'paused' : ''}">
    <div class="board-who">${av(c, 'lg')}<div><b>${esc(fullName(c))}</b><span>${esc(L.ti)}</span></div></div>
    <div class="board-clock"><span class="clock" data-clock>${clock(elapsed())}</span><span>${L.pauseAt ? 'En pause' : 'Durée de la séance'}</span></div>
    <div class="board-stats"><div><b id="lv-sets">${st.done}/${st.total}</b><span>séries</span></div><div><b id="lv-vol">${fmtN(st.vol, 0)} kg</b><span>volume</span></div></div>
    <div class="board-act"><button class="btn" data-act="live-pause">${ic(L.pauseAt ? 'play' : 'pause')}${L.pauseAt ? 'Reprendre' : 'Pause'}</button><button class="btn go" data-act="live-finish">${ic('check')}Terminer</button></div>
  </div>
  <div class="grid">
    <div class="c8">
      ${L.ex.length ? L.ex.map(exCard).join('') : `<section class="panel ex"><div class="empty">Séance vide. Ajoutez un premier exercice depuis la liste.</div></section>`}
      <section class="panel"><div class="panel-h"><div><h2>Ressenti de ${esc(c.first)}</h2><p>RPE : effort perçu sur 10</p></div></div>
        <div class="panel-b">
          <div class="rpe" role="group" aria-label="Effort perçu">${Array.from({length:10}, (_, i) => `<button data-act="rpe" data-n="${i + 1}" aria-pressed="${L.rpe === i + 1}">${i + 1}</button>`).join('')}</div>
          <div class="rpe-l"><span>très facile</span><span>maximal</span></div>
          <label class="field" for="lv-note">Note de séance</label>
          <textarea class="inp" id="lv-note" rows="3" style="margin-top:6px" placeholder="Ce que vous voulez retrouver la prochaine fois">${esc(L.note)}</textarea>
        </div>
        <div class="panel-f"><button class="btn pri" data-act="live-finish">${ic('check')}Terminer la séance</button></div>
      </section>
    </div>
    <aside class="panel c4 lib" aria-label="Bibliothèque d'exercices">
      <div class="panel-h"><h2>Ajouter un exercice</h2><span class="muted">${LIBX.length}</span></div>
      <div class="panel-b">
        <label class="search">${ic('search')}<input class="inp" id="lib-q" type="search" placeholder="Rechercher ou créer" value="${esc(S.libq)}" aria-label="Rechercher un exercice"></label>
        <div class="pills" role="group" aria-label="Famille">${['Tout', ...LIB.map(x => x[0])].map(gr => `<button class="pill" data-act="lib-g" data-v="${gr}" aria-pressed="${S.libg === gr}">${gr}</button>`).join('')}</div>
        <ul class="lib-list" id="lib-list">${libHTML()}</ul>
      </div>
    </aside>
  </div>`;
}
function exCard(e, i) {
  const done = e.sets.filter(s => s.done).length, time = e.mode === 'time', n = S.live.ex.length;
  return `<section class="panel ex" data-i="${i}">
    <div class="ex-h"><div><h3>${esc(e.n)}</h3><span class="muted">${esc(e.g)}, repos ${mss(e.rest)}</span></div>
      <div class="ex-tools"><span class="chip ${done === e.sets.length ? 'ok' : ''} num">${done}/${e.sets.length}</span>
        <button class="icon-btn" data-act="ex-up" data-i="${i}" aria-label="Monter ${esc(e.n)}" ${i === 0 ? 'disabled' : ''}>${ic('up')}</button>
        <button class="icon-btn" data-act="ex-down" data-i="${i}" aria-label="Descendre ${esc(e.n)}" ${i === n - 1 ? 'disabled' : ''}>${ic('down')}</button>
        <button class="icon-btn" data-act="ex-del" data-i="${i}" aria-label="Retirer ${esc(e.n)}">${ic('trash')}</button></div></div>
    <div class="sets">
      <div class="set-row set-head"><span>Série</span><span>Précédent</span><span>${time ? 'Lest' : 'kg'}</span><span>${time ? 'Secondes' : 'Reps'}</span><span></span></div>
      ${e.sets.map((s, j) => `<div class="set-row ${s.done ? 'done' : ''}">
        <span class="set-n">${j + 1}</span><span class="set-prev num">${esc(s.prev || '—')}</span>
        <input id="s-${i}-${j}-kg" inputmode="decimal" aria-label="${time ? 'Lest' : 'Charge'}, série ${j + 1}" data-f="kg" data-i="${i}" data-j="${j}" value="${esc(s.kg)}" placeholder="${time ? 'PDC' : '—'}">
        <input id="s-${i}-${j}-reps" inputmode="numeric" aria-label="${time ? 'Secondes' : 'Répétitions'}, série ${j + 1}" data-f="reps" data-i="${i}" data-j="${j}" value="${esc(s.reps)}">
        <button class="tick" data-act="set-check" data-i="${i}" data-j="${j}" aria-pressed="${s.done}" aria-label="Valider la série ${j + 1}">${ic('check')}</button>
      </div>`).join('')}
    </div>
    <div class="ex-f"><button class="btn ghost sm" data-act="set-add" data-i="${i}">${ic('plus')}Ajouter une série</button><button class="btn ghost sm" data-act="set-del" data-i="${i}" ${e.sets.length < 2 ? 'disabled' : ''}>${ic('minus')}Retirer la dernière</button></div>
  </section>`;
}
function libHTML() {
  const q = norm(S.libq);
  const items = LIBX.filter(x => (S.libg === 'Tout' || x.g === S.libg) && (!q || norm(x.n).includes(q)));
  if (!items.length) return q ? `<li><div><b>${esc(S.libq)}</b><small>Exercice libre, pas encore dans la bibliothèque</small></div><button class="icon-btn" data-act="lib-add" data-n="${esc(S.libq)}" aria-label="Créer ${esc(S.libq)}">${ic('plus')}</button></li>` : '<li class="muted">Aucun exercice.</li>';
  return items.map(x => `<li><div><b>${esc(x.n)}</b><small>${esc(x.g)}${x.mode === 'time' ? ', en secondes' : ''}</small></div><button class="icon-btn" data-act="lib-add" data-n="${esc(x.n)}" aria-label="Ajouter ${esc(x.n)}">${ic('plus')}</button></li>`).join('');
}
function newEx(n) {
  const d = exDef(n), time = d.mode === 'time';
  return {n:d.n, g:d.g, mode:d.mode, rest: time ? 60 : ['Jambes', 'Poussée', 'Tirage'].includes(d.g) ? 120 : 90, sets:Array.from({length:3}, () => ({kg:'', reps: time ? 30 : 10, prev:'—', done:false}))};
}
function vStart() {
  const pre = S.startFor || {};
  const list = CLIENTS.filter(c => c.status !== 'pause');
  const tplFor = {force:'haut', hyper:'full', endu:'cardio', mobi:'mobi', recup:'mobi'};
  const tsel = pre.k ? tplFor[pre.k] : 'full';
  return `<div class="head"><div class="head-t"><h1>Nouvelle séance</h1><p class="lede">Choisissez le client et une base. Exercices, séries et charges restent modifiables pendant la séance.</p></div></div>
  <form class="panel" id="f-start" style="max-width:900px">
    <div class="panel-b form-grid">
      <label class="field">Client<select class="inp" id="st-client">${list.map(c => `<option value="${c.id}" ${c.id === pre.id ? 'selected' : ''}>${esc(fullName(c))}</option>`).join('')}</select></label>
      <label class="field">Titre de la séance<input class="inp" id="st-title" value="${esc(pre.ti || '')}" placeholder="Par exemple : Renfo bas du corps"></label>
      <fieldset class="field full"><legend>Base de séance</legend><div class="tpls">${TPL.map(t => `<label class="tpl"><input type="radio" name="tpl" value="${t.id}" ${t.id === tsel ? 'checked' : ''}><div><b style="display:flex;gap:8px;align-items:center">${plate(t.k)}${t.n}</b><small>${t.ex.length ? t.ex.join(', ') : 'Vous ajoutez les exercices au fil de la séance'}</small></div></label>`).join('')}</div></fieldset>
    </div>
    <div class="panel-f"><button class="btn pri" type="submit">${ic('play')}Démarrer le chrono</button></div>
  </form>`;
}
function updBoard() {
  const st = liveStats(), a = $('#lv-sets'), b = $('#lv-vol');
  if (a) a.textContent = `${st.done}/${st.total}`;
  if (b) b.textContent = `${fmtN(st.vol, 0)} kg`;
}
function updateRest() {
  const el = $('#rest');
  const on = S.rest && S.live && location.hash === '#seance';
  if (!on) { el.hidden = true; document.body.classList.remove('has-rest'); if (S.rest && Date.now() - S.rest.end > 4000) S.rest = null; return; }
  const left = S.rest.end - Date.now();
  if (left < -4000) { S.rest = null; el.hidden = true; document.body.classList.remove('has-rest'); return; }
  el.hidden = false; document.body.classList.add('has-rest');
  $('#rest-n').textContent = left > 0 ? mss(Math.ceil(left / 1000)) : '0:00';
  $('#rest-t').textContent = left > 0 ? 'Repos' : 'Série suivante';
  $('#rest-bar').style.width = Math.max(0, left / (S.rest.total * 1000) * 100) + '%';
}
function recapModal() {
  const L = S.live, c = C[L.who], st = liveStats(), dur = Math.max(1, Math.round(elapsed() / 60000));
  const lines = L.ex.map(e => `<li><b>${esc(e.n)}</b><span>${bestSet(e)}</span></li>`).join('');
  const msg = `Bravo ${c.first} pour la séance d'aujourd'hui (${dur} min, ${st.done} séries).\n${L.ex.filter(e => e.sets.some(s => s.done)).map(e => `${e.n} : ${bestSet(e).replace(/&amp;/g, '&')}`).join('\n')}${L.rpe ? `\nRessenti : ${L.rpe}/10.` : ''}${L.note.trim() ? `\n${L.note.trim()}` : ''}\nÀ la prochaine !`;
  openModal(`<div class="modal-h"><div><h2>Séance terminée</h2><p>${esc(fullName(c))}, ${esc(L.ti)}</p></div><button class="icon-btn" data-act="modal-close" aria-label="Fermer">${ic('x')}</button></div>
  <div class="modal-b">
    <div class="recap-grid"><div><span>Durée</span><b>${dur} min</b></div><div><span>Séries</span><b>${st.done}/${st.total}</b></div><div><span>Volume</span><b>${fmtN(st.vol, 0)} kg</b></div><div><span>Ressenti</span><b>${L.rpe ? L.rpe + '/10' : '–'}</b></div></div>
    <ul class="recap-ex">${lines || '<li class="muted">Aucun exercice.</li>'}</ul>
    ${st.done < st.total ? `<p class="warn-line">${ic('alert')}${plural(st.total - st.done, 'série non validée', 'séries non validées')} : elles ne compteront pas dans le récap.</p>` : ''}
    <div style="margin-top:16px">${canPro() ? `<label class="field">Récap à envoyer à ${esc(c.first)}<textarea class="inp" id="recap-msg" rows="6">${esc(msg)}</textarea></label>` : `<p class="warn-line">${ic('lock')}Le récap prêt à envoyer au client fait partie de Pro.</p>`}</div>
  </div>
  <div class="modal-f">${canPro() ? `<button class="btn" data-act="copy" data-src="recap-msg">${ic('copy')}Copier le récap</button>` : ''}<button class="btn ghost" data-act="modal-close">Reprendre la séance</button><button class="btn pri" data-act="live-save">Enregistrer dans la fiche</button></div>`);
}
function saveLive() {
  const L = S.live, c = C[L.who], st = liveStats(), dur = Math.max(1, Math.round(elapsed() / 60000));
  S.saved.unshift({who:[L.who], date:new Date(T0), t:'', k:L.k, ti:L.ti, dur, sets:st.done, vol:Math.round(st.vol), rpe:L.rpe, note:L.note.trim() || 'Pas de note pour cette séance.', ex:L.ex.map(e => [e.n, bestSet(e)])});
  const w = WEEK.find(x => x.d === 3 && x.who.includes(L.who) && x.s === 'live');
  if (w) w.s = 'done';
  if (c.pack && c.pack[0] < c.pack[1]) c.pack[0]++;
  c._origAgo ??= c.ago;
  c.ago = 0;
  S.live = null; S.rest = null; S.ctab[c.id] = 'seances';
  closeModal();
  location.hash = 'client-' + c.id;
  toast(`Séance enregistrée dans la fiche de ${c.first}.`);
}

/* =========================================================
   Vue : import de documents
   ========================================================= */
function vImport() {
  const sel = S.imports.find(x => x.id === S.isel) || S.imports[0];
  const pre = S.importFor && C[S.importFor];
  return `<div class="head"><div class="head-t"><h1>Importer vos anciens suivis</h1><p class="lede">Excel, CSV, PDF, Word ou photo d'un carnet papier. Kilo repère le client, les dates et les mesures, puis vous vérifiez avant que quoi que ce soit n'entre dans une fiche.</p></div></div>
  ${pre ? `<div class="banner" style="background:var(--blue-t)">${ic('upload')}<p>Les fichiers déposés seront proposés pour la fiche de <b>${esc(fullName(pre))}</b>.</p><button class="btn sm" data-act="import-for" data-id="">Ne pas présélectionner</button></div>` : ''}
  <div class="grid">
    <div class="c5 col">
      <label class="drop" id="drop" for="file-in">
        <input type="file" id="file-in" multiple accept=".csv,.xlsx,.xls,.ods,.pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.heic,.webp">
        <span class="drop-art" aria-hidden="true"><span class="ficon xls">XLS</span><span class="ficon pdf">PDF</span><span class="ficon img">JPG</span></span>
        <b>Déposez vos fichiers ici</b>
        <span>ou cliquez pour les choisir sur votre ordinateur</span>
        <span class="fmts">${['Excel', 'CSV', 'PDF', 'Word', 'Photos'].map(f => `<span class="chip">${f}</span>`).join('')}</span>
      </label>
      <section class="panel"><div class="panel-h"><h2>Fichiers</h2><span class="muted">${S.imports.length}</span></div><ul class="queue" id="queue">${S.imports.map(qRow).join('')}</ul></section>
    </div>
    <section class="panel c7" id="review">${reviewHTML(sel)}</section>
  </div>`;
}
function qRow(x) {
  const st = x.st === 'done' ? `<span class="chip ok">${ic('check')}Importé</span>` : x.st === 'review' ? '<span class="chip warn">À vérifier</span>' : x.st === 'stored' ? '<span class="chip">Rangé</span>' : '<span class="chip info">Analyse</span>';
  const t = x.target && C[x.target];
  return `<li data-act="isel" data-id="${x.id}" aria-selected="${x.id === S.isel}" tabindex="0"><span class="ficon ${x.kind}">${KIND[x.kind]}</span><div><b title="${esc(x.name)}">${esc(x.name)}</b><small>${size(x.size)}${t ? ', ' + esc(fullName(t)) : ''}</small>${x.st === 'proc' ? `<div class="prog"><i style="width:${(x.step + 1) * 30}%"></i></div>` : ''}</div>${st}</li>`;
}
function reviewHTML(x) {
  if (!x) return '<div class="empty">Aucun fichier pour l’instant.</div>';
  const head = `<div class="panel-h"><div><h2 style="overflow-wrap:anywhere">${esc(x.name)}</h2><p>${KIND_L[x.kind]}, ${size(x.size)}</p></div>${x.sim ? '<span class="chip line">Contenu simulé</span>' : ''}</div>`;
  if (x.st === 'proc') return head + `<div class="panel-b"><ul class="steps">${['Lecture du fichier', 'Repérage du client', 'Extraction des dates et des mesures'].map((t, i) => `<li class="${i < x.step ? 'ok' : i === x.step ? 'cur' : ''}">${i < x.step ? ic('check') : '<i class="dot"></i>'}${t}</li>`).join('')}</ul></div>`;
  if (x.st === 'done' || x.st === 'stored') return head + `<div class="panel-b"><p>${esc(x.sum)}</p></div>${x.target && C[x.target] ? `<div class="panel-f"><a class="btn" href="#client-${x.target}">Ouvrir la fiche</a></div>` : ''}`;
  if (['pdf', 'img', 'doc'].includes(x.kind) && !canPro()) {
    return head + `<div class="panel-b"><div class="lock-card" style="max-width:none"><span class="tag">${ic('lock')}Pro</span><h3>Lecture automatique des PDF et des photos</h3><p>En Gratuit, ce fichier est rangé tel quel dans la fiche. Pro lit le texte, l'écriture manuscrite et les tableaux pour en tirer les mesures.</p><div class="acts">${S.previews > 0 ? `<button class="btn ink" data-act="peek">Utiliser un aperçu (${plural(S.previews, 'restant')})</button>` : ''}<button class="btn" data-act="imp-store">Ranger sans lecture</button></div></div></div>`;
  }
  const opts = `<option value="new" ${x.target === 'new' || !x.target ? 'selected' : ''}>Créer la fiche${x.guess ? ' de ' + esc(x.guess) : ''}</option>${CLIENTS.map(c => `<option value="${c.id}" ${x.target === c.id ? 'selected' : ''}>${esc(fullName(c))}</option>`).join('')}`;
  const t = x.target && C[x.target];
  const match = `<div class="match">${t ? `<div class="who">${av(t)}<div><b>${esc(fullName(t))}</b><small>${x.match ? `Fiche existante, correspondance ${x.match} %` : 'Fiche choisie à la main'}</small></div></div>` : `<div class="who"><span class="av">?</span><div><b>${esc(x.guess || 'Client non reconnu')}</b><small>${x.guess ? 'Aucune fiche à ce nom pour l’instant' : 'Choisissez la fiche à compléter'}</small></div></div>`}<label class="field" style="flex:1;min-width:200px">Ajouter à<select class="inp" id="imp-target">${opts}</select></label></div>`;
  let body = '', count = 0, unit = 'information';
  if (x.rows) {
    const measures = x.map.filter(m => !['date', 'note', 'skip', 'first', 'last'].includes(m)).length;
    count = x.rows.length * measures; unit = 'mesure';
    body = `<p class="sub">Colonnes reconnues</p><div class="maps">${x.head.map((h, i) => `<div class="map"><span title="${esc(h)}">${esc(h || 'Sans titre')}</span>${ic('arrow')}<select class="inp" data-map="${i}" aria-label="Champ pour la colonne ${esc(h)}">${Object.entries(FIELDS).map(([v, l]) => `<option value="${v}" ${x.map[i] === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`).join('')}</div>
    <p class="sub">Aperçu : ${plural(x.rows.length, 'ligne')}</p>
    <div class="preview"><table><thead><tr>${x.head.map((h, i) => `<th class="${x.map[i] === 'skip' ? 'skip' : ''}">${FIELDS[x.map[i]]}</th>`).join('')}</tr></thead><tbody>${x.rows.slice(0, 8).map(r => `<tr>${x.head.map((_, i) => `<td class="${x.map[i] === 'skip' ? 'skip' : ''}">${esc(r[i] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    ${x.rows.length > 8 ? `<p class="muted" style="margin-top:8px">et ${plural(x.rows.length - 8, 'autre ligne', 'autres lignes')}</p>` : ''}`;
  } else if (x.found) {
    count = x.found.filter(f => f.sel).length;
    body = `<p class="sub">${x.kind === 'img' ? 'Écriture reconnue sur la photo' : 'Informations trouvées dans le document'}</p><ul class="found">${x.found.map((f, i) => `<li><input type="checkbox" id="fd-${x.id}-${i}" data-found="${i}" ${f.sel ? 'checked' : ''}><div><label for="fd-${x.id}-${i}" class="${x.kind === 'img' ? 'hand' : ''}">${esc(f.txt)}</label><small>${esc(f.k)}</small></div></li>`).join('')}</ul>`;
  }
  const who = x.target && C[x.target] ? `la fiche de ${esc(fullName(C[x.target]))}` : `une nouvelle fiche${x.guess ? ' : ' + esc(x.guess) : ''}`;
  return head + `<div class="panel-b">${match}${body}${x.sim ? '<p class="muted" style="margin-top:12px">Prototype : pour ce type de fichier, le contenu affiché est un exemple. Les fichiers CSV et Excel sont réellement lus.</p>' : ''}</div>
  <div class="panel-f" style="justify-content:space-between;align-items:center"><span class="muted" id="imp-count">${plural(count, unit)} vers ${who}</span><button class="btn pri" data-act="imp-ok">${ic('check')}Importer</button></div>`;
}
function refreshImport() {
  if (!location.hash.startsWith('#import')) return;
  const q = $('#queue'), r = $('#review');
  if (q) q.innerHTML = S.imports.map(qRow).join('');
  if (r) r.innerHTML = reviewHTML(S.imports.find(x => x.id === S.isel));
}
const STOP = new Set(['bilan', 'bilans', 'suivi', 'suivis', 'fiche', 'client', 'cliente', 'seance', 'seances', 'programme', 'carnet', 'img', 'image', 'photo', 'scan', 'initial', 'initiale', 'export', 'coach', 'data', 'donnees', 'mesures', 'mesure', 'final', 'copie', 'de', 'du', 'des', 'le', 'la', 'et', 'v1', 'v2', 'doc', 'notes', 'anciens', 'ancien', 'tableau', 'sport']);
function guessName(fname) {
  const toks = fname.replace(/\.[^.]+$/, '').split(/[\s_\-.()]+/).filter(t => t && !/\d/.test(t) && !STOP.has(norm(t)));
  return toks.slice(0, 2).map(t => t[0].toUpperCase() + t.slice(1).toLowerCase()).join(' ');
}
function guessTarget(x) {
  if (S.importFor && C[S.importFor]) { x.target = S.importFor; x.match = 0; return; }
  const words = norm(x.guess || '').split(/\s+/).filter(Boolean);
  if (!words.length) { x.target = 'new'; return; }
  let best = null, score = 0;
  CLIENTS.forEach(c => { const f = words.includes(norm(c.first)), l = words.includes(norm(c.last)), sc = f && l ? 96 : f || l ? 81 : 0; if (sc > score) { score = sc; best = c; } });
  x.target = best ? best.id : 'new';
  x.match = score;
}
function guessField(h) {
  const n = norm(h);
  const rules = [[/date|jour/, 'date'], [/prenom/, 'first'], [/^nom|name|client/, 'last'], [/gras|^mg|fat/, 'mg'], [/poids|weight|masse/, 'poids'], [/taille|tour/, 'taille'], [/squat/, 'squat'], [/couch|^dc|bench/, 'dc'], [/terre|sdt|dead/, 'sdt'], [/vma/, 'vma'], [/note|remarque|comment|obs/, 'note']];
  const r = rules.find(([re]) => re.test(n));
  return r ? r[1] : 'skip';
}
function parseCSV(text) {
  const lines = text.replace(/^﻿/, '').replace(/\r/g, '').split('\n').filter(l => l.trim());
  if (!lines.length) return null;
  const delim = [';', ',', '\t'].map(d => [d, lines[0].split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const split = l => { const out = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') { q = !q; continue; } if (ch === delim && !q) { out.push(cur.trim()); cur = ''; continue; } cur += ch; } out.push(cur.trim()); return out; };
  const rows = lines.map(split);
  return {head:rows[0], rows:rows.slice(1)};
}
function fromTable(t) {
  if (!t || !t.head || t.head.length < 2) return null;
  const head = t.head.map(h => String(h ?? '').trim());
  const rows = t.rows.filter(r => r && r.some(v => String(v ?? '').trim())).slice(0, 500).map(r => head.map((_, i) => String(r[i] ?? '')));
  const map = head.map(guessField);
  const fi = map.indexOf('first'), li = map.indexOf('last');
  const nm = rows[0] ? [fi >= 0 ? rows[0][fi] : '', li >= 0 ? rows[0][li] : ''].join(' ').trim() : '';
  return {head, rows, map, nameFromCols:nm};
}
let xlsxP = null;
const loadXLSX = () => (xlsxP ??= new Promise((res, rej) => {
  if (window.XLSX) return res(window.XLSX);
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  s.onload = () => window.XLSX ? res(window.XLSX) : rej(new Error('xlsx'));
  s.onerror = () => rej(new Error('xlsx'));
  document.head.appendChild(s);
  setTimeout(() => rej(new Error('timeout')), 15000);
}));
function simulate(x) {
  const n = x.guess || 'Client';
  if (x.kind === 'xls' || x.kind === 'csv' || x.kind === 'txt') return {sim:true, head:['Date', 'Poids', 'Tour de taille', 'Remarques'], map:['date', 'poids', 'taille', 'note'], rows:[['06/01/2025', '82,4', '98', 'Bilan initial'], ['03/02/2025', '81,1', '96', ''], ['03/03/2025', '80,2', '95', 'Grippe, 1 semaine off'], ['31/03/2025', '79,6', '94', ''], ['28/04/2025', '78,5', '92', 'Très régulier'], ['26/05/2025', '77,9', '91', '']]};
  if (x.kind === 'img') return {sim:true, found:[
    {sel:true, k:'Mesure, poids', txt:'14/03 : 74,5 kg (à jeun)'}, {sel:true, k:'Mesure, tour de taille', txt:'Tour de taille 88 cm'},
    {sel:true, k:'Note', txt:'Genou D sensible sur les sauts, remplacer par du vélo'}, {sel:true, k:'Séance', txt:'Circuit 4 tours : squat 15, pompes 10, gainage 40 s'},
    {sel:false, k:'Ligne illisible, ignorée', txt:'… rappeler ???'}]};
  return {sim:true, found:[
    {sel:true, k:'Identité', txt:n}, {sel:true, k:'Date de naissance', txt:'14/02/1991'},
    {sel:true, k:'Mesures de départ', txt:'Taille 1,72 m, poids 74,5 kg, tour de taille 88 cm'},
    {sel:true, k:'Objectif', txt:"Perdre 6 kg avant l'été et courir 10 km"},
    {sel:true, k:'Santé', txt:"Asthme d'effort, ventoline avant les séances de cardio"}]};
}
async function processFile(x, file) {
  const step = () => { if (x.st === 'proc' && x.step < 2) { x.step++; refreshImport(); } };
  setTimeout(step, 650); setTimeout(step, 1300);
  let res = null;
  try {
    if (x.kind === 'csv' || x.kind === 'txt') res = fromTable(parseCSV(await file.text()));
    else if (x.kind === 'xls') {
      const XL = await loadXLSX(), wb = XL.read(await file.arrayBuffer(), {type:'array'});
      const rows = XL.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header:1, raw:false, blankrows:false});
      res = fromTable({head:(rows[0] || []).map(v => String(v ?? '')), rows:rows.slice(1)});
    }
  } catch (err) { res = null; }
  await wait(1900);
  if (res && res.rows.length) { Object.assign(x, res); if (res.nameFromCols) x.guess = res.nameFromCols; }
  else Object.assign(x, simulate(x));
  guessTarget(x);
  x.st = 'review';
  refreshImport();
}
function handleFiles(files) {
  const list = Array.from(files || []);
  if (!list.length) return;
  list.forEach(f => {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    const kind = ext === 'csv' ? 'csv' : ['xlsx', 'xls', 'ods'].includes(ext) ? 'xls' : ext === 'pdf' ? 'pdf' : ['doc', 'docx', 'odt'].includes(ext) ? 'doc' : ext === 'txt' ? 'txt' : 'img';
    const x = {id:++S.seq, name:f.name, kind, size:f.size, st:'proc', step:0, guess:guessName(f.name)};
    S.imports.unshift(x);
    S.isel = x.id;
    processFile(x, f);
  });
  if (location.hash !== '#import') location.hash = 'import'; else refreshImport();
  toast(`${plural(list.length, 'fichier')} en cours d’analyse.`);
}
function confirmImport() {
  const x = S.imports.find(i => i.id === S.isel);
  if (!x) return;
  let c = x.target && C[x.target];
  if (!c) {
    const [first = 'Nouveau', ...rest] = (x.guess || 'Nouveau client').split(' ');
    c = addClient({first, last:rest.join(' ') || 'client', goal:'À définir', formule:'Individuel'});
  }
  const n = x.rows ? x.rows.length : x.found.filter(f => f.sel).length;
  x.target = c.id;
  x.st = 'done';
  x.sum = `Importé le 3 décembre dans la fiche de ${fullName(c)} : ${x.rows ? plural(n, 'ligne') + ' de suivi' : plural(n, 'information')}.`;
  (S.docs[c.id] ??= []).unshift([x.name, x.kind, x.size, '3 décembre 2026', x.rows ? `${plural(n, 'ligne')} reprises dans le suivi` : `${plural(n, 'information')} reprises dans la fiche`]);
  refreshImport();
  $('#side').innerHTML = sideHTML('import');
  toast(`${x.rows ? plural(n, 'ligne') : plural(n, 'information')} ajoutées à la fiche de ${c.first}.`);
}
function storeImport() {
  const x = S.imports.find(i => i.id === S.isel);
  if (!x) return;
  const c = x.target && C[x.target];
  x.st = 'stored';
  x.sum = c ? `Rangé dans la fiche de ${fullName(c)}, sans lecture automatique.` : 'Rangé dans vos documents, sans lecture automatique.';
  if (c) (S.docs[c.id] ??= []).unshift([x.name, x.kind, x.size, '3 décembre 2026', 'Rangé sans lecture']);
  refreshImport();
}

/* =========================================================
   Vue : statistiques (Pro)
   ========================================================= */
function vStats() {
  const locked = !canPro();
  const done11 = MONTHS_N.slice(0, 11), best = done11.indexOf(Math.max(...done11)), max = Math.max(...MONTHS_N);
  const total = MONTHS_N.reduce((a, b) => a + b, 0);
  const act = CLIENTS.filter(c => c.status === 'actif' && !c.single).map(c => ({c, p:progress(c)})).sort((a, b) => b.p - a.p);
  const half = act.filter(x => x.p >= .5).length;
  const share = [['hyper', 31], ['force', 27], ['endu', 24], ['mobi', 13], ['recup', 5]];
  return `<div class="head"><div class="head-t"><h1>Statistiques</h1><p class="lede">Votre activité en 2026 et l'avancement de chaque client vers son objectif.</p></div></div>
  <div class="lockable ${locked ? 'locked' : ''}">
    <div class="blurme"><div class="grid">
      <section class="panel c12 kpis row">
        <div class="kpi"><span class="kpi-l">Séances en 2026</span><b class="kpi-n">${total}</b><span class="kpi-s up">+18 % sur 2025</span></div>
        <div class="kpi"><span class="kpi-l">Heures coachées</span><b class="kpi-n">${Math.round(total * 52 / 60)}<small>h</small></b><span class="kpi-s">52 min en moyenne</span></div>
        <div class="kpi"><span class="kpi-l">Présence moyenne</span><b class="kpi-n">94<small>%</small></b><span class="kpi-s">Annulations surtout le lundi</span></div>
        <div class="kpi"><span class="kpi-l">Clients suivis cette année</span><b class="kpi-n">21</b><span class="kpi-s">16 encore en fiche active</span></div>
      </section>
      <section class="panel c7"><div class="panel-h"><div><h2>${MOIS_L[best][0].toUpperCase() + MOIS_L[best].slice(1)}, votre meilleur mois : ${MONTHS_N[best]} séances</h2><p>Séances faites par mois en 2026. Creux habituel en juillet et août ; décembre est en cours.</p></div></div>
        <div class="panel-b months-b"><div class="months">${MONTHS_N.map((v, i) => `<div class="mo ${i === best ? 'best' : ''} ${i === 11 ? 'now' : ''}"><b>${v}</b><i style="height:calc((100% - 52px) * ${(v / max).toFixed(3)})"></i><span data-s="${MOIS_L[i][0].toUpperCase()}">${MOIS[i]}</span></div>`).join('')}</div></div></section>
      <section class="panel c5"><div class="panel-h"><div><h2>${half} clients sur ${act.length} ont passé la moitié du chemin</h2><p>Avancement vers l'objectif, sur la mesure principale de chacun</p></div></div>
        <div class="panel-b"><ul class="goals">${act.map(({c, p}) => `<li><div><b>${esc(fullName(c))}</b><small>${METRICS[c.main].l}</small></div><div class="gbar" title="${Math.round(p * 100)} %"><i class="${p >= 1 ? 'full' : ''}" style="width:${(p * 100).toFixed(1)}%"></i></div><span class="pc">${Math.round(p * 100)} %</span></li>`).join('')}</ul></div></section>
      <section class="panel c12"><div class="panel-h"><div><h2>L'hypertrophie en tête : 31 % des séances de l'année</h2><p>Répartition par type de séance, couleurs des disques</p></div></div>
        <div class="panel-b"><div class="share">${share.map(([k, p]) => `<i style="width:${p}%;background:${TYPES[k].c}${k === 'recup' ? ';box-shadow:inset 0 0 0 1.5px var(--ink)' : ''}" title="${TYPES[k].l} : ${p} %"></i>`).join('')}</div>
        <div class="share-l">${share.map(([k, p]) => `<div>${plate(k)}${TYPES[k].l}<b>${p} %</b></div>`).join('')}</div></div></section>
    </div></div>
    ${locked ? lockCard('Statistiques de votre activité', 'Tout est déjà calculé à partir de vos séances : mois par mois, présence, avancement de chaque client. Pro ouvre la page.') : ''}
  </div>`;
}

/* =========================================================
   Vue : offres
   ========================================================= */
function vOffres() {
  const P = S.plan;
  const lede = P === 'trial' ? "Vous testez Pro gratuitement. Rien n'est prélevé sans votre accord." : P === 'free' ? 'Vous êtes sur le plan Gratuit. Toutes vos données sont conservées.' : 'Abonnement Pro actif, prochain prélèvement le 3 janvier 2027.';
  let status;
  if (P === 'trial') status = `<div><h2>Essai Pro : jour 12 sur 30</h2><p>Toutes les fonctions Pro sont ouvertes jusqu'au 21 décembre. Ensuite, votre compte passe au plan Gratuit sans rien perdre : clients, séances et documents restent là.</p></div>
    <div><div class="daygrid" aria-hidden="true">${Array.from({length:30}, (_, i) => `<i class="${i < 11 ? 'on' : i === 11 ? 'now' : ''}"></i>`).join('')}</div><div class="daygrid-l"><span>22 nov.</span><span>aujourd'hui</span><span>21 déc.</span></div></div>`;
  else if (P === 'free') status = `<div><h2>${plural(S.previews, 'aperçu')} Pro ce mois-ci</h2><p>Chaque mois, le plan Gratuit donne 3 aperçus : ouvrir un graphique, la page Statistiques ou la lecture d'un PDF, le temps d'une visite. Compteur remis à zéro le 1er janvier.</p></div>
    <div><div class="daygrid" style="grid-template-columns:repeat(3,minmax(0,1fr));max-width:220px" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i < 3 - S.previews ? 'now' : 'on'}" style="aspect-ratio:2"></i>`).join('')}</div><div class="daygrid-l" style="max-width:220px"><span>${3 - S.previews} utilisé${3 - S.previews > 1 ? 's' : ''}</span><span>${S.previews} restant${S.previews > 1 ? 's' : ''}</span></div></div>`;
  else status = '<div><h2>Pro, mensuel</h2><p>19 € par mois, sans engagement. Factures disponibles dans les réglages du compte.</p></div><div></div>';
  const Y = ic('check'), N = '<span aria-label="Non">—</span>';
  const rows = [
    ['Clients actifs', '5', 'Illimité', 'Illimité'],
    ['Coachs dans le compte', '1', '1', "Jusqu'à 5"],
    ['Fiches clients, notes et historique', Y, Y, Y],
    ['Séance en direct et récaps', Y, Y, Y],
    ['Import Excel et CSV', Y, Y, Y],
    ['Graphiques d’évolution modulables', 'Aperçu', Y, Y],
    ['Page Statistiques', 'Aperçu', Y, Y],
    ['Lecture des PDF et des photos de carnets', 'Aperçu', Y, Y],
    ['Récap de séance prêt à envoyer', N, Y, Y],
    ['Export PDF des bilans', N, Y, Y],
    ['Planning et clients partagés entre coachs', N, N, Y],
  ];
  const cell = v => v === Y ? `<td>${Y}</td>` : v === N ? `<td class="no">${N}</td>` : `<td class="lim">${v}</td>`;
  const btn = (v, label) => S.plan === v || (v === 'pro' && S.plan === 'pro') ? `<span class="chip ok">${ic('check')}Votre offre</span>` : `<button class="btn ${v === 'pro' ? 'pri' : ''} sm" data-act="plan" data-v="${v}">${label}</button>`;
  return `<div class="head"><div class="head-t"><h1>Offres</h1><p class="lede">${lede}</p></div></div>
  <section class="panel" style="margin-bottom:20px"><div class="panel-b trial-b">${status}</div></section>
  <section class="panel" style="margin-bottom:20px"><div class="tbl"><table class="plans">
    <thead><tr><th><span class="plan-n">Comparer</span><span class="plan-p"><small>Prix hors taxes</small></span></th>
      <th><span class="plan-n">Échauffement</span><span class="plan-p">Gratuit<small>pour toujours</small></span></th>
      <th class="hi"><span class="plan-n">Pro</span><span class="plan-p">19 € par mois<small>ou 190 € par an</small></span></th>
      <th><span class="plan-n">Studio</span><span class="plan-p">49 € par mois<small>pour une petite équipe</small></span></th></tr></thead>
    <tbody>${rows.map(([l, a, b, c]) => `<tr><td>${l}</td>${cell(a)}${cell(b).replace('<td', '<td class="hi"').replace('class="hi" class="', 'class="hi ')}${cell(c)}</tr>`).join('')}</tbody>
    <tfoot><tr><td></td><td>${btn('free', 'Rester en Gratuit')}</td><td class="hi">${S.plan === 'trial' ? `<button class="btn pri sm" data-act="plan" data-v="pro">Garder Pro après l'essai</button>` : btn('pro', 'Passer à Pro')}</td><td><button class="btn sm" data-act="toast" data-msg="Demande notée. Dans le vrai produit, un email de prise de contact partirait.">Être recontacté</button></td></tr></tfoot>
  </table></div></section>
  <section class="panel"><div class="panel-b demo-bar"><p><b>Pour la démo</b>, voyez l'app comme un coach selon son offre. En Gratuit, les graphiques, les statistiques et la lecture des PDF se verrouillent, avec des aperçus limités.</p>
    <div class="seg" role="group" aria-label="Simuler une offre">${[['trial', 'Essai Pro'], ['free', 'Gratuit'], ['pro', 'Pro']].map(([v, l]) => `<button data-act="plan" data-v="${v}" aria-pressed="${S.plan === v}">${l}</button>`).join('')}</div></div></section>`;
}

/* =========================================================
   Vue : connexion
   ========================================================= */
function barArt() {
  const plates = [['#d23628', 58, 330, '25'], ['#1f4ab8', 48, 330, '20'], ['#f3c316', 40, 330, '15'], ['#1a8549', 32, 330, '10'], ['#ffffff', 26, 196, '5']];
  let x = 140, p = '', lab = '';
  plates.forEach(([col, w, h, kg]) => {
    p += `<rect x="${x}" y="${190 - h / 2}" width="${w}" height="${h}" rx="9" fill="${col}" stroke="#0b1533" stroke-opacity=".55" stroke-width="2"/><rect x="${x}" y="${190 - h / 2}" width="${w}" height="${h}" rx="9" fill="url(#shade)"/>`;
    lab += `<text x="${x + w / 2}" y="392" text-anchor="middle" fill="#fff" fill-opacity=".85" font-size="15" font-weight="700">${kg}</text>`;
    x += w + 3;
  });
  return `<svg class="bar" viewBox="0 0 600 400" role="img" aria-label="Extrémité d'une barre chargée : disques de 25, 20, 15, 10 et 5 kilos">
    <defs><linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ecf0"/><stop offset=".5" stop-color="#b9bec6"/><stop offset="1" stop-color="#7f858e"/></linearGradient></defs>
    <rect x="-20" y="179" width="140" height="22" fill="url(#steel)"/>
    <rect x="108" y="150" width="28" height="80" rx="4" fill="url(#steel)" stroke="#0b1533" stroke-opacity=".4"/>
    <rect x="130" y="168" width="440" height="44" rx="5" fill="url(#steel)" stroke="#0b1533" stroke-opacity=".35"/>
    ${p}
    <rect x="${x + 2}" y="154" width="30" height="72" rx="5" fill="#2b2d33"/><circle cx="${x + 17}" cy="168" r="4" fill="#9aa0a8"/>
    <rect x="566" y="164" width="10" height="52" rx="3" fill="url(#steel)"/>
    ${lab}
  </svg>`;
}
function vLogin() {
  const up = S.loginMode === 'up';
  const form = up ? `<form class="login-form" id="f-signup">
      <h1>Créer votre espace</h1>
      <p class="fine">Déjà inscrit ? <button type="button" class="link" data-act="login-mode" data-v="in">Se connecter</button></p>
      <div class="form-grid"><label class="field">Prénom<input class="inp" id="su-first" autocomplete="given-name" required></label><label class="field">Nom<input class="inp" id="su-last" autocomplete="family-name" required></label></div>
      <label class="field">Email<input class="inp" id="su-mail" type="email" autocomplete="email" required></label>
      <label class="field">Mot de passe<input class="inp" id="su-pass" type="password" autocomplete="new-password" minlength="8" required><span class="fine" style="font-weight:400">8 caractères minimum</span></label>
      <label class="field">Votre activité<select class="inp" id="su-role"><option>Coach indépendant</option><option>Coach en salle</option><option>Préparateur physique</option><option>Enseignant en activité physique adaptée</option></select></label>
      <label class="check"><input type="checkbox" id="su-cgu" required>J'accepte les conditions d'utilisation et la politique de confidentialité.</label>
      <button class="btn pri block" type="submit">Créer mon espace et démarrer l'essai</button>
      <p class="fine">30 jours de Pro offerts, sans carte bancaire. Ensuite, plan Gratuit si vous ne choisissez rien.</p>
    </form>` : `<form class="login-form" id="f-login">
      <h1>Connexion</h1>
      <p class="fine">Pas encore de compte ? <button type="button" class="link" data-act="login-mode" data-v="up">Créer mon espace coach</button></p>
      <label class="field">Email<input class="inp" id="li-mail" type="email" autocomplete="email" value="malik.durand@example.com" required></label>
      <label class="field">Mot de passe<input class="inp" id="li-pass" type="password" autocomplete="current-password" value="demo-kilo-2026" required></label>
      <div class="row"><label class="check"><input type="checkbox" id="li-keep" checked>Rester connecté</label><button type="button" class="link" data-act="toast" data-msg="Dans le vrai produit, un lien de réinitialisation partirait par email.">Mot de passe oublié ?</button></div>
      <button class="btn pri block" type="submit">Se connecter</button>
      <div class="or">ou</div>
      <button type="button" class="btn block" data-act="toast" data-msg="Dans le vrai produit, un lien de connexion à usage unique partirait par email.">${ic('mail')}Recevoir un lien de connexion</button>
      <p class="fine">Prototype : les identifiants sont préremplis et rien n'est envoyé.</p>
    </form>`;
  return `<div class="login">
    <div class="login-art"><a class="brand" href="#aujourdhui">${LOGO}<b>kilo</b></a>${barArt()}<p><b>Le carnet de suivi des coachs sportifs.</b> Dans Kilo, chaque type de séance porte la couleur de son disque : force en rouge, hypertrophie en bleu, endurance en jaune, mobilité en vert, récupération en blanc.</p></div>
    <div class="login-side">${form}</div>
  </div>`;
}

/* =========================================================
   Modales et messages
   ========================================================= */
let lastFocus = null;
function openModal(html) {
  lastFocus = document.activeElement;
  $('#modal-root').innerHTML = `<div class="modal-back" data-act="modal-bg"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const f = $('#modal-root .modal input, #modal-root .modal textarea, #modal-root .modal select, #modal-root .modal button');
  if (f) f.focus();
}
function closeModal() {
  if (!$('#modal-root').innerHTML) return;
  $('#modal-root').innerHTML = '';
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
}
let toastT = 0;
function toast(msg) {
  const t = $('#toast');
  t.innerHTML = `${ic('check')}<span>${esc(msg)}</span>`;
  t.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => { t.hidden = true; }, 3400);
}
function openAddClient() {
  const act = CLIENTS.filter(c => c.status === 'actif').length, capped = S.plan === 'free' && act >= 5;
  openModal(`<form id="f-client"><div class="modal-h"><div><h2>Nouveau client</h2><p>Le reste se complète au premier bilan.</p></div><button type="button" class="icon-btn" data-act="modal-close" aria-label="Fermer">${ic('x')}</button></div>
  <div class="modal-b"><div class="form-grid">
    <label class="field">Prénom<input class="inp" id="nc-first" autocomplete="off" required></label>
    <label class="field">Nom<input class="inp" id="nc-last" autocomplete="off" required></label>
    <label class="field">Objectif<select class="inp" id="nc-goal"><option>Perte de poids</option><option>Prise de masse</option><option>Remise en forme</option><option>Préparation physique</option><option>Force</option><option>Mobilité et santé</option></select></label>
    <label class="field">Formule<select class="inp" id="nc-formule"><option>Individuel</option><option>Duo</option><option>Small group</option><option>À distance</option></select></label>
    <label class="field">Poids actuel, kg<input class="inp" id="nc-w" inputmode="decimal" placeholder="72,5"></label>
    <label class="field">Poids visé, kg<input class="inp" id="nc-wg" inputmode="decimal" placeholder="68"></label>
    <label class="field">Téléphone<input class="inp" id="nc-tel" inputmode="tel"></label>
    <label class="field">Email<input class="inp" id="nc-mail" type="email"></label>
    <label class="field full">Santé, blessures, précautions<textarea class="inp" id="nc-health" rows="3" placeholder="Opérations, douleurs, traitements, avis médical…"></textarea></label>
  </div>${capped ? `<p class="warn-line">${ic('lock')}Le plan Gratuit inclut 5 clients actifs et vous en avez ${act}. La fiche sera créée en prospect ; passez à Pro pour la suivre en séance.</p>` : ''}</div>
  <div class="modal-f"><button type="button" class="btn" data-act="modal-close">Annuler</button><button class="btn pri" type="submit">Créer la fiche</button></div></form>`);
}
function addClient(o) {
  const capped = S.plan === 'free' && CLIENTS.filter(c => c.status === 'actif').length >= 5;
  const w = num(o.w), wg = num(o.wg), base = Number.isFinite(w) ? w : 70;
  const c = {id:`${slug(o.first + '-' + o.last)}-${CLIENTS.length + 1}`, first:o.first, last:o.last, age:null, h:null, goal:o.goal || 'À définir', formule:o.formule || 'Individuel', rythme:'À définir au premier bilan',
    status:capped ? 'prospect' : 'actif', since:'2026-12-03', pack:null, place:'Salle du Parc', types:['hyper'], main:'poids', ago:null, single:true,
    m:{poids:[base, base, Number.isFinite(wg) ? wg : base]}, health:o.health || 'À compléter lors du bilan.', phone:o.tel || '—', mail:o.mail || '—', seed:200 + CLIENTS.length};
  CLIENTS.push(c); C[c.id] = c;
  return c;
}
function openMsg(id) {
  const m = MSG[id], c = C[id];
  openModal(`<div class="modal-h"><div><h2>${m.title}</h2><p>Un message prêt à coller dans WhatsApp, un SMS ou un email.</p></div><button class="icon-btn" data-act="modal-close" aria-label="Fermer">${ic('x')}</button></div>
  <div class="modal-b"><label class="field">Message pour ${esc(c.first)}<textarea class="inp" id="msg-txt" rows="7">${esc(m.text)}</textarea></label><p class="muted" style="margin-top:10px">${esc(c.first)} : ${esc(c.phone)}</p></div>
  <div class="modal-f"><a class="btn" href="#client-${id}">Ouvrir la fiche</a><button class="btn pri" data-act="copy" data-src="msg-txt">${ic('copy')}Copier le message</button></div>`);
}
async function copyText(t) {
  const ta = $('#' + t.dataset.src);
  if (!ta) return;
  try { await navigator.clipboard.writeText(ta.value); toast('Texte copié.'); }
  catch (e) { ta.focus(); ta.select(); toast('Copie bloquée ici : le texte est sélectionné, faites Ctrl+C.'); }
}
function startFor(id, k, ti) {
  if (S.live) {
    if (S.live.who === id) { location.hash = 'seance'; return; }
    const c = C[S.live.who];
    openModal(`<div class="modal-h"><div><h2>Une séance est déjà en cours</h2><p>Avec ${esc(fullName(c))}, depuis ${clock(elapsed())}.</p></div><button class="icon-btn" data-act="modal-close" aria-label="Fermer">${ic('x')}</button></div><div class="modal-b"><p>Terminez-la ou enregistrez-la avant d'en lancer une autre.</p></div><div class="modal-f"><button class="btn" data-act="modal-close">Annuler</button><a class="btn pri" href="#seance">Aller à la séance</a></div>`);
    return;
  }
  S.startFor = {id, k, ti};
  if (location.hash === '#seance') render(); else location.hash = 'seance';
}

/* =========================================================
   Actions
   ========================================================= */
function setPlan(v) {
  S.plan = v; S.peek = false;
  render();
  toast(v === 'free' ? 'Vous voyez maintenant Kilo comme un coach en plan Gratuit.' : v === 'pro' ? 'Pro activé pour la démo. Aucun paiement n’est branché.' : 'Retour à l’essai Pro.');
}
function closeNav() { $('#app').classList.remove('nav-open'); $('#scrim').hidden = true; }
function hideQ() { const r = $('#q-res'); if (r) r.hidden = true; }
function showQ(v) {
  const r = $('#q-res'), q = norm(v);
  if (!r) return;
  if (!q) { r.hidden = true; return; }
  const xs = CLIENTS.filter(c => norm(`${c.first} ${c.last} ${c.goal}`).includes(q)).slice(0, 6);
  r.innerHTML = xs.length ? xs.map(c => `<a href="#client-${c.id}">${av(c, 'sm')}${esc(fullName(c))}<span>${esc(c.goal)}</span></a>`).join('') : '<p class="q-empty">Aucun client ne correspond.</p>';
  r.hidden = false;
}
const moveEx = (i, d) => { const ex = S.live.ex, j = i + d; if (j < 0 || j >= ex.length) return; [ex[i], ex[j]] = [ex[j], ex[i]]; render(); };
const ACT = {
  'nav-open': () => { $('#app').classList.add('nav-open'); $('#scrim').hidden = false; },
  'nav-close': closeNav,
  go: t => { location.hash = t.dataset.to; },
  'modal-close': closeModal,
  'modal-bg': (t, e) => { if (e.target === t) closeModal(); },
  toast: t => toast(t.dataset.msg),
  plan: t => setPlan(t.dataset.v),
  peek: () => { if (S.previews < 1) return; S.previews--; S.peek = true; render(); toast(`Aperçu ouvert. ${S.previews ? `Il vous en reste ${S.previews} ce mois-ci.` : 'C’était le dernier du mois.'}`); },
  'cf-st': t => { S.cf.st = t.dataset.v; $$('[data-act="cf-st"]').forEach(b => b.setAttribute('aria-pressed', b === t)); renderList(); },
  'cf-view': t => { S.cf.view = t.dataset.v; $$('[data-act="cf-view"]').forEach(b => b.setAttribute('aria-pressed', b === t)); renderList(); },
  'cf-reset': () => { S.cf = {q:'', st:'tous', formule:'', sort:S.cf.sort, view:S.cf.view}; render(); },
  'add-client': openAddClient,
  ctab: t => { S.ctab[t.dataset.id] = t.dataset.v; render(); },
  'ch-range': t => { chartState(C[t.dataset.id]).range = t.dataset.v; render(); },
  'ch-k': t => { chartState(C[t.dataset.id]).k = t.dataset.v; render(); },
  'ch-goal': t => { const s = chartState(C[t.dataset.id]); s.goal = !s.goal; render(); },
  'ch-ses': t => { const s = chartState(C[t.dataset.id]); s.ses = !s.ses; render(); },
  'start-for': t => startFor(t.dataset.id, t.dataset.k, t.dataset.ti),
  'import-for': t => { S.importFor = t.dataset.id || null; if (location.hash === '#import') render(); else location.hash = 'import'; },
  attn: t => openMsg(t.dataset.id),
  copy: t => copyText(t),
  'set-check': t => { const e = S.live.ex[+t.dataset.i], s = e.sets[+t.dataset.j]; s.done = !s.done; S.rest = s.done ? {end:Date.now() + e.rest * 1000, total:e.rest} : null; render(); },
  'set-add': t => { const e = S.live.ex[+t.dataset.i], l = e.sets.at(-1) || {kg:'', reps:10}; e.sets.push({kg:l.kg, reps:l.reps, prev:'—', done:false}); render(); },
  'set-del': t => { const e = S.live.ex[+t.dataset.i]; if (e.sets.length > 1) e.sets.pop(); render(); },
  'ex-up': t => moveEx(+t.dataset.i, -1),
  'ex-down': t => moveEx(+t.dataset.i, 1),
  'ex-del': t => { const [e] = S.live.ex.splice(+t.dataset.i, 1); render(); toast(`${e.n} retiré de la séance.`); },
  'lib-add': t => { const n = t.dataset.n.trim(); if (!n) return; S.live.ex.push(newEx(n)); S.libq = ''; render(); const cards = $$('.ex'); if (cards.length) cards.at(-1).scrollIntoView({block:'center', behavior:'smooth'}); toast(`${n} ajouté à la séance.`); },
  'lib-g': t => { S.libg = t.dataset.v; $$('[data-act="lib-g"]').forEach(b => b.setAttribute('aria-pressed', b === t)); $('#lib-list').innerHTML = libHTML(); },
  rpe: t => { S.live.rpe = +t.dataset.n; $$('[data-act="rpe"]').forEach(b => b.setAttribute('aria-pressed', b === t)); },
  'live-pause': () => { const L = S.live; if (L.pauseAt) { L.paused += Date.now() - L.pauseAt; L.pauseAt = 0; } else L.pauseAt = Date.now(); render(); },
  'live-finish': recapModal,
  'live-save': saveLive,
  'rest-skip': () => { S.rest = null; updateRest(); },
  'rest-plus': () => { if (S.rest) { S.rest.end = Math.max(S.rest.end, Date.now()) + 15000; S.rest.total += 15; updateRest(); } },
  isel: t => { S.isel = +t.dataset.id; refreshImport(); },
  'imp-ok': confirmImport,
  'imp-store': storeImport,
  'login-mode': t => { S.loginMode = t.dataset.v; render(); },
};

document.addEventListener('click', e => {
  const tab = e.target.closest('a[data-tab]');
  if (tab) S.ctab[tab.getAttribute('href').replace('#client-', '')] = tab.dataset.tab;
  if (!e.target.closest('.top-search')) hideQ();
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const f = ACT[t.dataset.act];
  if (f) { if (t.tagName === 'A') e.preventDefault(); f(t, e); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') return showQ(t.value);
  if (t.id === 'cl-q') { S.cf.q = t.value; return renderList(); }
  if (t.id === 'lib-q') { S.libq = t.value; $('#lib-list').innerHTML = libHTML(); return; }
  if (t.dataset.f && S.live) { S.live.ex[+t.dataset.i].sets[+t.dataset.j][t.dataset.f] = t.value; return updBoard(); }
  if (t.id === 'lv-note' && S.live) S.live.note = t.value;
});
document.addEventListener('change', e => {
  const t = e.target, x = S.imports.find(i => i.id === S.isel);
  if (t.id === 'cl-formule') { S.cf.formule = t.value; renderList(); }
  else if (t.id === 'cl-sort') { S.cf.sort = t.value; renderList(); }
  else if (t.id === 'file-in') { handleFiles(t.files); t.value = ''; }
  else if (t.id === 'imp-target' && x) { x.target = t.value; x.match = 0; refreshImport(); }
  else if (t.dataset.map != null && x) { x.map[+t.dataset.map] = t.value; refreshImport(); }
  else if (t.dataset.found != null && x) { x.found[+t.dataset.found].sel = t.checked; refreshImport(); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, v = id => ($('#' + id)?.value || '').trim();
  if (f.id === 'f-client') {
    if (!v('nc-first') || !v('nc-last')) return;
    const c = addClient({first:v('nc-first'), last:v('nc-last'), goal:v('nc-goal'), formule:v('nc-formule'), w:v('nc-w'), wg:v('nc-wg'), tel:v('nc-tel'), mail:v('nc-mail'), health:v('nc-health')});
    closeModal(); location.hash = 'client-' + c.id; toast(`Fiche de ${c.first} créée.`);
  } else if (f.id === 'f-start') {
    const tpl = TPL.find(t => t.id === (f.querySelector('input[name=tpl]:checked') || {}).value) || TPL[2];
    const who = v('st-client');
    S.live = {who, ti:v('st-title') || tpl.n, k:tpl.k, start:Date.now(), paused:0, pauseAt:0, rpe:null, note:'', ex:tpl.ex.map(newEx)};
    const w = WEEK.find(x => x.d === 3 && x.who[0] === who && x.s === 'plan');
    if (w) w.s = 'live';
    S.startFor = null; render(); toast(`Chrono lancé pour ${C[who].first}.`);
  } else if (f.id === 'f-note') {
    const txt = v('note-txt'); if (!txt) return;
    (S.notes[f.dataset.id] ??= []).unshift(['3 décembre', txt]); render(); toast('Note ajoutée.');
  } else if (f.id === 'f-login' || f.id === 'f-signup') {
    const up = f.id === 'f-signup';
    if (up) { S.plan = 'trial'; S.peek = false; }
    S.loginMode = 'in'; location.hash = 'aujourdhui';
    toast(up ? 'Espace créé. Votre essai Pro de 30 jours commence.' : 'Connexion réussie.');
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeNav(); hideQ(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-act], li[data-act]')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Enter' && e.target.id === 'q') { const a = $('#q-res a'); if (a) { location.hash = a.getAttribute('href').slice(1); hideQ(); e.target.blur(); } }
});
document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('#drop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('#drop'); if (d) d.classList.remove('over'); });
document.addEventListener('drop', e => { const d = e.target.closest && e.target.closest('#drop'); if (d) { e.preventDefault(); d.classList.remove('over'); handleFiles(e.dataTransfer.files); } });

/* =========================================================
   Routeur, graphiques, horloge
   ========================================================= */
const VIEWS = {aujourdhui:vToday, clients:vClients, seance:vSession, import:vImport, stats:vStats, offres:vOffres, connexion:null};
let OBS = [], lastKey = '';
function mountCharts() {
  $$('[data-chart]').forEach(el => {
    const fn = el.dataset.chart === 'week' ? drawWeek : drawLine;
    let w = -1;
    const ro = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; fn(el); } });
    ro.observe(el);
    OBS.push(ro);
  });
}
function parse() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('client-')) return {n:'client', id:h.slice(7)};
  return {n:h in VIEWS ? h : 'aujourdhui'};
}
function render() {
  const r = parse(), key = r.n + (r.id || ''), moved = key !== lastKey;
  lastKey = key;
  OBS.forEach(o => o.disconnect()); OBS = [];
  closeModal(); closeNav();
  if (r.n !== 'import' && moved) S.importFor = r.n === 'client' ? S.importFor : null;
  if (r.n === 'connexion') {
    $('#app').hidden = true; $('#login-root').hidden = false; $('#login-root').innerHTML = vLogin();
    updateRest(); if (moved) window.scrollTo(0, 0); return;
  }
  $('#app').hidden = false; $('#login-root').hidden = true; $('#login-root').innerHTML = '';
  $('#side').innerHTML = sideHTML(r.n);
  $('#top').innerHTML = topHTML();
  $('#view').innerHTML = r.n === 'client' ? vClient(r.id) : VIEWS[r.n]();
  mountCharts();
  updateRest();
  if (moved) window.scrollTo(0, 0);
}
setInterval(() => {
  if (S.live) { const t = clock(elapsed()); $$('[data-clock]').forEach(el => { el.textContent = t; }); }
  updateRest();
}, 500);

window.claude?.hot?.snapshot?.(() => ({plan:S.plan, previews:S.previews, live:S.live, week:WEEK.map(w => w.s), saved:S.saved.map(x => ({...x, date:+x.date}))}));
function boot(data) {
  if (data && data.plan) {
    S.plan = data.plan; S.previews = data.previews ?? S.previews;
    if ('live' in data) S.live = data.live;
    if (Array.isArray(data.week)) data.week.forEach((s, i) => { if (WEEK[i]) WEEK[i].s = s; });
    if (Array.isArray(data.saved)) S.saved = data.saved.map(x => ({...x, date:new Date(x.date)}));
  }
  window.addEventListener('hashchange', render);
  render();
}
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
})();
