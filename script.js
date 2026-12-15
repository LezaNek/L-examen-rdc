const RDC_DATA = {
  "Nord-Kivu": ["Butembo", "Beni", "Goma", "Kasindi", "Oicha", "Lubero", "Kanyabayonga", "Kirumba", "Kyondo", "Rutshuru", "Kiwanja", "Sake", "Masisi", "Walikale", "Mangina"],
  "Ituri": ["Bunia", "Ariwara", "Mahagi", "Aru", "Komanda", "Mambasa", "Ingbokolo", "Mongbwalu", "Tchomia", "Kasenyi"],
  "Sud-Kivu": ["Bukavu", "Uvira", "Baraka", "Kamituga", "Kavumu", "Minova", "Luvungi", "Fizi", "Shabunda", "Mwenga"],
  "Tshopo": ["Kisangani", "Isangi", "Yangambi", "Ubundu", "Banalia", "Basoko"],
  "Bas-Uele": ["Buta", "Aketi", "Bondo", "Poko", "Bambesa"],
  "Haut-Uele": ["Isiro", "Durba", "Watsa", "Dungu", "Faradje", "Aba", "Niangara"],
  "Maniema": ["Kindu", "Kasongo", "Kalima", "Namoya", "Salamabila", "Punia", "Kampene"],
  "Haut-Katanga": ["Lubumbashi", "Likasi", "Kipushi", "Kasumbalesa", "Kambove", "Sakania", "Pweto", "Kasenga"],
  "Lualaba": ["Kolwezi", "Fungurume", "Kakanda", "Dilolo", "Kasaji", "Mutshatsha"],
  "Tanganyika": ["Kalemie", "Kongolo", "Manono", "Moba", "Nyunzu", "Kabalo"],
  "Haut-Lomami": ["Kamina", "Bukama", "Malemba-Nkulu", "Kabongo", "Kaniama"],
  "Kinshasa": ["Kinshasa (Gombe)", "Kinshasa (Limete)", "Kinshasa (Masina)", "Kinshasa (Ngaliema)", "Kinshasa (Matete)", "Kinshasa (N'djili)"],
  "Kongo-Central": ["Matadi", "Boma", "Moanda", "Mbanza-Ngungu", "Lukala", "Lufu", "Kasangulu", "Tshela", "Inkisi"],
  "Kasaï-Oriental": ["Mbuji-Mayi", "Miabi", "Tshilenge", "Katanda"],
  "Kasaï-Central": ["Kananga", "Demba", "Dibaya", "Kazumba", "Luiza"],
  "Kasaï": ["Tshikapa", "Ilebo", "Luebo", "Mweka", "Kamonia"],
  "Lomami": ["Kabinda", "Mwene-Ditu", "Ngandajika", "Luputa", "Lubao"],
  "Sankuru": ["Lusambo", "Lodja", "Kole", "Katako-Kombe", "Lomela"],
  "Équateur": ["Mbandaka", "Basankusu", "Bikoro", "Lukolela", "Ingende"],
  "Sud-Ubangi": ["Gemena", "Zongo", "Libenge", "Budjala", "Kungu"],
  "Nord-Ubangi": ["Gbadolite", "Businga", "Mobayi-Mbongo", "Bosobolo", "Yakoma"],
  "Mongala": ["Lisala", "Bumba", "Bongandanga"],
  "Tshuapa": ["Boende", "Ikela", "Bokungu", "Monkoto", "Befale"],
  "Kwilu": ["Bandundu", "Kikwit", "Bulungu", "Idiofa", "Gungu", "Masi-Manimba"],
  "Kwango": ["Kenge", "Kasongo-Lunda", "Kahemba", "Popokabaka", "Feshi"],
  "Mai-Ndombe": ["Inongo", "Nioki", "Kutu", "Mushie", "Oshwe", "Bolobo"]
};

const POLES = {
  produits: { label: "Produits", branches: ["Tout", "Style Homme (vêtements, costumes, chaussures, montres)", "Style Dame (robes, ensembles, chaussures, sacs, pagnes)", "Téléphones, Ordinateurs & Électronique", "Cosmétiques & Beauté", "Motos, Véhicules & Pièces détachées", "Matériaux BTP & Quincaillerie", "Électroménager & Meubles", "Vivres & Produits agricoles", "Autre"] },
  immobilier: { label: "Immobilier", branches: ["Tout", "Parcelles & Terrains à vendre", "Maisons à vendre", "Maisons & Appartements à louer", "Boutiques, Dépôts & Bureaux à louer"] },
  btp: { label: "Techniciens BTP", branches: ["Tout", "Maçons & Aide-maçons", "Électriciens bâtiment & Solaire", "Plombiers & Sanitaires", "Menuisiers & Charpentiers", "Soudeurs & Ferrailleurs", "Peintres & Carreleurs", "Manœuvres & Ouvriers de chantier", "Transport & Autres services de terrain"] }
};

