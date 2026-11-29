// PowerPoint v4 – une idée par diapositive – charte Disway (bleu nuit, cyan, rouge) + structure inspirée du modèle « agence »
const fs = require('fs'); const path = require('path');
const NM = process.env.NODE_MODULES_DIR ? process.env.NODE_MODULES_DIR + '/' : '';
const pptxgen = require(NM + 'pptxgenjs');
const React = require(NM + 'react'); const RDS = require(NM + 'react-dom/server'); const sharp = require(NM + 'sharp');
const FA = require(NM + 'react-icons/fa6');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'results.json')));
const D = R.D, W = R.W, syn = R.synergies, prix = R.prix, par = R.parite, fin = R.financement, cr = R.creation, dcf = R.dcf;
const f = (x, d = 1) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const pc = (x, d = 1) => f(x * 100, d) + ' %';
const A = p => path.join(__dirname, 'assets', p);

// ---------- Charte Disway ----------
const NAVY = '051B42', NAVY2 = '0E2C63', BLUE = '1AA3D6', RED = 'E5383B', MID = '2B5DA8', SKY = 'E3F4FB', ROSE = 'FDE8E8', BG = 'F4F6FA', INK = '0F1B33', MUTED = '667085', LINE = 'D6DDE8', SOFT = 'A9BCD9', WHITE = 'FFFFFF', AMBER = 'F5A623';
const F = 'Calibri';
const pres = new pptxgen(); pres.layout = 'LAYOUT_WIDE';
pres.title = 'Disway × Disty Technologies – Étude de croissance';
pres.theme = { headFontFace: F, bodyFontFace: F };
const SH = () => ({ type: 'outer', color: '051B42', opacity: 0.13, blur: 9, offset: 2, angle: 90 });
const LOGO_W = { w: 875, h: 245 }; // ratio du logo recadré
async function icon(Comp, color = 'FFFFFF') {
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: 256 }));
  return 'image/png;base64,' + (await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer()).toString('base64');
}
const STEPS = ['Stratégie', 'Cibles', 'Évaluation', 'Structuration', 'Closing', 'Intégration'];
let N = 0;
let CUR = -1, OBJ = 0;
const A_ = k => { CUR = k; };
const SCRIPT = require('./script.js');
const dur = t => { const w = t.split(/\s+/).length; return Math.max(5, Math.round(w / 2.45 / 5) * 5); };
function wrap(s) { const on = s.addNotes.bind(s); s.addNotes = () => { const e = SCRIPT[N - 1]; if (!e) return on(''); const sec = dur(e.text); return on(`[${e.who === 'A' ? 'Personne A' : 'Personne B'} · ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}] ${e.text}` + (e.justif.length ? `\n\nSi on vous interroge :\n- ${e.justif.join('\n- ')}` : '')); }; for (const m of ['addShape', 'addText', 'addImage', 'addChart']) { const o = s[m].bind(s); s[m] = (a, b, c) => { const opt = m === 'addChart' ? c : (m === 'addImage' ? a : b); if (CUR >= 0 && opt) opt.objectName = `a${CUR}_${++OBJ}`; return o(a, b, c); }; } return s; }
const txt = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, fontFace: F, color: INK, valign: 'top', ...o });
function logo(s, dark, x, y, h) { s.addImage({ path: A(dark ? 'logo_white.png' : 'logo_dark.png'), x, y, w: h * LOGO_W.w / LOGO_W.h, h }); }
function tracker(s, idx) {
  const w = 1.0, g = 0.06, x0 = 13.333 - 0.55 - STEPS.length * (w + g) + g;
  STEPS.forEach((t, i) => { const on = i === idx;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x0 + i * (w + g), y: 0.36, w, h: 0.3, rectRadius: 0.15, fill: { color: on ? RED : '1A3566' }, line: { color: on ? RED : '1A3566' } });
    txt(s, t, { x: x0 + i * (w + g), y: 0.36, w, h: 0.3, fontSize: 9, bold: on, color: on ? WHITE : SOFT, align: 'center', valign: 'middle' }); });
}
function content({ kicker, title, step, src, bg }) {
  const s = (CUR = -1, wrap(pres.addSlide())); N++; s.background = { path: A((bg || 'circuit') + '.png') };
  if (step !== undefined) tracker(s, step);
  s.addShape(pres.shapes.OVAL, { x: 0.6, y: 0.43, w: 0.16, h: 0.16, fill: { color: BLUE }, line: { color: BLUE } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.84, y: 0.43, w: 0.16, h: 0.16, fill: { color: RED }, line: { color: RED } });
  s.addShape(pres.shapes.OVAL, { x: 1.08, y: 0.43, w: 0.16, h: 0.16, fill: { color: WHITE }, line: { color: WHITE } });
  txt(s, kicker.toUpperCase(), { x: 1.38, y: 0.34, w: 5.6, h: 0.34, fontSize: 11, bold: true, color: (bg || '').startsWith('bg_light') ? 'D6ECFF' : BLUE, charSpacing: 3, valign: 'middle' });
  txt(s, title, { x: 0.6, y: 0.76, w: 12.1, h: 0.85, fontSize: 29, bold: true, color: WHITE, valign: 'middle' });
  logo(s, true, 0.6, 6.98, 0.3);
  txt(s, String(N).padStart(2, '0'), { x: 12.25, y: 7.0, w: 0.55, h: 0.3, fontSize: 10, bold: true, color: SOFT, align: 'right', valign: 'middle' });
  return s;
}
function calc(s, text, tag = 'CALCUL') {
  const prev = CUR; CUR = 9;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 6.3, w: 12.13, h: 0.58, rectRadius: 0.1, fill: { color: NAVY }, line: { color: BLUE, width: 1.25 } });
  txt(s, [{ text: tag + '   ', options: { bold: true, color: BLUE, charSpacing: 2 } }, { text, options: { color: WHITE } }], { x: 0.8, y: 6.3, w: 11.8, h: 0.58, fontSize: 11.5, valign: 'middle' });
  CUR = prev;
}
function dark(bg) { const s = (CUR = -1, wrap(pres.addSlide())); N++; s.background = { path: A((bg || 'circuit') + '.png') }; return s; }
function card(s, x, y, w, h, fill = WHITE) { s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: fill }, line: { color: fill }, shadow: fill === WHITE ? SH() : undefined }); }
async function badge(s, Comp, x, y, d, bg) { s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg } }); s.addImage({ data: await icon(Comp), x: x + d * 0.25, y: y + d * 0.25, w: d * 0.5, h: d * 0.5 }); }
async function divider(num, title, sub, Comp, notes, bg, shapes) {
  const s = dark(bg);
  A_(0); txt(s, num, { x: 0.9, y: 1.55, w: 4, h: 1.0, fontSize: 54, bold: true, color: BLUE });
  A_(1); txt(s, title.toUpperCase(), { x: 0.9, y: 2.55, w: 11.6, h: 2.9, fontSize: 88, bold: true, color: WHITE, valign: 'middle' });
  CUR = -1; if (shapes) [[11.3, 2.3, 2.6, RED, 0], [12.6, 4.6, 2.0, BLUE, 1], [10.4, 5.4, 1.3, WHITE, 1]].forEach(([cx, cy, d, c, ol]) => s.addShape(pres.shapes.RECTANGLE, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, rotate: 45, fill: ol ? { color: NAVY, transparency: 100 } : { color: c }, line: { color: c, width: 2.5 } }));
  A_(2); [BLUE, RED, WHITE].forEach((c, i) => s.addShape(i === 1 ? pres.shapes.RECTANGLE : pres.shapes.OVAL, { x: 0.95 + i * 0.4, y: 5.75, w: 0.22, h: 0.22, fill: { color: c }, line: { color: c } }));
  CUR = -1; logo(s, true, 0.9, 6.75, 0.36);
  s.addNotes(notes);
}
const CH = { catAxisLabelColor: MUTED, valAxisLabelColor: MUTED, catAxisLabelFontFace: F, valAxisLabelFontFace: F, dataLabelFontFace: F, catAxisLabelFontSize: 11, dataLabelFontSize: 11, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, catAxisLineShow: false, valAxisHidden: true, dataLabelColor: INK };

