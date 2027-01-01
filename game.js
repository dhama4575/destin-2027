const CASES = [
 ['DJEY','💰','#ffd23f','Argent et richesse','En 2027, le pognon te cherche ! Même ton compte bancaire va commencer à sourire !'],
 ['NTOUMA','❤️','#ff2e88','Amour','Cette année, l’amour est dans ton programme. Prépare ton cœur, mon frère !'],
 ['LE DIWELA','💍','#29e7ff','Mariage','Attention ! Les cloches du mariage commencent déjà à sonner !'],
 ['NGUÈMBÈ','🕳️','#ff8a3d','Pauvreté','Mon frère, attache ta ceinture ! Même les factures vont commencer à t’appeler grand frère !'],
 ['LES NGAS','💃🏾','#c06bff','Les femmes','Cette année, les NGAS vont te fatiguer ! Garde ton énergie !'],
 ['DIE','💀','#9aa4c7','La mort','Eh mon frère ! Le jeu t’a envoyé une alerte noire ! Rassure-toi, c’est juste le hasard qui parle !'],
 ['NGORI','🎁','#45f08a','Tout gratuit','NGORI !!! Tout est gratuit pour toi ! Même quand tu demandes le prix, on te dit : prends seulement !']
];
const $ = id => document.getElementById(id);
const cv = $('plateau'), g = cv.getContext('2d'), TAU = Math.PI * 2;
const angle = i => -TAU / 4 + i * TAU / 7;
let audio, son = true, enCours = false, fichier;