let state = { user: null, activePole: 'produits', activeFlux: 'demande', activeBranch: 'Tout', showMemberCount: false, totalMembers: 148, posts: [] }, compressedMediaData = null, welcomeSlideIdx = 0;

window.onload = () => {
  loadState();
  initGeoSelects();
  if (!state.user) {
    document.getElementById('onboardingOverlay').classList.remove('hidden');
  } else {
    updateHeaderUI();
    renderSubBranches();
    renderFeed();
  }
  verifierAccesAdmin();
};

function verifierAccesAdmin() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('admin') === 'true') {
    const codeSecurite = prompt("Accès réservé à l'administration LezaNek. Entrez votre code PIN :");
    if (codeSecurite === "2026") {
      document.getElementById('admTotalUsers').innerText = state.totalMembers;
      document.getElementById('admTotalPosts').innerText = state.posts.length;
      document.getElementById('admToggleCounter').checked = state.showMemberCount;
      document.getElementById('adminModal').classList.remove('hidden');
    } else {
      alert("Accès refusé.");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }
}

function togglePublicCounter() {
  state.showMemberCount = document.getElementById('admToggleCounter').checked;
  saveState();
  updateHeaderUI();
}

function loadState() {
  const saved = localStorage.getItem('lezanek_state_v1');
  if (saved) { state = JSON.parse(saved); return; }
  const now = Date.now();
  state.posts = [
    { id: "p1", flux: "demande", pole: "produits", branch: "Style Dame (robes, ensembles, chaussures, sacs, pagnes)", title: "Cherche pagne Wax hollandais original 6 yards", desc: "Besoin urgent pour cérémonie samedi. Paiement cash après vérification.", province: "Nord-Kivu", city: "Butembo", authorName: "Membre Vérifié #482", phone: "+243990000111", anon: true, createdAt: now - 7200000, closed: false, reports: 0, likes: 12, proposals: [] },
    { id: "p2", flux: "offre", pole: "btp", branch: "Maçons & Aide-maçons", title: "Équipe de 4 maçons qualifiés disponibles immédiatement", desc: "Élévation murs, crépissage, pose pavés et fondations.", province: "Nord-Kivu", city: "Goma", authorName: "Maître Paluku BTP", phone: "+243990000222", anon: false, createdAt: now - 18000000, closed: false, reports: 0, likes: 27, proposals: [] },
    { id: "p3", flux: "demande", pole: "immobilier", branch: "Boutiques, Dépôts & Bureaux à louer", title: "Cherche dépôt sécurisé proche boulevard", desc: "Surface moyenne pour stockage marchandises, accès véhicule.", province: "Nord-Kivu", city: "Beni", authorName: "Kambale Négoce", phone: "+243990000333", anon: false, createdAt: now - 28800000, closed: false, reports: 0, likes: 9, proposals: [] }
  ];
  saveState();
}

function saveState() { localStorage.setItem('lezanek_state_v1', JSON.stringify(state)); }
function initGeoSelects() {
  const obProv = document.getElementById('obProvince');
  const filterCity = document.getElementById('filterCity');

  Object.keys(RDC_DATA).forEach(prov => {
    obProv.innerHTML += `<option value="${prov}">${prov}</option>`;

    const group = document.createElement('optgroup');
    group.label = `📍 ${prov}`;
    RDC_DATA[prov].forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      group.appendChild(opt);
    });
    filterCity.appendChild(group);
  });

  populateCities('obProvince', 'obCity');
}

function populateCities(provId, cityId) {
  const prov = document.getElementById(provId).value;
  document.getElementById(cityId).innerHTML = (RDC_DATA[prov] || []).map(c => `<option value="${c}">${c}</option>`).join('') + `<option value="Autre cité / centre">+ Autre cité / centre</option>`;
}