(async () => {
// ===== 01 COUVERTURE (tout sombre, grands logos) =====
{ const s = dark();
  const dia = (cx, cy, d, color, ol) => s.addShape(pres.shapes.RECTANGLE, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, rotate: 45, fill: ol ? { color: NAVY, transparency: 100 } : { color }, line: { color, width: 2.5 } });
  A_(0); dia(11.4, 3.3, 2.6, RED, 0); dia(12.75, 5.65, 1.9, BLUE, 1); dia(10.2, 6.3, 1.2, WHITE, 1);
  A_(1);
  logo(s, true, 0.8, 0.75, 1.15);
  txt(s, '×', { x: 5.05, y: 0.62, w: 0.9, h: 1.4, fontSize: 48, color: SOFT, align: 'center', valign: 'middle' });
  s.addImage({ path: A('disty_white.png'), x: 6.15, y: 0.72, w: 3.6, h: 3.6 * 119 / 319 });
  A_(2);
  txt(s, [{ text: 'CROÎTRE SEUL,', options: { breakLine: true } }, { text: 'ACHETER OU', options: { breakLine: true } }, { text: 'FUSIONNER ?', options: { color: RED } }], { x: 0.8, y: 2.6, w: 8.6, h: 3.7, fontSize: 62, bold: true, color: WHITE, valign: 'middle', lineSpacingMultiple: 0.95 });
  [BLUE, RED, WHITE].forEach((c, i) => s.addShape(i === 1 ? pres.shapes.RECTANGLE : pres.shapes.OVAL, { x: 0.85 + i * 0.32, y: 6.6, w: 0.18, h: 0.18, fill: { color: c }, line: { color: c } }));
  s.addNotes(''); }

// ===== 02 SOMMAIRE (conforme aux trois parties) =====
{ const s = (CUR = -1, wrap(pres.addSlide())); N++; s.background = { path: A('bg_light2.png') };
  [BLUE, RED, WHITE].forEach((c, i) => s.addShape(i === 1 ? pres.shapes.RECTANGLE : pres.shapes.OVAL, { x: 0.6 + i * 0.24, y: 0.62, w: 0.16, h: 0.16, fill: { color: c }, line: { color: c } }));
  txt(s, 'Sommaire', { x: 0.6, y: 0.9, w: 12, h: 0.9, fontSize: 40, bold: true, color: WHITE, valign: 'middle' });
  const parts = [['01', 'Analyse stratégique', FA.FaChessKnight, BLUE, ['Diagnostic de Disway', 'Objectifs du client', 'Croissance interne : coût et délai', 'Choix de la cible : Disty', 'Synergies'], '05 – 10'],
    ['02', 'Évaluation de la cible', FA.FaCalculator, RED, ['Cinq méthodes de valorisation', 'Pourquoi le DCF', 'Valeur de Disty : 232 DH'], '12 – 14'],
    ['03', 'Opération & décision', FA.FaHandshake, MID, ['Cash ou actions', 'Parité 10 : 19 et équité', 'Calendrier et conditions', 'Intégration', 'Scénarios et recommandation'], '16 – 23']];
  for (let i = 0; i < 3; i++) { const x = 0.6 + i * 4.1, p = parts[i]; A_(i);
    card(s, x, 2.0, 3.9, 4.75);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.0, w: 3.9, h: 1.15, rectRadius: 0.1, fill: { color: p[3] }, line: { color: p[3] } });
    s.addShape(pres.shapes.RECTANGLE, { x, y: 2.75, w: 3.9, h: 0.4, fill: { color: p[3] }, line: { color: p[3] } });
    txt(s, p[0], { x: x + 0.3, y: 2.12, w: 1.0, h: 0.9, fontSize: 40, bold: true, color: WHITE, valign: 'middle' });
    s.addImage({ data: await icon(p[2]), x: x + 3.05, y: 2.3, w: 0.55, h: 0.55 });
    txt(s, p[1], { x: x + 0.3, y: 3.3, w: 3.4, h: 0.5, fontSize: 19, bold: true, color: NAVY });
    txt(s, p[4].map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < p[4].length - 1 } })), { x: x + 0.3, y: 3.85, w: 3.4, h: 2.3, fontSize: 14, color: INK, paraSpaceAfter: 4 });
    txt(s, 'Diapositives ' + p[5], { x: x + 0.3, y: 6.25, w: 3.4, h: 0.35, fontSize: 11, color: MUTED }); }
  CUR = -1; logo(s, true, 0.6, 6.98, 0.3); txt(s, '02', { x: 12.25, y: 7.0, w: 0.55, h: 0.3, fontSize: 10, bold: true, color: SOFT, align: 'right' });
  s.addNotes(''); }

// ===== 03 SYNTHÈSE =====
{ const s = content({ kicker: 'Synthèse', title: 'La réponse en 30 secondes', bg: 'bg_spot', src: 'Chiffres issus du rapport (parties 4 et 5).' });
  const k = [[FA.FaMagnifyingGlassDollar, f(dcf.par_action, 0) + ' DH', 'Valeur de Disty', 'cours : 350 DH', NAVY2], [FA.FaMoneyBillWave, f(cr['Numéraire 400 DH'].gain, 0) + ' MDH', 'Rachat en cash', 'détruit de la valeur', RED], [FA.FaArrowRightArrowLeft, '+' + f(cr['Échange (parité retenue)'].gain, 0) + ' MDH', 'Fusion en actions', 'crée de la valeur', BLUE], [FA.FaCodeMerge, '10 : 19', 'Parité d’échange', 'Disway : Disty', MID]];
  for (let i = 0; i < 4; i++) { const x = 0.6 + i * 3.08; A_(i);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.0, w: 2.9, h: 1.6, rectRadius: 0.1, fill: { color: k[i][4] }, line: { color: k[i][4] } });
    s.addImage({ data: await icon(k[i][0]), x: x + 1.07, y: 2.38, w: 0.75, h: 0.75 });
    card(s, x, 3.45, 2.9, 2.9);
    txt(s, k[i][1], { x: x + 0.15, y: 3.8, w: 2.6, h: 0.9, fontSize: 36, bold: true, color: k[i][4], align: 'center', valign: 'middle' });
    txt(s, k[i][2], { x: x + 0.15, y: 4.85, w: 2.6, h: 0.45, fontSize: 17, bold: true, align: 'center' });
    txt(s, k[i][3], { x: x + 0.15, y: 5.35, w: 2.6, h: 0.45, fontSize: 15, color: MUTED, align: 'center' }); }
  s.addNotes('[0:35] Voici la conclusion d’entrée, avant de la démontrer. Disty vaut 232 dirhams par action selon notre DCF, alors qu’elle cote 350. La racheter en cash détruirait 103 millions de valeur. La fusionner en actions en crée 50 millions, avec une parité de 10 actions Disway pour 19 actions Disty.'); }

await divider('01', 'Analyse\nstratégique', '', FA.FaChessKnight, '', 'bg_diag', false);