function bip(freq, duree = .05, quand = 0) {
  if (!son || !audio) return;
  const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + quand;
  o.type = 'triangle'; o.frequency.value = freq;
  v.gain.setValueAtTime(.15, t); v.gain.exponentialRampToValueAtTime(.001, t + duree);
  o.connect(v).connect(audio.destination); o.start(t); o.stop(t + duree);
}
function rond(x, y, r, fond, bord, lueur = 0) {
  g.beginPath(); g.arc(x, y, r, 0, TAU);
  g.shadowColor = bord || fond; g.shadowBlur = lueur;
  g.fillStyle = fond; g.fill();
  if (bord) { g.lineWidth = 7; g.strokeStyle = bord; g.stroke(); }
  g.shadowBlur = 0;
}
function ecrire(c, t, x, y, taille, couleur = '#fff') {
  c.font = `${taille}px Bungee, Impact, sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = couleur; c.fillText(t, x, y);
}
function dessiner(bille, gagne = -1, temps = 0) {
  g.clearRect(0, 0, 800, 800);
  rond(400, 400, 385, '#170e3f', '#ffd23f', 30);
  for (let i = 0; i < 28; i++) {
    const a = i * TAU / 28, on = (i + Math.floor(temps / 180)) % 2;
    rond(400 + 368 * Math.cos(a), 400 + 368 * Math.sin(a), 6, on ? '#fff' : '#ff2e88', null, on ? 15 : 0);
  }
  CASES.forEach(([nom, icone, couleur], i) => {
    const x = 400 + 240 * Math.cos(angle(i)), y = 400 + 240 * Math.sin(angle(i));
    rond(x, y, 78, '#05020f', couleur, gagne === i ? 60 : 14);
    ecrire(g, icone, x, y - 12, 56);
    ecrire(g, nom, x, y + 44, nom.length > 7 ? 18 : 22, couleur);
  });
  for (let i = 0; i < 14; i++) {
    const a = i * TAU / 14;
    rond(400 + 338 * Math.cos(a), 400 + 338 * Math.sin(a), 7, '#29e7ff', null, 10);
  }
  rond(400, 400, 100, '#251852', '#29e7ff', 25);
  ecrire(g, '2027', 400, 400, 52, '#ffd23f');
  if (bille) rond(bille.x, bille.y, bille.t, '#fff', null, 25);
}
function hasard() {
  const n = new Uint32Array(1); crypto.getRandomValues(n); return n[0] % 7;
}
function lancer() {
  if (enCours) return;
  enCours = true; $('lancer').disabled = true;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const choix = hasard(), total = TAU * 6 + Math.random() * TAU, duree = 6500;
  let debut, dernier = -1;
  function image(t) {
    debut ??= t;
    const p = Math.min((t - debut) / duree, 1);
    const s = p * p * p * (p * (p * 6 - 15) + 10); // accélère puis ralentit
    const a = angle(choix) - total * (1 - s);
    const chute = Math.max(0, (p - .7) / .3);
    // bord -> trou, avec rebonds qui s'amortissent
    const rebond = Math.abs(Math.sin(chute * Math.PI * 4)) * 45 * (1 - chute);
    const choc = p < .7 ? Math.abs(Math.sin(a * 7)) * 14 * p : 0;
    const r = 325 - 85 * chute * chute - rebond - choc;
    const plot = Math.floor(a / (TAU / 14));
    if (plot !== dernier && p < .95) { bip(500 + Math.random() * 500); dernier = plot; }
    dessiner({x: 400 + r * Math.cos(a), y: 400 + r * Math.sin(a), t: 22 - 5 * chute}, p === 1 ? choix : -1, t);
    if (p < 1) requestAnimationFrame(image);
    else { [523, 659, 784, 1047].forEach((f, i) => bip(f, .25, i * .13)); setTimeout(() => montrer(choix), 900); }
  }
  requestAnimationFrame(image);
}
function lignes(c, texte, y) {
  let ligne = '';
  for (const mot of texte.split(' ')) {
    if (c.measureText(ligne + mot).width > 900) { c.fillText(ligne, 540, y); ligne = ''; y += 62; }
    ligne += mot + ' ';
  }
  c.fillText(ligne, 540, y);
}
function creerCarte([nom, icone, couleur, theme, message]) {
  const k = document.createElement('canvas'); k.width = 1080; k.height = 1350;
  const c = k.getContext('2d');
  c.fillStyle = '#150c38'; c.fillRect(0, 0, 1080, 1350);
  c.strokeStyle = couleur; c.lineWidth = 24; c.strokeRect(36, 36, 1008, 1278);
  ecrire(c, 'MON DESTIN 2027', 540, 160, 68, '#ffd23f');
  ecrire(c, icone, 540, 450, 300);
  ecrire(c, nom, 540, 730, 110, couleur);
  ecrire(c, theme, 540, 830, 40);
  c.font = '44px Outfit, sans-serif'; lignes(c, message, 940);
  ecrire(c, 'Et toi ? Lance ta destinée !', 540, 1190, 42, '#29e7ff');
  ecrire(c, 'Jeu 100 % humour', 540, 1260, 30, '#9aa4c7');
  return k;
}
function montrer(i) {
  const [nom, icone, , , message] = CASES[i], k = creerCarte(CASES[i]);
  const url = location.origin + location.pathname;
  const texte = `${icone} Mon destin 2027 : ${nom} ! ${message} Et toi ?`;
  $('carte').src = $('telecharger').href = k.toDataURL('image/png');
  $('texte').textContent = `${nom}. ${message}`;
  $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(texte + ' ' + url);
  $('fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  k.toBlob(b => fichier = new File([b], 'mon-destin-2027.png', {type: 'image/png'}));
  $('envoyer').onclick = async () => {
    if (navigator.canShare?.({files: [fichier]})) {
      try { await navigator.share({files: [fichier], text: texte + ' ' + url}); } catch {}
    } else $('info').textContent = 'Utilise « Télécharger la carte », puis ajoute-la à ton message.';
  };
  $('copier').onclick = async () => {
    try { await navigator.clipboard.writeText(url); $('info').textContent = 'Lien copié !'; }
    catch { $('info').textContent = url; }
  };
  $('options').hidden = true; $('info').textContent = '';
  $('resultat').showModal();
}
$('lancer').onclick = lancer;
$('partager').onclick = () => $('options').hidden = false;
$('rejouer').onclick = () => $('resultat').close();
$('resultat').onclose = () => { enCours = false; $('lancer').disabled = false; dessiner(); };
$('son').onclick = e => {
  son = !son; e.target.textContent = son ? '🔊 Son' : '🔇 Muet'; e.target.setAttribute('aria-pressed', son);
};
dessiner();
document.fonts?.ready.then(() => enCours || dessiner());