function goToStep(step) {
  if (step === 3) {
    const name = document.getElementById('obName').value.trim(), phone = document.getElementById('obPhone').value.trim(), pin = document.getElementById('obPin').value.trim();
    if (!name || phone.length < 10 || pin.length !== 4) { alert("Remplissez nom, WhatsApp et code PIN à 4 chiffres."); return; }
  }
  [1, 2, 3, 4].forEach(n => document.getElementById('step' + n).classList.add('hidden'));
  document.getElementById('step' + step).classList.remove('hidden');
  if (step === 4) renderWelcomeSlide();
}

const WELCOME_SLIDES = [
  { icon: "⚡", title: "1. Efficacité Directe", text: "Publiez vos recherches gratuitement ; les vendeurs et techniciens actifs de toute la RDC vous répondent en direct." },
  { icon: "🛡️", title: "2. Anonymat Contrôlé", text: "Votre numéro WhatsApp reste masqué en public. Vous décidez vous-même qui débloque votre contact." },
  { icon: "🤝", title: "3. Sécurité & Fiabilité", text: "Vérifiez l'indice de fiabilité (👍), privilégiez les lieux publics sûrs et ne payez jamais avant vérification." }
];

function renderWelcomeSlide() {
  const s = WELCOME_SLIDES[welcomeSlideIdx];
  document.getElementById('slideBox').innerHTML = `<div class="welcome-icon">${s.icon}</div><h2>${s.title}</h2><p class="sub" style="font-size:14px;color:#1F2937;margin-top:8px;">${s.text}</p>`;
  document.getElementById('slideDots').innerHTML = WELCOME_SLIDES.map((_, i) => `<span style="width:10px;height:10px;border-radius:50%;background:${i===welcomeSlideIdx?'#F97316':'#CBD5E1'}"></span>`).join('');
  document.getElementById('slideNextBtn').innerText = welcomeSlideIdx === 2 ? "Accéder à LezaNek 🚀" : "Suivant →";
}

function nextWelcomeSlide() { if (welcomeSlideIdx < 2) { welcomeSlideIdx++; renderWelcomeSlide(); } else finishOnboarding(); }

function finishOnboarding() {
  const prov = document.getElementById('obProvince').value; let city = document.getElementById('obCity').value;
  if (city === "Autre cité / centre") city = prompt("Nom de votre cité ou centre :") || prov;
  state.user = { id: "u_" + Date.now(), name: document.getElementById('obName').value.trim(), phone: document.getElementById('obPhone').value.trim(), pin: document.getElementById('obPin').value.trim(), province: prov, city, joinedAt: Date.now(), proDays: 30 };
  state.totalMembers++; saveState(); document.getElementById('onboardingOverlay').classList.add('hidden'); updateHeaderUI(); renderSubBranches(); renderFeed();
}

function updateHeaderUI() {
  document.getElementById('currentLocationLabel').innerText = `${state.user.city} (${state.user.province})`;
  const daysLeft = Math.max(0, state.user.proDays - Math.floor((Date.now() - state.user.joinedAt) / 86400000));
  document.getElementById('proStatusText').innerText = daysLeft > 0 ? `PRO : ${daysLeft}j offerts` : `Compte Base`;
  document.getElementById('trialDetailText').innerText = daysLeft > 0 ? `Il vous reste ${daysLeft} jours d'accès PRO gratuit.` : `Activez le Pass PRO à 2 $ / 5 000 FC.`;
  document.getElementById('memberCounterBadge').innerText = state.showMemberCount ? `• ${state.totalMembers} membres` : '';
  if (document.getElementById('admToggleCounter')) {
    document.getElementById('admToggleCounter').checked = state.showMemberCount;
  }
}

function switchPole(pole) {
  state.activePole = pole; state.activeBranch = 'Tout';
  ['navProduits', 'navImmobilier', 'navBtp', 'navProfil'].forEach(id => document.getElementById(id).classList.remove('active'));
  document.getElementById(pole === 'produits' ? 'navProduits' : pole === 'immobilier' ? 'navImmobilier' : pole === 'btp' ? 'navBtp' : 'navProfil').classList.add('active');
  const isProfil = pole === 'profil'; document.querySelector('.flux-tabs').classList.toggle('hidden', isProfil); document.getElementById('subBranchBar').classList.toggle('hidden', isProfil);
  if (isProfil) renderProfile(); else { renderSubBranches(); renderFeed(); }
}

function switchFlux(flux) { state.activeFlux = flux; document.getElementById('tabDemandes').classList.toggle('active', flux === 'demande'); document.getElementById('tabOffres').classList.toggle('active', flux === 'offre'); renderFeed(); }