// ===== MAROC =====
{ const s = content({ kicker: 'Étape 1 · Planification stratégique', title: 'Disway grandit à l’international… mais recule au Maroc', step: 0, src: 'Sources : Disway, RFA 2025 ; Boursenews. International = CA consolidé − CA Disway Maroc (calcul du cabinet).' });
  A_(0); card(s, 0.6, 1.85, 7.4, 4.3);
  s.addChart(pres.charts.BAR, [{ name: 'Maroc', labels: ['2024', '2025'], values: [1601, 1579] }, { name: 'International', labels: ['2024', '2025'], values: [W.ca24 - 1601, W.ca25 - 1579] }],
    { x: 0.9, y: 1.95, w: 6.8, h: 4.15, barDir: 'col', barGrouping: 'stacked', chartColors: [NAVY, BLUE], showValue: true, dataLabelPosition: 'ctr', dataLabelFontSize: 16, dataLabelFontBold: true, showLegend: true, legendPos: 'b', legendFontSize: 14, legendFontFace: F, barGapWidthPct: 60, ...CH, catAxisLabelFontSize: 14, dataLabelColor: WHITE, dataLabelFormatCode: '0', showTitle: true, title: 'Chiffre d’affaires (MDH)', titleFontSize: 15, titleColor: NAVY, titleFontFace: F });
  A_(1); txt(s, '−1,4 %', { x: 8.5, y: 2.1, w: 4.2, h: 1.1, fontSize: 64, bold: true, color: RED });
  txt(s, 'CA au Maroc en 2025 (−7 % au S1 2026)', { x: 8.5, y: 3.2, w: 4.2, h: 0.5, fontSize: 16, color: WHITE });
  A_(2); txt(s, '+63 %', { x: 8.5, y: 4.25, w: 4.2, h: 1.1, fontSize: 64, bold: true, color: BLUE });
  txt(s, 'CA à l’international en 2025', { x: 8.5, y: 5.35, w: 4.2, h: 0.5, fontSize: 16, color: WHITE });
  calc(s, 'International = 2 076 − 1 579 = 497 MDH (304 en 2024 → +63 %)   ·   Maroc : 1 579 / 1 601 − 1 = −1,4 %');
  s.addNotes('[0:35] Premier temps du processus : la planification stratégique. Disway a dépassé 2 milliards de chiffre d’affaires, mais toute la croissance vient de l’international. Au Maroc, son marché historique, l’activité recule : −1,4 % en 2025, puis −7 % au premier semestre 2026. C’est le problème à résoudre.'); }

// ===== OBJECTIFS =====
{ const s = content({ kicker: 'Étape 1 · Planification stratégique', title: 'Cinq objectifs fixés avec le client', step: 0, src: 'Objectifs chiffrés : hypothèses de mission (H). La marge d’exploitation est passée de 6,7 % (2023) à 5,2 % (2025) ; 98 % du résultat est distribué.' });
  const o = [[FA.FaFlag, 'Relancer le Maroc', 'CA Maroc ≥ 2,2 Md DH en 2028', RED], [FA.FaTrophy, 'Consolider le leadership', '≈ 3 Md DH de CA groupe', NAVY2], [FA.FaTags, 'Enrichir les marques', 'gaming, IA, impression', BLUE], [FA.FaShieldHalved, 'Rester solide', 'dette nette / EBITDA < 2,5x', MID], [FA.FaChartLine, 'Créer de la valeur', 'pour chaque action', NAVY2]];
  for (let i = 0; i < 5; i++) { const x = 0.6 + i * 2.45; A_(i);
    card(s, x, 2.2, 2.3, 3.9);
    await badge(s, o[i][0], x + 0.7, 2.6, 0.9, o[i][3]);
    txt(s, 'O' + (i + 1), { x, y: 3.7, w: 2.3, h: 0.5, fontSize: 22, bold: true, color: o[i][3], align: 'center' });
    txt(s, o[i][1], { x: x + 0.15, y: 4.25, w: 2.0, h: 0.8, fontSize: 17, bold: true, align: 'center', valign: 'middle' });
    txt(s, o[i][2], { x: x + 0.15, y: 5.1, w: 2.0, h: 0.9, fontSize: 14, color: MUTED, align: 'center' }); }
  calc(s, 'Dividende 2025 = 44 DH × 1 885 762 actions = 83 MDH pour 85 MDH de résultat → 98 % distribué   ·   Marge = 108 / 2 076 = 5,2 %');
  s.addNotes('[0:30] Avec le client, nous avons fixé cinq objectifs. Le premier est de relancer le Maroc. Le quatrième est essentiel pour la suite : rester solide, avec une dette inférieure à 2,5 fois l’EBITDA. Disway distribue déjà 98 % de son résultat, elle a donc peu de cash pour acheter.'); }

// ===== CROISSANCE INTERNE =====
{ const s = content({ kicker: 'Étape 1 · Option de croissance interne', bg: 'bg_light', title: 'Grandir seul : beaucoup de capital et beaucoup de temps', step: 0, src: 'Calcul du cabinet : un distributeur immobilise ≈ 43 % de son CA en capitaux employés (Disway 2025). Objectif : +638 MDH de CA, soit la taille de Disty.' });
  A_(0); card(s, 0.6, 2.0, 5.9, 4.1);
  txt(s, f(R.interne.besoin, 0) + ' MDH', { x: 0.8, y: 2.85, w: 5.5, h: 1.3, fontSize: 66, bold: true, color: NAVY, align: 'center', valign: 'middle' });
  txt(s, 'de capitaux à mobiliser pour +638 MDH de CA', { x: 0.9, y: 4.35, w: 5.3, h: 0.9, fontSize: 18, align: 'center' });
  A_(1); card(s, 6.83, 2.0, 5.9, 4.1);
  txt(s, '3 à 5,5 ans', { x: 7.0, y: 2.85, w: 5.5, h: 1.3, fontSize: 66, bold: true, color: RED, align: 'center', valign: 'middle' });
  txt(s, 'à 9 % ou 5 % de croissance par an, pendant que Disty continue de grandir', { x: 7.1, y: 4.35, w: 5.3, h: 0.9, fontSize: 18, align: 'center' });
  calc(s, 'Capitaux employés = (685,9 + 208,6) / 2 076 = 43 % du CA → 43 % × 638 = 275 MDH   ·   Durée = ln(2 714 / 2 076) / ln(1,09) = 3,1 ans');
  s.addNotes('[0:30] Avant d’acheter, nous avons chiffré l’alternative. Pour ajouter seul l’équivalent de Disty, Disway devrait mobiliser environ 275 millions de capitaux et attendre trois à cinq ans et demi. La croissance interne reste utile, mais elle ne relance pas le Maroc assez vite.'); }

// ===== FILTRE =====
{ const s = content({ kicker: 'Étape 2 · Recherche de cibles', title: 'Quatre cibles étudiées, une seule passe le filtre', step: 1, src: 'Cibles : communiqués 2025 (Boursenews, Medias24) ; analyse du cabinet.' });
  const fun = [['Même métier ?', 'Les éditeurs (S2M, M2M, Involys) sont écartés', 10.2, MID], ['Pas de conflit de canal ?', 'Microdata, client des distributeurs, est écarté', 9.0, '3C86C9'], ['Données vérifiables ?', 'La cible ouest-africaine (non cotée) est écartée', 7.8, BLUE]];
  fun.forEach(([t, d, w, c], i) => { const x = (13.333 - w) / 2, y = 1.85 + i * 1.08; A_(i);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.95, rectRadius: 0.1, fill: { color: c }, line: { color: c } });
    txt(s, t, { x, y: y + 0.1, w, h: 0.45, fontSize: 20, bold: true, color: WHITE, align: 'center' });
    txt(s, d, { x, y: y + 0.55, w, h: 0.4, fontSize: 15, color: 'EAF2FB', align: 'center' }); });
  A_(3); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 3.9, y: 5.15, w: 5.53, h: 0.85, rectRadius: 0.47, fill: { color: RED }, line: { color: RED }, shadow: SH() });
  txt(s, 'Cible retenue : DISTY TECHNOLOGIES', { x: 3.9, y: 5.15, w: 5.53, h: 0.85, fontSize: 20, bold: true, color: WHITE, align: 'center', valign: 'middle' });
  calc(s, 'Critères : même métier · pas de conflit avec les revendeurs de Disway · données publiques vérifiables · taille compatible', 'JUSTIFICATION');
  s.addNotes('[0:30] Deuxième étape : la recherche de cibles. Nous avons étudié quatre candidats et appliqué trois filtres. Les éditeurs de logiciels font un autre métier. Microdata est un client des distributeurs : l’acheter créerait un conflit avec le réseau de Disway. La cible africaine ne publie aucune donnée. Il reste Disty Technologies, le numéro deux du secteur.'); }