function renderSubBranches() { document.getElementById('subBranchBar').innerHTML = POLES[state.activePole].branches.map(b => `<button class="pill ${state.activeBranch === b ? 'active' : ''}" onclick="selectBranch('${b.replace(/'/g, "\\'")}')">${b.split(' (')[0]}</button>`).join(''); }

function selectBranch(b) { state.activeBranch = b; renderSubBranches(); renderFeed(); }

function renderFeed() {
  const feed = document.getElementById('mainFeed'), cityFilter = document.getElementById('filterCity').value, query = document.getElementById('searchInput').value.toLowerCase().trim(), now = Date.now(), LIMIT = 48 * 3600 * 1000;
  const filtered = state.posts.filter(p => !(p.flux === 'demande' && (now - p.createdAt) > LIMIT) && p.reports < 3 && p.pole === state.activePole && p.flux === state.activeFlux && (state.activeBranch === 'Tout' || p.branch === state.activeBranch) && (cityFilter === 'ALL' || p.city === cityFilter) && (!query || `${p.title} ${p.desc} ${p.city} ${p.province}`.toLowerCase().includes(query)));
  if (!filtered.length) { feed.innerHTML = `<div class="card" style="text-align:center;padding:30px 16px;"><div style="font-size:36px;">📭</div><div style="font-weight:800;color:var(--navy);">Aucune annonce dans cette catégorie</div><button class="btn btn-green" style="margin-top:12px;" onclick="openPublishModal()">+ Publier maintenant</button></div>`; return; }
  feed.innerHTML = filtered.map(p => {
    const hLeft = Math.max(1, Math.ceil((LIMIT - (now - p.createdAt)) / 3600000)), isOwner = state.user && p.authorPhone === state.user.phone;
    let propHTML = '';
    if (p.flux === 'demande' && p.proposals && p.proposals.length) {
      propHTML = isOwner ? `<div style="margin-top:10px;border-top:1px dashed var(--border);padding-top:8px;"><div style="font-size:12px;font-weight:800;">📩 Propositions reçues (${p.proposals.length}) :</div>${p.proposals.map(pr => `<div class="proposal-item"><strong>${pr.senderName}</strong> <span class="trust-score">👍 ${pr.senderLikes||1}</span><div><strong>${pr.price}</strong> — ${pr.msg}</div><div style="display:flex;gap:6px;margin-top:6px;"><button class="btn btn-green btn-sm" onclick="unlockWhatsApp('${pr.senderPhone}','${p.title.replace(/'/g,"\\'")}')">💬 WhatsApp</button><button class="btn btn-light btn-sm" onclick="ratePro('${p.id}')">👍 Fiable</button></div></div>`).join('')}</div>` : `<div style="margin-top:8px;font-size:12px;font-weight:800;color:var(--orange);">🔥 ${p.proposals.length} pro(s) ont répondu</div>`;
    }
    return `<div class="card"><div class="card-header"><div><span class="loc-badge">📍 ${p.city} • ${p.province}</span><span class="cat-badge">${p.branch.split(' (')[0]}</span></div><span class="time-left">${p.closed ? '✅ Clôturé' : (p.flux === 'demande' ? `⏳ ${hLeft}h` : '⭐ PRO')}</span></div><div class="card-title">${p.title}</div>${p.desc ? `<div class="card-desc">${p.desc}</div>` : ''}${p.media ? (p.mediaType === 'video' ? `<video src="${p.media}" controls class="card-img"></video>` : `<img src="${p.media}" class="card-img" />`) : ''}<div class="card-meta"><div><span class="author-info">${p.anon ? '🕵️ ' : '👤 '}${p.authorName}</span> <span class="trust-score">👍 ${p.likes}</span></div><div style="display:flex;gap:6px;"><button class="btn btn-light btn-sm" onclick="shareWhatsApp('${p.title.replace(/'/g,"\\'")}','${p.city}')">📤</button><button class="btn btn-light btn-sm" onclick="reportPost('${p.id}')">⚠️</button></div></div>${propHTML}<div class="card-actions">${p.flux === 'demande' ? (isOwner ? `<button class="btn btn-light" onclick="toggleClosePost('${p.id}')">${p.closed ? 'Réouvrir' : '✅ Clôturer'}</button>` : (!p.closed ? `<button class="btn btn-orange" onclick="openProposeModal('${p.id}')">✋ Proposer une offre</button>` : '')) : `<button class="btn btn-green" onclick="unlockWhatsApp('${p.phone}','${p.title.replace(/'/g,"\\'")}')">💬 Contacter sur WhatsApp</button>`}</div></div>`;
  }).join('');
}