// ===== DISTY =====
{ const s = content({ kicker: 'Étape 2 · Analyse de la cible', bg: 'bg_light2', title: 'Disty grandit presque deux fois plus vite que Disway', step: 1, src: 'Sources : Disty et Disway, communiqués annuels 2025. Rentabilité des capitaux propres = résultat net / capitaux propres 2025.' });
  const cmp = [['Croissance du CA 2025', '+9,0 %', '+16,5 %'], ['Rentabilité des capitaux propres', pc(W.rn25 / W.cp25), pc(D.rn25 / D.cp25)], ['Marge d’EBITDA', '≈5,8 %', pc(D.ebitda25 / D.ca25)]];
  for (let i = 0; i < 3; i++) { const x = 0.6 + i * 4.1; A_(i);
    card(s, x, 2.0, 3.9, 4.1);
    txt(s, cmp[i][0], { x: x + 0.2, y: 2.25, w: 3.5, h: 0.5, fontSize: 17, bold: true, color: NAVY, align: 'center' });
    txt(s, cmp[i][2], { x: x + 0.2, y: 2.95, w: 3.5, h: 1.1, fontSize: 54, bold: true, color: RED, align: 'center', valign: 'middle' });
    txt(s, 'Disty', { x: x + 0.2, y: 4.05, w: 3.5, h: 0.4, fontSize: 15, color: RED, align: 'center' });
    s.addShape(pres.shapes.LINE, { x: x + 0.8, y: 4.65, w: 2.3, h: 0, line: { color: LINE, width: 1 } });
    txt(s, cmp[i][1], { x: x + 0.2, y: 4.85, w: 3.5, h: 0.7, fontSize: 30, bold: true, color: NAVY, align: 'center', valign: 'middle' });
    txt(s, 'Disway', { x: x + 0.2, y: 5.55, w: 3.5, h: 0.4, fontSize: 15, color: MUTED, align: 'center' }); }
  calc(s, 'Rentabilité des capitaux propres = résultat / capitaux propres : Disty 25,9 / 185 = 14,0 %, Disway 85 / 685,9 = 12,4 %   ·   EBITDA Disty = 38,1 / 638,3 = 6,0 %');
  s.addNotes('[0:30] Disty, c’est 638 millions de chiffre d’affaires et environ 70 salariés. Elle croît presque deux fois plus vite que Disway, et elle rentabilise mieux ses capitaux propres. Ses marques, Asus, Acer, Canon ou NVIDIA, complètent celles de Disway.'); }

// ===== SYNERGIES =====
{ const s = content({ kicker: 'Étape 2 · Synergies', bg: 'bg_halo', title: 'Ensemble : ≈ 6,5 MDH de gains par an, soit 64 MDH de valeur', step: 1, src: 'Synergies : hypothèses prudentes (H), régime de croisière, avant impôt. Valeur actualisée au CMPC de 9,50 %, coûts d’intégration et libération de BFR compris.' });
  const r4 = syn.rows[4];
  const fam = [['Opérationnelles', 'achats + logistique', r4.achats + r4.logistique, '5B8DEF', FA.FaTruckFast], ['Organisationnelles', 'fonctions support', r4.structure, BLUE, FA.FaSitemap], ['Financières', 'coût du BFR', r4.financieres, MID, FA.FaPiggyBank], ['Commerciales', 'ventes Afrique − dyssynergies', r4.revenus + r4.dyssyn, RED, FA.FaStore]];
  const cx = 6.67, cy = 4.05, Rr = 1.9;
  A_(0);
  for (let i = 0; i < 4; i++) {
    s.addShape(pres.shapes.BLOCK_ARC, { x: cx - Rr, y: cy - Rr, w: 2 * Rr, h: 2 * Rr, angleRange: [(i * 90 + 272) % 360, (i * 90 + 358) % 360], arcThicknessRatio: 0.4, fill: { color: fam[i][3] }, line: { color: fam[i][3] } });
    const ang = (i * 90 - 45) * Math.PI / 180, rr = Rr * 0.8;
    s.addImage({ data: await icon(fam[i][4]), x: cx + rr * Math.cos(ang) - 0.26, y: cy + rr * Math.sin(ang) - 0.26, w: 0.52, h: 0.52 });
  }
  s.addShape(pres.shapes.OVAL, { x: cx - 1.15, y: cy - 1.15, w: 2.3, h: 2.3, fill: { color: WHITE }, line: { color: WHITE } });
  txt(s, f(syn.total, 0) + ' MDH', { x: cx - 1.1, y: cy - 0.55, w: 2.2, h: 0.7, fontSize: 30, bold: true, color: NAVY, align: 'center', valign: 'middle' });
  txt(s, 'de valeur', { x: cx - 1.0, y: cy + 0.15, w: 2.0, h: 0.4, fontSize: 14, color: MUTED, align: 'center' });
  const pos = [[9.0, 2.1, 'left'], [9.0, 4.55, 'left'], [0.6, 4.55, 'right'], [0.6, 2.1, 'right']];
  fam.forEach(([t, d, v, c], i) => { const [x, y, al] = pos[i]; A_(1 + i);
    txt(s, (v >= 0 ? '+' : '') + f(v, 1) + ' MDH', { x, y, w: 3.7, h: 0.6, fontSize: 28, bold: true, color: c, align: al });
    txt(s, t, { x, y: y + 0.6, w: 3.7, h: 0.4, fontSize: 17, bold: true, align: al, color: WHITE });
    txt(s, d, { x, y: y + 0.98, w: 3.7, h: 0.4, fontSize: 14, color: SOFT, align: al }); });
  calc(s, 'Achats 2,8 + logistique 1,5 + support 2,0 + financement 0,95 + Afrique 0,9 − dyssynergies 1,7 = 6,4 MDH/an → actualisés à 9,5 % = 64 MDH');
  s.addNotes('[0:40] La roue présente les quatre familles de synergies. Les plus importantes sont opérationnelles : de meilleures conditions d’achat et une logistique commune. Les synergies commerciales sont presque nulles, car nous avons intégré le risque que des constructeurs refusent de dépendre d’un seul distributeur. Au total, environ 6,5 millions par an, soit 64 millions de valeur actualisée. C’est volontairement prudent.'); }

await divider('02', 'Évaluation\nde la cible', '', FA.FaCalculator, '', 'bg_mosaic', false);

// ===== FOOTBALL FIELD =====
{ const s = content({ kicker: 'Étape 3 · Évaluation', title: 'Toutes les méthodes placent Disty sous son cours de bourse', step: 2, src: 'Ke 10,85 % (BDT 3,71 % + β 0,77 × prime 6,7 % + 2 % taille) ; CMPC 9,50 % ; g = 2 %. Multiples : panel de 6 distributeurs IT (médiane 9,4x).' });
  A_(0); card(s, 0.6, 1.85, 12.13, 4.3);
  const X0 = 3.6, X1 = 12.2, V0 = 100, V1 = 420, sx = v => X0 + (v - V0) / (V1 - V0) * (X1 - X0);
  const rows = [['ANCC', R.ancc.vmi, R.ancc.vmi, NAVY2], ['Valeur de rendement', R.vr.sens['14%'] / D.shares * 1e6, R.vr.sens['10%'] / D.shares * 1e6, NAVY2], ['DCF (retenu)', R.dcf_scen.prudent, R.dcf_scen.optimiste, BLUE], ['Goodwill', R.goodwill.pa_5, R.goodwill.pa_perp, NAVY2], ['Multiples', R.multiples.res['prudent (Q1)'].pa, R.multiples.res['optimiste (Q3)'].pa, NAVY2]];
  const yTop = 2.45, rh = 0.66;
  [100, 200, 300, 400].forEach(v => txt(s, String(v), { x: sx(v) - 0.3, y: yTop + rows.length * rh, w: 0.6, h: 0.3, fontSize: 12, color: MUTED, align: 'center' }));
  rows.forEach(([n, lo, hi, c], i) => { const y = yTop + i * rh, w = Math.max(sx(hi) - sx(lo), 0.12); A_(1 + i);
    txt(s, n, { x: 0.85, y: y + 0.12, w: 2.7, h: 0.5, fontSize: 17, bold: true, color: c === BLUE ? BLUE : INK, valign: 'middle' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: sx(lo), y: y + 0.14, w, h: 0.48, rectRadius: 0.08, fill: { color: c }, line: { color: c } });
    const lab = lo === hi ? f(lo, 0) : f(lo, 0) + ' – ' + f(hi, 0);
    if (w < 1.5) txt(s, lab, { x: sx(hi) + 0.15, y: y + 0.14, w: 1.6, h: 0.48, fontSize: 15, bold: true, valign: 'middle', color: c === BLUE ? BLUE : INK });
    else txt(s, lab, { x: sx(lo), y: y + 0.14, w: w - 0.12, h: 0.48, fontSize: 15, bold: true, color: WHITE, align: 'right', valign: 'middle' }); });
  const vline = (v, c, lab, dash) => { s.addShape(pres.shapes.LINE, { x: sx(v), y: yTop - 0.12, w: 0, h: rows.length * rh + 0.12, line: { color: c, width: 2.5, dashType: dash } }); txt(s, lab, { x: sx(v) - 0.75, y: 1.95, w: 1.5, h: 0.5, fontSize: 13, bold: true, color: c, align: 'center', valign: 'bottom' }); };
  A_(6); vline(350, AMBER, 'Cours\n350 DH', 'solid');
  calc(s, 'Ke = 3,71 % + 0,77 × 6,7 % + 2 % = 10,85 %   ·   CMPC = 80 % × 10,85 % + 20 % × 4,08 % = 9,50 %   ·   Multiples : 9,4 × 38,1 − 86,4 − 19,5 = 252 MDH');
  s.addNotes('[0:45] Troisième étape : l’évaluation, avec cinq méthodes. L’ANCC donne 162 dirhams : c’est un plancher, car un distributeur n’a presque pas d’actifs. Les quatre autres méthodes donnent entre 185 et 295 dirhams. La ligne orange est le cours : 350 dirhams. Aucune méthode n’y arrive : le marché paie déjà Disty plus cher que sa valeur intrinsèque.'); }

// ===== POURQUOI DCF =====
{ const s = content({ kicker: 'Étape 3 · Choix de la méthode', title: 'Pourquoi nous retenons le DCF', step: 2, src: 'Les autres méthodes servent de contrôle : l’ANCC ignore les incorporels, la valeur de rendement suppose un bénéfice constant, le goodwill dépend de paramètres arbitraires.' });
  const why = [[FA.FaChessKnight, 'Logique de contrôle', 'Un acquéreur majoritaire achète des flux futurs', NAVY2], [FA.FaArrowsRotate, 'Croissance et BFR', 'Seule méthode qui les modélise', BLUE], [FA.FaPuzzlePiece, 'Synergies', 'On peut les ajouter de façon cohérente', MID], [FA.FaScaleBalanced, 'Pas la plus flatteuse', 'Elle donne moins que les multiples', RED]];
  for (let i = 0; i < 4; i++) { const x = 0.6 + i * 3.08; A_(i);
    card(s, x, 2.2, 2.9, 3.9);
    await badge(s, why[i][0], x + 0.9, 2.65, 1.1, why[i][3]);
    txt(s, why[i][1], { x: x + 0.15, y: 4.05, w: 2.6, h: 0.8, fontSize: 19, bold: true, align: 'center', valign: 'middle' });
    txt(s, why[i][2], { x: x + 0.2, y: 4.9, w: 2.5, h: 1.2, fontSize: 15, color: MUTED, align: 'center' }); }
  calc(s, 'ANCC : sans incorporels · rendement : bénéfice constant · goodwill : paramètres arbitraires · multiples : un seul comparable marocain', 'AUTRES MÉTHODES');
  s.addNotes('[0:35] Nous retenons le DCF pour quatre raisons. Disway veut prendre le contrôle : elle achète des flux futurs, pas un bilan. Le DCF est la seule méthode qui modélise la croissance et le BFR qu’elle consomme. Il permet d’ajouter les synergies. Enfin, nous ne l’avons pas choisi pour son résultat : il donne moins que les multiples.'); }

// ===== DCF RÉSULTAT =====
{ const s = content({ kicker: 'Étape 3 · DCF', title: 'La croissance de Disty absorbe presque tout son cash', step: 2, src: 'BP 2026-2030 (H) : croissance 12 % → 5 %, marge EBITDA 6 %, BFR 41,8 % du CA. FCF = EBIT(1−t) + DAP − CapEx − ΔBFR. VE 338 MDH − dette nette et dividende 106 MDH = 232 MDH.' });
  A_(0); card(s, 0.6, 1.85, 7.9, 4.3);
  const rows = dcf.rows;
  s.addChart(pres.charts.BAR, [{ name: 'Résultat d’exploitation après IS', labels: rows.map(r => String(r.annee)), values: rows.map(r => +r.nopat.toFixed(0)) }, { name: 'Free cash-flow', labels: rows.map(r => String(r.annee)), values: rows.map(r => +r.fcf.toFixed(0)) }],
    { x: 0.8, y: 1.95, w: 7.5, h: 4.1, barDir: 'col', barGrouping: 'clustered', chartColors: [SOFT, BLUE], showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0', dataLabelFontSize: 14, showLegend: true, legendPos: 'b', legendFontSize: 14, legendFontFace: F, barGapWidthPct: 45, ...CH, catAxisLabelFontSize: 14 });
  A_(1); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.8, y: 1.85, w: 3.93, h: 4.3, rectRadius: 0.1, fill: { color: NAVY2 }, line: { color: BLUE, width: 2 } });
  txt(s, 'Valeur de Disty', { x: 8.9, y: 2.2, w: 3.73, h: 0.5, fontSize: 18, color: SOFT, align: 'center' });
  txt(s, f(dcf.par_action, 0) + ' DH', { x: 8.9, y: 2.75, w: 3.73, h: 1.2, fontSize: 60, bold: true, color: WHITE, align: 'center', valign: 'middle' });
  txt(s, 'par action', { x: 8.9, y: 3.95, w: 3.73, h: 0.45, fontSize: 18, color: SOFT, align: 'center' });
  txt(s, 'fourchette 183 – 286 DH', { x: 8.9, y: 4.9, w: 3.73, h: 0.45, fontSize: 16, bold: true, color: BLUE, align: 'center' });
  calc(s, 'VE = 45 (flux 2026-30) + 292 (VT = 33,9 × 1,02 / (9,5 % − 2 %), actualisée) = 338 MDH   ·   338 − 86 − 19 = 232 MDH / 998 110 actions = 232 DH');
  s.addNotes('[0:40] Voici pourquoi le DCF est indispensable ici. En 2026, Disty dégage 32 millions de résultat, mais un free cash-flow quasi nul, car chaque dirham de croissance immobilise 42 centimes de BFR. En actualisant ces flux et la valeur terminale, on obtient 232 dirhams par action, dans une fourchette de 183 à 286 selon les scénarios.'); }

await divider('03', 'Opération\n& décision', '', FA.FaHandshake, '', 'bg_waves', true);