function openPublishModal() {
  document.getElementById('pubLocText').innerText = `${state.user.city} (${state.user.province})`;
  document.getElementById('pubPole').value = state.activePole === 'profil' ? 'produits' : state.activePole;
  document.getElementById('pubFlux').value = state.activeFlux;
  updatePubSubBranches();
  compressedMediaData = null;
  document.getElementById('mediaStatus').innerText = '';
  document.getElementById('publishModal').classList.remove('hidden');
}

function updatePubSubBranches() {
  const pole = document.getElementById('pubPole').value, flux = document.getElementById('pubFlux').value;
  document.getElementById('anonRow').classList.toggle('hidden', flux === 'offre');
  document.getElementById('pubSubBranch').innerHTML = POLES[pole].branches.filter(b => b !== 'Tout').map(b => `<option value="${b}">${b}</option>`).join('');
}

function handleMediaUpload(e) {
  const file = e.target.files[0]; if (!file) return;
  const status = document.getElementById('mediaStatus');
  if (file.type.startsWith('video/')) {
    const r = new FileReader(); r.onload = () => { compressedMediaData = { data: r.result, type: 'video' }; status.innerText = "✅ Vidéo prête"; }; r.readAsDataURL(file); return;
  }
  const img = new Image(), r = new FileReader();
  r.onload = ev => {
    img.src = ev.target.result;
    img.onload = () => {
      const c = document.createElement('canvas'), s = Math.min(1, 720 / img.width);
      c.width = img.width * s; c.height = img.height * s;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const d = c.toDataURL('image/jpeg', 0.62);
      compressedMediaData = { data: d, type: 'image' };
      status.innerText = `✅ Photo optimisée (${Math.round((d.length * 3) / 4096)} Ko)`;
    };
  };
  r.readAsDataURL(file);
}
const SB_ID = "iadplixfhcjfktjvzbkw";
const SB_URL = "https://" + SB_ID + ".supabase.co";
const SB_KEY = "sb_publishable_vAtadlEyjdTvCUP0v8JT6Q_qCHUzZGR";
const SB_H = { "apikey": SB_KEY, "Authorization": "Bearer " + SB_KEY, "Content-Type": "application/json", "Prefer": "resolution=merge-duplicates" };

async function syncFromCloud() {
  try {
    const r = await fetch(SB_URL + "/rest/v1/posts?select=*&order=created_at.desc", { headers: SB_H });
    if (r.ok) {
      const rows = await r.json();
      if (rows.length) {
        state.posts = rows.map(x => ({ id: x.id, flux: x.flux, pole: x.pole, branch: x.branch, title: x.title, desc: x.desc, province: x.province, city: x.city, authorName: x.author_name, authorPhone: x.author_phone, phone: x.phone, anon: x.anon, media: x.media, mediaType: x.media_type, createdAt: Number(x.created_at), closed: x.closed, reports: x.reports || 0, likes: x.likes || 1, proposals: x.proposals || [] }));
        localStorage.setItem('lezanek_state_v1', JSON.stringify(state));
        renderFeed();
      }
    }
  } catch (e) {}
}

const _origSave = saveState;
saveState = function() {
  _origSave();
  const payload = state.posts.map(p => ({ id: p.id, flux: p.flux, pole: p.pole, branch: p.branch, title: p.title, desc: p.desc || "", province: p.province, city: p.city, author_name: p.authorName, author_phone: p.authorPhone || p.phone, phone: p.phone, anon: !!p.anon, media: p.media || null, media_type: p.mediaType || null, created_at: p.createdAt, closed: !!p.closed, reports: p.reports || 0, likes: p.likes || 1, proposals: p.proposals || [] }));
  fetch(SB_URL + "/rest/v1/posts", { method: "POST", headers: SB_H, body: JSON.stringify(payload) }).catch(() => {});
};