// ===== CASH VS ACTIONS =====
{ const s = dark('bg_spot'); tracker(s, 3);
  [BLUE, RED, WHITE].forEach((c, i) => s.addShape(i === 1 ? pres.shapes.RECTANGLE : pres.shapes.OVAL, { x: 0.6 + i * 0.24, y: 0.43, w: 0.16, h: 0.16, fill: { color: c }, line: { color: c } }));
  txt(s, 'ÉTAPE 4 · MODE DE PAIEMENT', { x: 1.38, y: 0.34, w: 5.6, h: 0.34, fontSize: 11, bold: true, color: BLUE, charSpacing: 3, valign: 'middle' });
  txt(s, 'Payer en cash détruit de la valeur. Payer en actions en crée.', { x: 0.6, y: 0.76, w: 12.1, h: 0.85, fontSize: 29, bold: true, color: WHITE, valign: 'middle' });
  const cols = [['RACHAT EN CASH À 400 DH', cr['Numéraire 400 DH'].gain, fin['Numéraire (bloc + OPA)'].levier, RED, FA.FaMoneyBillWave], ['FUSION EN ACTIONS · 10 : 19', cr['Échange (parité retenue)'].gain, fin["Échange d'actions (fusion)"].levier, BLUE, FA.FaArrowRightArrowLeft]];
  for (let i = 0; i < 2; i++) { const x = 0.7 + i * 6.15, c = cols[i][3]; A_(i);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.85, w: 5.85, h: 3.75, rectRadius: 0.12, fill: { color: NAVY2 }, line: { color: c, width: 2 } });
    await badge(s, cols[i][4], x + 0.35, 2.05, 0.7, c);
    txt(s, cols[i][0], { x: x + 1.25, y: 2.15, w: 4.4, h: 0.5, fontSize: 16, bold: true, color: WHITE, charSpacing: 1, valign: 'middle' });
    txt(s, (cols[i][1] > 0 ? '+' : '') + f(cols[i][1], 0) + ' MDH', { x: x + 0.3, y: 2.85, w: 5.25, h: 1.05, fontSize: 54, bold: true, color: c, align: 'center', valign: 'middle' });
    txt(s, 'de valeur pour les actionnaires de Disway', { x: x + 0.3, y: 3.85, w: 5.25, h: 0.4, fontSize: 15, color: SOFT, align: 'center' });
    txt(s, f(cols[i][2], 1) + 'x', { x: x + 0.3, y: 4.35, w: 5.25, h: 0.6, fontSize: 30, bold: true, color: WHITE, align: 'center' });
    txt(s, 'dette nette / EBITDA (plafond : 2,5x)', { x: x + 0.3, y: 4.93, w: 5.25, h: 0.4, fontSize: 14, color: SOFT, align: 'center' }); }
  A_(2); txt(s, [{ text: 'Le piège : ', options: { bold: true, color: AMBER } }, { text: 'le cash fait monter le BPA de 20 %, mais il fait payer 103 MDH de trop.', options: { color: WHITE } }], { x: 0.7, y: 5.7, w: 12, h: 0.5, fontSize: 17, align: 'center', valign: 'middle' });
  calc(s, 'Valeur pour Disway = 232 + 64 = 296 MDH ; prix cash = 400 DH × 998 110 = 399 MDH → −103 MDH   ·   En actions : 78,2 % × (832 + 232 + 64) − 832 = +50 MDH');
  CUR = -1; txt(s, String(N).padStart(2, '0'), { x: 12.25, y: 7.0, w: 0.55, h: 0.3, fontSize: 10, bold: true, color: SOFT, align: 'right' });
  s.addNotes('[0:50] C’est le cœur de l’étude. Une offre en cash devrait monter à 400 dirhams pour convaincre, alors que Disty ne vaut que 296 dirhams pour Disway, synergies comprises. Résultat : 103 millions de valeur détruits, et une dette à 4,2 fois l’EBITDA, au-delà du plafond. Le piège, c’est que le bénéfice par action augmente quand même de 20 %. En actions, la prime de Disty est payée avec des actions Disway, elles aussi valorisées avec une prime. On crée 50 millions de valeur et la dette reste à 1,8 fois l’EBITDA. La formule mixte, moitié cash moitié actions, détruit encore 17 millions.'); }

// ===== PARITÉ =====
{ const s = content({ kicker: 'Étape 4 · Parité d’échange', bg: 'bg_light', title: '10 actions Disway pour 19 actions Disty', step: 3, src: 'Cours « parité d’échange » : mêmes méthodes, même date. DCF : Disty 232,23 DH, Disway 441,37 DH → 0,5262 ≈ 10/19. Prime de fusion : 179,3 MDH. Rompus vendus sur le marché.' });
  const sq = 0.55, g = 0.12;
  A_(0); for (let i = 0; i < 19; i++) s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.9 + (i % 5) * (sq + g), y: 2.1 + Math.floor(i / 5) * (sq + g), w: sq, h: sq, rectRadius: 0.06, fill: { color: RED }, line: { color: RED } });
  txt(s, '19 actions Disty', { x: 0.9, y: 4.85, w: 3.4, h: 0.5, fontSize: 20, bold: true, color: WHITE });
  txt(s, '× 232 DH', { x: 0.9, y: 5.35, w: 3.4, h: 0.4, fontSize: 16, color: 'EAF2FB' });
  A_(1); s.addShape(pres.shapes.RIGHT_ARROW, { x: 4.65, y: 2.95, w: 1.4, h: 0.85, fill: { color: BLUE }, line: { color: BLUE } });
  A_(2); for (let i = 0; i < 10; i++) s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.45 + (i % 5) * (sq + g), y: 2.75 + Math.floor(i / 5) * (sq + g), w: sq, h: sq, rectRadius: 0.06, fill: { color: WHITE }, line: { color: WHITE } });
  txt(s, '10 actions Disway', { x: 6.45, y: 4.85, w: 3.4, h: 0.5, fontSize: 20, bold: true, color: WHITE });
  txt(s, '× 441 DH', { x: 6.45, y: 5.35, w: 3.4, h: 0.4, fontSize: 16, color: 'EAF2FB' });
  A_(3); card(s, 10.15, 2.1, 2.58, 3.7);
  txt(s, f(par.n_new, 0), { x: 10.2, y: 2.55, w: 2.48, h: 0.7, fontSize: 28, bold: true, color: NAVY, align: 'center' });
  txt(s, 'actions nouvelles', { x: 10.2, y: 3.2, w: 2.48, h: 0.4, fontSize: 14, color: MUTED, align: 'center' });
  txt(s, '+' + pc(par.prime_marche, 1), { x: 10.2, y: 4.1, w: 2.48, h: 0.7, fontSize: 28, bold: true, color: BLUE, align: 'center' });
  txt(s, 'prime sur le cours de Disty', { x: 10.25, y: 4.75, w: 2.38, h: 0.6, fontSize: 14, color: MUTED, align: 'center' });
  calc(s, 'Rapport = 232,23 / 441,37 = 0,526 ≈ 10/19   ·   998 110 × 10/19 = 525 321 actions   ·   prime de fusion = 231,8 − 52,5 = 179,3 MDH');
  s.addNotes('[0:40] Pour une parité équitable, les deux sociétés doivent être évaluées à la même date et avec la même méthode. Nous avons donc aussi valorisé Disway par DCF : 441 dirhams par action. Dix-neuf actions Disty valent autant que dix actions Disway : la parité est de 10 pour 19. Disway émet 525 321 actions nouvelles, et les actionnaires de Disty gagnent 12,8 % par rapport au cours.'); }

// ===== ÉQUITÉ =====
{ const s = content({ kicker: 'Étape 4 · Contrôle d’équité', bg: 'bg_light2', title: 'Une parité juste : Disty reçoit ce qu’elle apporte', step: 3, src: 'Poids de Disty dans l’ensemble combiné, selon chaque critère (comptes 2025, cours de novembre 2026, DCF du cabinet).' });
  A_(0); card(s, 0.6, 1.85, 12.13, 4.3);
  const c = R.contrib; Object.keys(c).forEach((k, i) => { const y = 2.0 + i * 0.57, v = c[k], w = v / 0.25 * 7.4, last = k.startsWith('Part'); if (last) A_(1);
    txt(s, last ? 'Part reçue avec la parité 10/19' : k.replace(' 2025', ''), { x: 0.9, y, w: 3.4, h: 0.5, fontSize: last ? 17 : 16, bold: last, valign: 'middle', color: last ? RED : INK });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.4, y: y + 0.08, w, h: 0.36, rectRadius: 0.06, fill: { color: last ? RED : SOFT }, line: { color: last ? RED : SOFT } });
    txt(s, pc(v), { x: 4.5 + w, y, w: 1.2, h: 0.5, fontSize: 17, bold: true, valign: 'middle', color: last ? RED : INK }); });
  calc(s, 'Part reçue = 525 321 / (1 885 762 + 525 321) = 21,8 %   ·   contribution de Disty selon les critères : de 19,8 % à 23,9 %');
  s.addNotes('[0:30] Contrôle d’équité : selon le critère, Disty pèse entre 19,8 % et 23,9 % de l’ensemble. Avec la parité 10 pour 19, ses actionnaires reçoivent 21,8 % du nouveau groupe, en plein dans cette fourchette. Personne n’est lésé.'); }

// ===== CALENDRIER =====
{ const s = content({ kicker: 'Étapes 5-6 · Approche, DD, closing', bg: 'bg_light', title: 'Une opération amicale, bouclée en neuf mois', step: 4, src: 'Calendrier indicatif (H). Conseil de la Concurrence : 60 jours (phase I) + 90 jours (phase II). Loi 104-12 modifiée par la loi 40-21 ; décret 2-23-273.' });
  const tl = [[FA.FaHandshake, 'Déc. – janv.', 'Approche, NDA, lettre d’intention'], [FA.FaMagnifyingGlass, 'Févr. – mars', 'Due diligence'], [FA.FaGavel, 'Mars – juil.', 'Conseil de la Concurrence et AMMC'], [FA.FaFileSignature, 'Juil. – août', 'AGE et closing'], [FA.FaRocket, 'Sept. – déc.', 'Intégration (100 jours)']];
  A_(0); s.addShape(pres.shapes.LINE, { x: 1.4, y: 3.25, w: 10.6, h: 0, line: { color: SOFT, width: 3 } });
  for (let i = 0; i < 5; i++) { const x = 0.6 + i * 2.45; A_(1 + i);
    await badge(s, tl[i][0], x + 0.55, 2.7, 1.1, i === 2 ? RED : (i === 4 ? BLUE : MID));
    txt(s, tl[i][1], { x, y: 4.0, w: 2.2, h: 0.45, fontSize: 18, bold: true, color: WHITE, align: 'center' });
    txt(s, tl[i][2], { x, y: 4.5, w: 2.2, h: 0.9, fontSize: 15, color: 'EAF2FB', align: 'center' }); }
  calc(s, 'Conseil de la Concurrence : 60 jours (phase I) + 90 jours (phase II)   ·   clean team : prix et marges vus seulement par des conseils externes', 'JUSTIFICATION');
  s.addNotes('[0:35] Nous recommandons une approche amicale, car la valeur de Disty repose sur son fondateur et ses équipes. On signe d’abord un accord de confidentialité et une lettre d’intention, puis on mène la due diligence. L’étape critique, en rouge, est le Conseil de la Concurrence : jusqu’à cinq mois. Closing visé à l’été 2027.'); }

// ===== CONDITIONS =====
{ const s = content({ kicker: 'Étape 5 · Conditions suspensives', title: 'Quatre conditions avant de signer', step: 4, src: 'Seuils de notification : CA mondial cumulé > 1,2 Md DH ou CA Maroc cumulé > 400 MDH (deux parties > 50 MDH). Parts de marché non publiées : à confirmer avec un avocat en concurrence.' });
  const cs = [[FA.FaGavel, 'Conseil de la Concurrence', 'Part de marché cumulée possiblement > 40 %', RED], [FA.FaIndustry, 'Accord des constructeurs', 'HP, Lenovo, Microsoft : clauses de changement de contrôle', NAVY2], [FA.FaUserTie, 'Engagement du fondateur', 'Vote en AGE, conservation des titres, non-concurrence', BLUE], [FA.FaFileContract, 'Commissaire à la fusion', 'Valide la parité 10/19 avant les AGE', MID]];
  for (let i = 0; i < 4; i++) { const x = 0.6 + (i % 2) * 6.15, y = 1.95 + Math.floor(i / 2) * 2.15; A_(i);
    card(s, x, y, 5.95, 1.95);
    await badge(s, cs[i][0], x + 0.35, y + 0.55, 1.0, cs[i][3]);
    txt(s, cs[i][1], { x: x + 1.6, y: y + 0.45, w: 4.1, h: 0.55, fontSize: 20, bold: true, color: cs[i][3] === RED ? RED : NAVY });
    txt(s, cs[i][2], { x: x + 1.6, y: y + 1.0, w: 4.1, h: 0.8, fontSize: 15, color: MUTED }); }
  calc(s, 'CA mondial cumulé 2 714 MDH > 1 200 MDH ; CA Maroc ≈ 2 217 MDH > 400 MDH, chaque partie > 50 MDH → notification obligatoire (décret 2-23-273)');
  s.addNotes('[0:35] Quatre conditions doivent être levées. La plus risquée, en rouge : le Conseil de la Concurrence. La notification est obligatoire et la part de marché cumulée pourrait dépasser 40 %. Il faut aussi l’accord des constructeurs, l’engagement du fondateur de Disty, et le rapport du commissaire à la fusion sur la parité.'); }

// ===== INTÉGRATION =====
{ const s = content({ kicker: 'Étape 6 · Intégration', bg: 'bg_light2', title: 'Intégrer les coulisses, garder deux vitrines', step: 5, src: 'Indicateurs de suivi des synergies (H) : synergies ≥ 5 MDH/an, CA de Disty conservé ≥ 97 %, dette nette / EBITDA < 2,5x.' });
  const colsI = [[FA.FaGears, 'Back-office commun', ['Logistique', 'Systèmes d’information', 'Trésorerie', 'Achats non stratégiques'], NAVY], [FA.FaStore, 'Front-office distinct', ['Marque Disty conservée', 'Équipes commerciales', 'Relations constructeurs', 'Réseau de revendeurs'], RED]];
  for (let i = 0; i < 2; i++) { const x = 0.6 + i * 6.15, c = colsI[i][3]; A_(i);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.95, w: 5.95, h: 4.15, rectRadius: 0.1, fill: { color: i ? c : NAVY2 }, line: { color: i ? c : BLUE, width: 2 } });
    await badge(s, colsI[i][0], x + 0.4, 2.3, 0.95, i ? NAVY : BLUE);
    txt(s, colsI[i][1], { x: x + 1.55, y: 2.45, w: 4.2, h: 0.65, fontSize: 24, bold: true, color: WHITE, valign: 'middle' });
    txt(s, colsI[i][2].map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < 3 } })), { x: x + 0.5, y: 3.6, w: 5.1, h: 2.5, fontSize: 19, color: WHITE, paraSpaceAfter: 8 }); }
  calc(s, 'Synergies ≥ 5 MDH/an   ·   CA de Disty conservé ≥ 97 %   ·   dette nette / EBITDA < 2,5x   ·   0 départ de collaborateur clé', 'INDICATEURS');
  s.addNotes('[0:30] Pour l’intégration, nous proposons un principe simple : intégrer les coulisses, garder deux vitrines. Logistique, informatique et trésorerie sont mises en commun pour réaliser les synergies. La marque Disty et ses équipes commerciales restent distinctes, pour garder les constructeurs et rassurer le Conseil de la Concurrence.'); }