window.addEventListener("load", syncFromCloud);

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function submitPost() {
  const title = document.getElementById('pubTitle').value.trim();
  if (!title) { alert("Veuillez entrer un titre pour votre annonce."); return; }
  const flux = document.getElementById('pubFlux').value;
  const pole = document.getElementById('pubPole').value;
  const branch = document.getElementById('pubSubBranch').value;
  const desc = document.getElementById('pubDesc').value.trim();
  const anon = document.getElementById('pubAnon').checked;

  const newPost = {
    id: "p_" + Date.now(),
    flux, pole, branch, title, desc,
    province: state.user.province,
    city: state.user.city,
    authorName: (flux === 'demande' && anon) ? `Membre Vérifié #${Math.floor(100 + Math.random() * 899)}` : state.user.name,
    authorPhone: state.user.phone,
    phone: state.user.phone,
    anon: flux === 'demande' ? anon : false,
    media: compressedMediaData ? compressedMediaData.data : null,
    mediaType: compressedMediaData ? compressedMediaData.type : null,
    createdAt: Date.now(),
    closed: false, reports: 0, likes: 1, proposals: []
  };

  state.posts.unshift(newPost);
  saveState();
  document.getElementById('pubTitle').value = '';
  document.getElementById('pubDesc').value = '';
  compressedMediaData = null;
  closeModal('publishModal');
  switchPole(pole);
  switchFlux(flux);
}

function openProposeModal(postId) {
  document.getElementById('targetPostId').value = postId;
  document.getElementById('proposeModal').classList.remove('hidden');
}

function submitProposal() {
  const postId = document.getElementById('targetPostId').value;
  const price = document.getElementById('propPrice').value.trim();
  const msg = document.getElementById('propMsg').value.trim();
  if (!price) { alert("Indiquez votre tarif et la disponibilité."); return; }
  const post = state.posts.find(p => p.id === postId);
  if (post) {
    post.proposals = post.proposals || [];
    post.proposals.push({
      senderName: state.user.name,
      senderPhone: state.user.phone,
      senderLikes: 1,
      price,
      msg: msg || "Disponible immédiatement."
    });
    saveState();
    renderFeed();
  }
  document.getElementById('propPrice').value = '';
  document.getElementById('propMsg').value = '';
  closeModal('proposeModal');
}

function unlockWhatsApp(phone, title) {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const text = encodeURIComponent(`Bonjour, je vous contacte depuis LezaNek au sujet de : "${title}"`);
  window.open("https://wa.me" + cleanPhone + "?text=" + text, "_blank");
}

function toggleClosePost(id) {
  const p = state.posts.find(x => x.id === id);
  if (p) { p.closed = !p.closed; saveState(); renderFeed(); }
}

function reportPost(id) {
  if (confirm("Signaler cette annonce comme inappropriée ?")) {
    const p = state.posts.find(x => x.id === id);
    if (p) { p.reports = (p.reports || 0) + 1; saveState(); renderFeed(); }
  }
}

function shareWhatsApp(title, city) {
  const text = encodeURIComponent(`Découvrez cette annonce sur LezaNek (${city}) : ${title} — https://netlify.app`);
  window.open("https://wa.me" + text, "_blank");
}

function ratePro(postId) {
  const p = state.posts.find(x => x.id === postId);
  if (p) { p.likes = (p.likes || 1) + 1; saveState(); renderFeed(); }
  alert("Merci ! Votre vote de fiabilité a été enregistré.");
}

function openSubscriptionModal() {
  document.getElementById('subModal').classList.remove('hidden');
}

function simulateMobileMoney() {
  const op = document.getElementById('mmOperator').value;
  alert(`📲 Demande de paiement USSD envoyée sur votre numéro ${state.user.phone} via ${op}. Veuillez confirmer avec votre code PIN.`);
  closeModal('subModal');
}

function renderProfile() {
  const feed = document.getElementById('mainFeed');
  const myPosts = state.posts.filter(p => p.authorPhone === state.user.phone);
  feed.innerHTML = `<div class="card"><h3>👤 Mon Espace PRO</h3><p><strong>${state.user.name}</strong> • ${state.user.phone}</p><p>📍 ${state.user.city} (${state.user.province})</p><p>Annonces actives : <strong>${myPosts.length}</strong></p></div>` +
    myPosts.map(p => `<div class="card" style="display:flex;justify-content:space-between;align-items:center;"><div><strong>${p.title}</strong><div style="font-size:12px;color:#64748B;">${p.city} • ${p.flux === 'demande' ? 'Demande' : 'Offre PRO'}</div></div><button class="btn btn-light btn-sm" onclick="deletePost('${p.id}')">🗑️ Supprimer</button></div>`).join('');
}

function deletePost(id) {
  if (confirm("Supprimer définitivement cette annonce ?")) {
    state.posts = state.posts.filter(p => p.id !== id);
    saveState();
    fetch(SB_URL + "/rest/v1/posts?id=eq." + id, { method: "DELETE", headers: SB_H }).catch(() => {});
    renderProfile();
  }
}