// ===== 15 MATRICE =====
{ const s = content({ kicker: 'Décision · Comparaison des scénarios', title: 'La fusion en actions obtient le meilleur score', src: 'Notes de 1 (défavorable) à 5 (favorable), fondées sur les résultats chiffrés du rapport (partie 8.1).' });
  const SC = [['Création de valeur', 0.30, [3, 1, 2, 4]], ['Rapidité', 0.20, [1, 5, 4, 4]], ['Solidité financière', 0.20, [4, 1, 3, 5]], ['Exécution / intégration', 0.15, [3, 3, 3, 3]], ['Risque réglementaire', 0.15, [5, 2, 2, 2]]];
  const tot = [0, 1, 2, 3].map(j => SC.reduce((a, r) => a + r[1] * r[2][j], 0));
  const scen = ['Croissance\ninterne', 'Cash\n(OPA)', 'Mixte\n50/50', 'Fusion\n(actions)'];
  A_(0); card(s, 0.6, 1.85, 12.13, 4.3);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.55, y: 1.95, w: 1.8, h: 4.1, rectRadius: 0.1, fill: { color: SKY }, line: { color: SKY } });
  scen.forEach((t, j) => txt(s, t, { x: 4.5 + j * 2.0, y: 2.0, w: 1.9, h: 0.6, fontSize: 15, bold: true, align: 'center', color: j === 3 ? BLUE : INK }));
  A_(1); SC.forEach(([l, w, v], i) => { const y = 2.6 + i * 0.55;
    txt(s, l, { x: 0.9, y, w: 2.6, h: 0.45, fontSize: 15, valign: 'middle' });
    txt(s, pc(w, 0), { x: 3.5, y, w: 0.8, h: 0.45, fontSize: 12, color: MUTED, valign: 'middle', align: 'center' });
    v.forEach((sc, j) => { for (let k = 0; k < 5; k++) { const on = k < sc, col = on ? (j === 3 ? BLUE : NAVY2) : 'E2E8F0'; s.addShape(pres.shapes.OVAL, { x: 4.85 + j * 2.0 + k * 0.25, y: y + 0.13, w: 0.19, h: 0.19, fill: { color: col }, line: { color: col } }); } }); });
  A_(2); s.addShape(pres.shapes.LINE, { x: 0.9, y: 5.4, w: 11.5, h: 0, line: { color: LINE, width: 1 } });
  txt(s, 'Score pondéré', { x: 0.9, y: 5.47, w: 3, h: 0.55, fontSize: 15, bold: true, valign: 'middle' });
  tot.forEach((t, j) => txt(s, f(t, 2), { x: 4.5 + j * 2.0, y: 5.42, w: 1.9, h: 0.65, fontSize: 26, bold: true, align: 'center', valign: 'middle', color: j === 3 ? BLUE : (j === 1 ? RED : INK) }));
  calc(s, 'Score = Σ poids × note   ·   Fusion = 0,30 × 4 + 0,20 × 4 + 0,20 × 5 + 0,15 × 3 + 0,15 × 2 = 3,75');
  s.addNotes('[0:35] Nous avons comparé les quatre scénarios sur cinq critères pondérés, issus des objectifs du client. La fusion en actions l’emporte avec 3,75 sur 5 : c’est la seule option qui crée de la valeur, et la plus solide financièrement. La croissance interne arrive deuxième, sûre mais lente. Le cash arrive dernier.'); }

// ===== 16 RECOMMANDATION =====
{ const s = dark('bg_mosaic');
  logo(s, true, 0.7, 0.45, 0.4);
  txt(s, 'NOTRE RECOMMANDATION', { x: 0.7, y: 1.05, w: 8, h: 0.4, fontSize: 13, bold: true, color: BLUE, charSpacing: 3 });
  txt(s, 'Fusionner Disty en actions, à 10 pour 19, sous conditions', { x: 0.7, y: 1.4, w: 12, h: 0.8, fontSize: 31, bold: true, color: WHITE });
  const recs = [[FA.FaCodeMerge, 'Fusion-absorption en actions', '525 321 actions nouvelles · +50 MDH de valeur · levier de 1,8x', BLUE], [FA.FaBan, 'Pas de rachat en cash', 'Au-delà de 296 DH par action, il détruit de la valeur', RED], [FA.FaEarthAfrica, 'Croissance interne en Afrique', 'Elle complète la fusion : un débouché pour les marques Disty', BLUE], [FA.FaShieldHalved, 'Trois conditions', 'Conseil de la Concurrence · constructeurs · fondateur de Disty', RED]];
  for (let i = 0; i < 4; i++) { const x = 0.7 + (i % 2) * 6.1, y = 2.45 + Math.floor(i / 2) * 1.65; A_(i);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 5.85, h: 1.42, rectRadius: 0.1, fill: { color: NAVY2 }, line: { color: NAVY2 } });
    await badge(s, recs[i][0], x + 0.3, y + 0.34, 0.75, recs[i][3]);
    txt(s, recs[i][1], { x: x + 1.3, y: y + 0.22, w: 4.4, h: 0.45, fontSize: 18, bold: true, color: WHITE });
    txt(s, recs[i][2], { x: x + 1.3, y: y + 0.68, w: 4.4, h: 0.6, fontSize: 13, color: SOFT }); }
  A_(4); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 5.9, w: 11.95, h: 0.85, rectRadius: 0.42, fill: { color: RED }, line: { color: RED } });
  txt(s, 'Une bonne cible ne fait pas une bonne opération : c’est le mode de paiement qui décide de la valeur créée.', { x: 0.9, y: 5.9, w: 11.55, h: 0.85, fontSize: 17, bold: true, color: WHITE, align: 'center', valign: 'middle' });
  txt(s, 'Prochaine étape : mandat du conseil de surveillance, puis approche du fondateur de Disty (déc. 2026). Point d’arrêt si la part de marché cumulée dépasse nettement 50 %.', { x: 0.7, y: 6.95, w: 11.3, h: 0.35, fontSize: 10.5, color: SOFT });
  s.addNotes('[0:45] Notre recommandation tient en quatre points. Un : fusionner Disty en actions, à 10 pour 19 : 50 millions de valeur créée et une dette limitée à 1,8 fois l’EBITDA. Deux : ne pas racheter en cash. Trois : continuer la croissance interne en Afrique, en complément. Quatre : poser trois conditions, le Conseil de la Concurrence, les constructeurs et le fondateur de Disty. Ce que nous retenons : une bonne cible ne fait pas une bonne opération, c’est le mode de paiement qui fait la différence. Merci, nous répondons à vos questions.'); }

// ===== SOURCES =====
{ const s = content({ kicker: 'Annexe', title: 'Sources' });
  const cols = [['Sociétés', ['Disway : rapports financiers annuels 2023 et 2025, communiqués 2024-2026 (AMMC, Boursenews)', 'Disty Technologies : communiqués annuels 2023-2025 et S1 2026, prospectus d’IPO 2022, RFA 2024 (AMMC)', 'Bourse de Casablanca, Casabourse, Zonebourse : cours, actionnariat, BPA (novembre 2026)', 'Medias24, Le Matin, Infomédiaire, Challenge, Financial Afrik']],
    ['Marché et paramètres', ['Le Seco (23/11/2026) : BDT 10 ans à 3,71 %', 'Attijari Global Research (2025) : prime de risque 6,7 %', 'Damodaran (janv. 2026) : bêta des distributeurs 0,64', 'Bank Al-Maghrib : taux débiteurs T3 2026, prévisions 2026', 'Multiples.vc, Roic.ai, Stockanalysis : multiples des distributeurs IT']],
    ['Réglementation', ['Loi 104-12 modifiée par la loi 40-21 et décret 2-23-273 (Conseil de la Concurrence)', 'Loi 26-03 relative aux offres publiques (AMMC)', 'Hypothèses du cabinet (H) : business plan 2026-2030, synergies, prime de taille, calendrier, détaillées dans le rapport']]];
  cols.forEach(([t, items], i) => { const x = 0.6 + i * 4.1; A_(i);
    card(s, x, 1.95, 3.9, 4.75);
    txt(s, t, { x: x + 0.3, y: 2.15, w: 3.3, h: 0.45, fontSize: 17, bold: true, color: i === 1 ? BLUE : (i === 2 ? RED : NAVY) });
    txt(s, items.map((it, j) => ({ text: it, options: { bullet: true, breakLine: j < items.length - 1 } })), { x: x + 0.3, y: 2.7, w: 3.35, h: 3.85, fontSize: 12, color: INK, paraSpaceAfter: 7 }); });
  s.addNotes('Diapositive de référence : à laisser affichée pendant les questions.'); }

await pres.writeFile({ fileName: path.join(__dirname, '..', 'Presentation_Disway_Disty.pptx') });
console.log('ok', N);
})();
