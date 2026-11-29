// PowerPoint – style « classic white » (fond clair, grands aplats), palette Disway × Disty
// Structure = processus M&A du cours : planification → cibles → évaluation → structuration → approche/DD → closing → intégration → décision
const fs = require('fs'); const path = require('path');
const NM = process.env.NODE_MODULES_DIR ? process.env.NODE_MODULES_DIR + '/' : '';
const pptxgen = require(NM + 'pptxgenjs');
const React = require(NM + 'react'); const RDS = require(NM + 'react-dom/server'); const sharp = require(NM + 'sharp');
const FA = require(NM + 'react-icons/fa6');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'results.json')));
const SCRIPT = require('./script.js');
const D = R.D, W = R.W, syn = R.synergies, fin = R.financement, cr = R.creation, dcf = R.dcf;
const f = (x, d = 1) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const A = p => path.join(__dirname, 'assets', p);

// Palette : rouge commun aux deux logos, bleu nuit et cyan de Disway
const CYAN = '1AA3D6', SLATE = '717C8E', PAL = ['C41E24', '051B42', '1AA3D6', '717C8E'];
const RED = 'C41E24', RED2 = 'FBE9E9', NAVY = '051B42', NAVY2 = '1B3A6B', BG = 'F3F3F3', WHITE = 'FFFFFF', INK = '1E1E1E', GREY = '6B7280', LINE = 'DADDE2', GREEN = '1E8E5A';
const F = 'Calibri';
const pres = new pptxgen(); pres.layout = 'LAYOUT_WIDE';
pres.title = 'Disway × Disty Technologies – Croissance interne ou externe ?';
pres.theme = { headFontFace: F, bodyFontFace: F };
const SH = () => ({ type: 'outer', color: '000000', opacity: 0.10, blur: 8, offset: 2, angle: 90 });
async function icon(Comp, color = 'FFFFFF') {
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: 256 }));
  return 'image/png;base64,' + (await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer()).toString('base64');
}
let N = 0, CUR = -1, OBJ = 0;
const A_ = k => { CUR = k; };
const dur = t => Math.max(5, Math.round(t.split(/\s+/).length / 2.45 / 5) * 5);
function wrap(s) {
  for (const m of ['addShape', 'addText', 'addImage', 'addChart']) { const o = s[m].bind(s); s[m] = (a, b, c) => { const opt = m === 'addChart' ? c : (m === 'addImage' ? a : b); if (CUR >= 0 && opt) opt.objectName = `a${CUR}_${++OBJ}`; return o(a, b, c); }; }
  const e = SCRIPT[N]; if (e) { const sec = dur(e.text); s.addNotes(`[${e.who === 'A' ? 'Personne A' : 'Personne B'} · ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}] ${e.text}` + (e.justif.length ? `\n\nSi on vous interroge :\n- ${e.justif.join('\n- ')}` : '')); }
  return s;
}
const newSlide = () => { CUR = -1; const s = wrap(pres.addSlide()); N++; return s; };
const txt = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, fontFace: F, color: INK, valign: 'top', ...o });
const rect = (s, x, y, w, h, color, o = {}) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color }, line: { color }, ...o });
const card = (s, x, y, w, h, fill = WHITE) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill }, shadow: SH() });
async function badge(s, Comp, x, y, d, bg, fg = WHITE) { s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg } }); s.addImage({ data: await icon(Comp, fg), x: x + d * 0.25, y: y + d * 0.25, w: d * 0.5, h: d * 0.5 }); }
const mini = s => s.addImage({ path: A('logo_dark.png'), x: 0.5, y: 6.98, w: 0.27 * 875 / 245, h: 0.27 });
const num = s => txt(s, String(N).padStart(2, '0'), { x: 12.3, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: GREY, align: 'right' });

const SECTIONS = [
  ['01', 'Planification stratégique', FA.FaChessKnight],
  ['02', 'Recherche et analyse des cibles', FA.FaBullseye],
  ['03', 'Évaluation de la cible', FA.FaCalculator],
  ['04', 'Structuration et financement', FA.FaScaleBalanced],
  ['05', 'Approche, due diligence et négociation', FA.FaHandshake],
  ['06', 'Closing et réglementation', FA.FaGavel],
  ['07', 'Intégration post-fusion', FA.FaPuzzlePiece],
  ['08', 'Décision et recommandation', FA.FaFlagCheckered],
];
function content(sec, title) {
  const s = newSlide(); s.background = { color: BG };
  const [n, label] = SECTIONS[sec];
  rect(s, 0.5, 0.42, 0.5, 0.5, RED);
  txt(s, n, { x: 0.5, y: 0.42, w: 0.5, h: 0.5, fontSize: 15, bold: true, color: WHITE, align: 'center', valign: 'middle' });
  txt(s, label.toUpperCase(), { x: 1.12, y: 0.42, w: 8, h: 0.5, fontSize: 11, bold: true, color: RED, charSpacing: 3, valign: 'middle' });
  txt(s, title, { x: 0.5, y: 1.0, w: 12.3, h: 0.75, fontSize: 26, bold: true, color: NAVY, valign: 'middle' });
  mini(s);
  num(s);
  return s;
}
async function why(s, text, y = 5.62) {
  const p = CUR; CUR = 20;
  rect(s, 0.5, y, 12.33, 0.66, RED2);
  await badge(s, FA.FaLightbulb, 0.68, y + 0.11, 0.44, RED);
  txt(s, [{ text: 'Pourquoi ?  ', options: { bold: true, color: RED } }, { text, options: { color: INK } }], { x: 1.3, y, w: 11.4, h: 0.66, fontSize: 14, valign: 'middle' });
  CUR = p;
}
async function calc(s, text, y = 6.42) {
  const p = CUR; CUR = 21;
  s.addImage({ data: await icon(FA.FaCalculator, CYAN), x: 0.52, y: y + 0.06, w: 0.2, h: 0.2 });
  txt(s, text, { x: 0.82, y, w: 12.0, h: 0.32, fontSize: 11, color: GREY, valign: 'middle' });
  CUR = p;
}
async function divider(sec) {
  const s = newSlide(); s.background = { color: BG };
  const [n, label, Comp] = SECTIONS[sec];
  A_(0); rect(s, 3.7, 0.75, 9.1, 6.0, RED);
  A_(1); rect(s, 0.5, 1.45, 4.6, 2.9, NAVY, { shadow: SH() }); rect(s, 4.3, 3.9, 1.3, 1.3, CYAN);
  s.addImage({ data: await icon(Comp), x: 2.15, y: 2.25, w: 1.3, h: 1.3 });
  A_(2); txt(s, n, { x: 6.0, y: 3.3, w: 3, h: 1.0, fontSize: 54, bold: true, color: WHITE });
  txt(s, label.toUpperCase(), { x: 6.0, y: 4.3, w: 6.5, h: 1.8, fontSize: 40, bold: true, color: WHITE, valign: 'top' });
  CUR = -1; mini(s); num(s);
}
const CH = { catAxisLabelColor: GREY, valAxisLabelColor: GREY, catAxisLabelFontFace: F, valAxisLabelFontFace: F, dataLabelFontFace: F, catAxisLabelFontSize: 13, dataLabelFontSize: 13, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, valAxisHidden: true, dataLabelColor: INK, legendFontFace: F, legendFontSize: 13 };

(async () => {
// ============ COUVERTURE ============
{ const s = newSlide(); s.background = { color: WHITE };
  A_(0); rect(s, 8.55, 0, 4.783, 4.75, RED);
  s.addImage({ data: await icon(FA.FaHandshake), x: 9.95, y: 1.15, w: 2.0, h: 2.0 });
  txt(s, 'ÉTUDE DE CAS · FUSIONS & ACQUISITIONS', { x: 8.85, y: 3.55, w: 4.2, h: 0.6, fontSize: 12, bold: true, color: WHITE, align: 'center', charSpacing: 2 });
  A_(1);
  s.addImage({ path: A('logo_dark.png'), x: 0.7, y: 0.9, w: 3.6, h: 3.6 * 245 / 875 });
  txt(s, '×', { x: 4.4, y: 0.75, w: 0.7, h: 1.3, fontSize: 40, color: GREY, align: 'center', valign: 'middle' });
  s.addImage({ path: A('disty_color.png'), x: 5.2, y: 0.95, w: 2.9, h: 2.9 * 119 / 319 });
  A_(2); rect(s, 0, 4.15, 9.6, 2.35, NAVY); rect(s, 9.6, 4.15, 0.45, 2.35, CYAN);
  txt(s, [{ text: 'CROÎTRE SEUL, ACHETER', options: { breakLine: true } }, { text: 'OU FUSIONNER ?', options: { color: 'FF6B6E' } }], { x: 0.7, y: 4.3, w: 8.7, h: 1.6, fontSize: 40, bold: true, color: WHITE, valign: 'middle' });
  txt(s, 'Stratégie de croissance de Disway · données au 29 novembre 2026', { x: 0.7, y: 5.85, w: 8.7, h: 0.45, fontSize: 14, color: 'C9D3E3' });
  CUR = -1; }

// ============ SOMMAIRE ============
{ const s = newSlide(); s.background = { color: BG };
  rect(s, 0.5, 0.45, 3.3, 1.0, RED);
  txt(s, 'SOMMAIRE', { x: 0.5, y: 0.45, w: 3.3, h: 1.0, fontSize: 24, bold: true, color: WHITE, align: 'center', valign: 'middle', charSpacing: 3 });
  txt(s, 'Les étapes d’une opération de fusion-acquisition, appliquées à Disway', { x: 4.1, y: 0.55, w: 8.7, h: 0.8, fontSize: 16, color: GREY, valign: 'middle' });
  for (let i = 0; i < 8; i++) { const x = 0.5 + (i % 4) * 3.1, y = 1.9 + Math.floor(i / 4) * 2.45; A_(i);
    card(s, x, y, 2.9, 2.2);
    await badge(s, SECTIONS[i][2], x + 0.25, y + 0.3, 0.75, PAL[i % 4]);
    txt(s, SECTIONS[i][0], { x: x + 1.15, y: y + 0.3, w: 1.5, h: 0.75, fontSize: 30, bold: true, color: PAL[i % 4], valign: 'middle' });
    txt(s, SECTIONS[i][1], { x: x + 0.25, y: y + 1.25, w: 2.45, h: 0.8, fontSize: 16, bold: true, color: INK, valign: 'top' }); }
  CUR = -1; mini(s); num(s); }

// ============ 01 PLANIFICATION STRATÉGIQUE ============
await divider(0);
{ const s = content(0, 'Disway grandit à l’international, mais recule au Maroc');
  A_(0); card(s, 0.5, 1.95, 6.9, 3.45);
  s.addChart(pres.charts.BAR, [{ name: 'Maroc', labels: ['2024', '2025'], values: [1601, 1579] }, { name: 'International', labels: ['2024', '2025'], values: [W.ca24 - 1601, W.ca25 - 1579] }],
    { x: 0.7, y: 2.0, w: 6.5, h: 3.35, barDir: 'bar', barGrouping: 'stacked', chartColors: [NAVY, CYAN], showValue: true, dataLabelPosition: 'ctr', dataLabelFontBold: true, dataLabelFormatCode: '0', showLegend: true, legendPos: 'b', barGapWidthPct: 50, ...CH, dataLabelColor: WHITE, showTitle: true, title: 'Chiffre d’affaires (MDH)', titleFontSize: 14, titleColor: NAVY, titleFontFace: F });
  A_(1); txt(s, '−1,4 %', { x: 7.9, y: 1.95, w: 4.9, h: 1.0, fontSize: 58, bold: true, color: RED });
  txt(s, 'chiffre d’affaires au Maroc en 2025 (−7 % au 1er semestre 2026)', { x: 7.9, y: 2.95, w: 4.9, h: 0.6, fontSize: 15 });
  A_(2); txt(s, '+63 %', { x: 7.9, y: 3.75, w: 4.9, h: 1.0, fontSize: 58, bold: true, color: NAVY });
  txt(s, 'chiffre d’affaires à l’international en 2025', { x: 7.9, y: 4.75, w: 4.9, h: 0.5, fontSize: 15 });
  await why(s, 'Le Maroc pèse encore 76 % du chiffre d’affaires : sans relance locale, la croissance repose sur un seul relais.');
  await calc(s, 'International = 2 076 − 1 579 = 497 MDH (304 en 2024 → +63 %)  ·  Maroc : 1 579 / 1 601 − 1 = −1,4 %  ·  1 579 / 2 076 = 76 %  ·  Source : Disway, rapport annuel 2025'); }

{ const s = content(0, 'Cinq objectifs fixés avec le client');
  A_(0); s.addImage({ data: await icon(FA.FaBullseye, RED), x: 0.9, y: 2.0, w: 3.2, h: 3.2 });
  const o = [['Relancer le Maroc', 'CA Maroc ≥ 2,2 Md DH en 2028'], ['Consolider le leadership', '≈ 3 Md DH de CA groupe'], ['Enrichir les marques', 'gaming, IA, impression'], ['Rester solide', 'dette nette / EBITDA < 2,5 fois'], ['Créer de la valeur', 'pour chaque action']];
  o.forEach(([t, d], i) => { const y = 1.95 + i * 0.7; A_(1 + i);
    s.addShape(pres.shapes.OVAL, { x: 5.0, y, w: 0.5, h: 0.5, fill: { color: [NAVY, CYAN, SLATE, RED, NAVY][i] }, line: { color: [NAVY, CYAN, SLATE, RED, NAVY][i] } });
    txt(s, String(i + 1), { x: 5.0, y, w: 0.5, h: 0.5, fontSize: 14, bold: true, color: WHITE, align: 'center', valign: 'middle' });
    txt(s, [{ text: t + '   ', options: { bold: true, color: INK } }, { text: d, options: { color: GREY } }], { x: 5.7, y, w: 7.1, h: 0.5, fontSize: 17, valign: 'middle' }); });
  await why(s, 'Disway distribue 98 % de son bénéfice en dividendes : elle a peu de cash pour acheter, d’où l’objectif de dette limitée.');
  await calc(s, 'Dividende 2025 = 44 DH × 1 885 762 actions = 83 MDH, pour un résultat net de 85 MDH → 98 %  ·  Objectifs chiffrés : hypothèses de mission'); }

{ const s = content(0, 'Croissance interne ou externe ?');
  const cols = [['CROISSANCE INTERNE', NAVY, FA.FaSeedling, [['275 MDH', 'de capitaux à mobiliser'], ['3 à 5,5 ans', 'pour ajouter +638 MDH de CA']], 'Peu risquée, mais lente'], ['CROISSANCE EXTERNE', RED, FA.FaCodeMerge, [['Immédiat', '+638 MDH de CA dès le closing'], ['Synergies', 'achats, logistique, support']], 'Rapide, mais il faut payer le bon prix']];
  for (let i = 0; i < 2; i++) { const x = 0.5 + i * 6.25, c = cols[i]; A_(i);
    card(s, x, 1.95, 6.05, 3.45);
    rect(s, x, 1.95, 6.05, 0.75, c[1]);
    s.addImage({ data: await icon(c[2]), x: x + 0.3, y: 2.08, w: 0.5, h: 0.5 });
    txt(s, c[0], { x: x + 1.0, y: 1.95, w: 4.8, h: 0.75, fontSize: 17, bold: true, color: WHITE, charSpacing: 2, valign: 'middle' });
    c[3].forEach(([b, l], j) => { txt(s, b, { x: x + 0.4 + j * 2.85, y: 2.95, w: 2.7, h: 0.8, fontSize: 32, bold: true, color: c[1] }); txt(s, l, { x: x + 0.4 + j * 2.85, y: 3.75, w: 2.6, h: 0.7, fontSize: 14, color: GREY }); });
    txt(s, c[4], { x: x + 0.4, y: 4.7, w: 5.3, h: 0.45, fontSize: 15, bold: true }); }
  await why(s, 'La croissance interne seule est trop lente pour relancer le Maroc : nous étudions donc une cible.');
  await calc(s, 'Capitaux employés de Disway = (685,9 + 208,6) / 2 076 = 43 % du CA → 43 % × 638 = 275 MDH  ·  Durée = ln(2 714 / 2 076) / ln(1,09) = 3,1 ans (5,5 ans à 5 %)'); }

// ============ 02 RECHERCHE ET ANALYSE DES CIBLES ============
await divider(1);
{ const s = content(1, 'Quatre cibles étudiées, une seule passe le filtre');
  A_(0); card(s, 0.5, 1.95, 12.33, 3.45);
  const hd = ['Cible', 'Même métier', 'Sans conflit avec les revendeurs', 'Données publiques', 'Décision'];
  const xs = [0.8, 4.3, 6.3, 8.85, 10.8], ws = [3.4, 1.9, 2.4, 1.9, 1.8];
  hd.forEach((h, j) => txt(s, h, { x: xs[j], y: 2.1, w: ws[j], h: 0.5, fontSize: 13, bold: true, color: GREY, align: j ? 'center' : 'left', valign: 'middle' }));
  const rows = [['Disty Technologies', 1, 1, 1, 'Retenue'], ['Microdata (intégrateur)', 1, 0, 1, 'Écartée'], ['Distributeur ouest-africain', 1, 1, 0, 'Écartée'], ['Éditeurs (S2M, M2M, Involys)', 0, 1, 1, 'Écartée']];
  rows.forEach((r, i) => { const y = 2.7 + i * 0.66; A_(1 + i);
    if (i === 0) rect(s, 0.6, y - 0.04, 12.13, 0.58, RED2);
    txt(s, r[0], { x: 0.8, y, w: 3.4, h: 0.5, fontSize: 15, bold: i === 0, valign: 'middle' });
    [1, 2, 3].forEach(j => txt(s, r[j] ? '✓' : '✗', { x: xs[j], y, w: ws[j], h: 0.5, fontSize: 20, bold: true, color: r[j] ? GREEN : RED, align: 'center', valign: 'middle' }));
    txt(s, r[4], { x: xs[4], y, w: ws[4], h: 0.5, fontSize: 15, bold: true, color: i === 0 ? RED : GREY, align: 'center', valign: 'middle' }); });
  await why(s, 'Disty est la seule cible qui fait le même métier, sans concurrencer les clients de Disway, avec des comptes publics.');
  await calc(s, 'Microdata est un intégrateur, donc un client des distributeurs  ·  La cible ouest-africaine n’est pas cotée  ·  Disty et Disway n’ont aucun lien capitalistique'); }

{ const s = content(1, 'Disty grandit presque deux fois plus vite que Disway');
  const cmp = [['Croissance du CA 2025', '+16,5 %', '+9,0 %'], ['Rentabilité des capitaux propres', '14,0 %', '12,4 %'], ['Chiffre d’affaires 2025', '638 MDH', '2 076 MDH']];
  for (let i = 0; i < 3; i++) { const x = 0.5 + i * 4.18; A_(i);
    card(s, x, 1.95, 3.97, 3.45);
    txt(s, cmp[i][0], { x: x + 0.2, y: 2.1, w: 3.57, h: 0.5, fontSize: 15, bold: true, color: GREY, align: 'center' });
    txt(s, cmp[i][1], { x: x + 0.2, y: 2.65, w: 3.57, h: 1.0, fontSize: 44, bold: true, color: RED, align: 'center', valign: 'middle' });
    txt(s, 'Disty', { x: x + 0.2, y: 3.62, w: 3.57, h: 0.35, fontSize: 13, color: RED, align: 'center' });
    txt(s, cmp[i][2], { x: x + 0.2, y: 4.15, w: 3.57, h: 0.65, fontSize: 26, bold: true, color: NAVY, align: 'center', valign: 'middle' });
    txt(s, 'Disway', { x: x + 0.2, y: 4.8, w: 3.57, h: 0.35, fontSize: 13, color: GREY, align: 'center' }); }
  await why(s, 'Même métier, marques complémentaires (Asus, Acer, Canon, NVIDIA) et une taille trois fois plus petite : la cible est compatible.');
  await calc(s, 'Rentabilité = résultat net / capitaux propres : Disty 25,9 / 185 = 14,0 %  ·  Disway 85 / 685,9 = 12,4 %  ·  Sources : communiqués annuels 2025'); }

{ const s = content(1, 'Les synergies : environ 6,5 MDH par an');
  A_(0); s.addShape(pres.shapes.OVAL, { x: 0.8, y: 1.95, w: 3.4, h: 3.4, fill: { color: RED }, line: { color: RED } });
  txt(s, f(syn.total, 0) + ' MDH', { x: 0.8, y: 3.0, w: 3.4, h: 0.8, fontSize: 38, bold: true, color: WHITE, align: 'center', valign: 'middle' });
  txt(s, 'de valeur actualisée', { x: 0.8, y: 3.75, w: 3.4, h: 0.45, fontSize: 15, color: WHITE, align: 'center' });
  const r4 = syn.rows[4];
  const fam = [[FA.FaTruckFast, 'Opérationnelles', '+' + f(r4.achats + r4.logistique, 1), 'meilleurs prix d’achat et logistique commune'], [FA.FaSitemap, 'Organisationnelles', '+' + f(r4.structure, 1), 'une seule cotation, un audit, un système informatique'], [FA.FaPiggyBank, 'Financières', '+' + f(r4.financieres, 1), 'financement du stock à un taux plus bas'], [FA.FaStore, 'Commerciales', f(r4.revenus + r4.dyssyn, 1), 'ventes en Afrique, moins les clients perdus']];
  for (let i = 0; i < 4; i++) { const y = 1.95 + i * 0.86; A_(1 + i);
    await badge(s, fam[i][0], 4.75, y + 0.05, 0.6, [NAVY, CYAN, SLATE, RED][i]);
    txt(s, fam[i][1], { x: 5.55, y, w: 3.0, h: 0.4, fontSize: 16, bold: true });
    txt(s, fam[i][3], { x: 5.55, y: y + 0.38, w: 5.3, h: 0.35, fontSize: 13, color: GREY });
    txt(s, fam[i][2] + ' MDH/an', { x: 10.6, y, w: 2.2, h: 0.7, fontSize: 20, bold: true, color: [NAVY, CYAN, SLATE, RED][i], align: 'right', valign: 'middle' }); }
  await why(s, 'Chiffrage volontairement prudent : surestimer les synergies est l’une des premières causes d’échec des fusions.');
  await calc(s, 'Achats 0,3 % × 919 = 2,8 + logistique 1,5 + support 2,0 + financement 0,95 + Afrique 0,9 − clients perdus 1,7 = 6,45 MDH/an → actualisés à 9,5 % = 64 MDH'); }

// ============ 03 ÉVALUATION ============
await divider(2);
{ const s = content(2, 'Le taux d’actualisation de Disty : 9,5 %');
  const bx = [['Coût des capitaux propres', '10,85 %', 'Ke = 3,71 % + 0,77 × 6,7 % + 2 %', 'Taux sans risque + bêta × prime de marché + prime de taille'], ['Coût moyen pondéré du capital', '9,50 %', 'CMPC = 80 % × 10,85 % + 20 % × 4,08 %', 'Poids des fonds propres et de la dette, dette après impôt'], ['Croissance à l’infini', '2 %', 'g = 2 %', 'Inflation (≈ 1 %) + croissance réelle prudente']];
  for (let i = 0; i < 3; i++) { const x = 0.5 + i * 4.18; A_(i);
    card(s, x, 1.95, 3.97, 3.45);
    txt(s, bx[i][0], { x: x + 0.25, y: 2.1, w: 3.5, h: 0.5, fontSize: 15, bold: true, color: GREY });
    txt(s, bx[i][1], { x: x + 0.25, y: 2.65, w: 3.5, h: 1.0, fontSize: 46, bold: true, color: [NAVY, RED, CYAN][i], valign: 'middle' });
    txt(s, bx[i][2], { x: x + 0.25, y: 3.8, w: 3.55, h: 0.45, fontSize: 14, bold: true });
    txt(s, bx[i][3], { x: x + 0.25, y: 4.3, w: 3.5, h: 0.9, fontSize: 13, color: GREY }); }
  await why(s, 'Prime de taille de 2 % : Disty est une petite société, cotée sur le marché alternatif, donc peu liquide.');
  await calc(s, 'Bons du Trésor 10 ans 3,71 % (nov. 2026)  ·  prime de risque 6,7 % (AGR)  ·  bêta 0,64 désendetté (Damodaran) → 0,77  ·  dette à 5,10 % × (1 − 20 % d’IS) = 4,08 %'); }

{ const s = content(2, 'Toutes les méthodes placent Disty sous son cours de bourse');
  A_(0); card(s, 0.5, 1.95, 12.33, 3.45);
  const X0 = 3.7, X1 = 12.3, V0 = 100, V1 = 420, sx = v => X0 + (v - V0) / (V1 - V0) * (X1 - X0);
  const rows = [['ANCC', R.ancc.vmi, R.ancc.vmi, SLATE], ['Valeur de rendement', R.vr.sens['14%'] / D.shares * 1e6, R.vr.sens['10%'] / D.shares * 1e6, SLATE], ['DCF (retenu)', R.dcf_scen.prudent, R.dcf_scen.optimiste, RED], ['Goodwill', R.goodwill.pa_5, R.goodwill.pa_perp, SLATE], ['Multiples', R.multiples.res['prudent (Q1)'].pa, R.multiples.res['optimiste (Q3)'].pa, CYAN]];
  const yT = 2.15, rh = 0.58;
  rows.forEach(([n, lo, hi, c], i) => { const y = yT + i * rh, w = Math.max(sx(hi) - sx(lo), 0.12); A_(1 + i);
    txt(s, n, { x: 0.8, y, w: 2.8, h: 0.45, fontSize: 15, bold: true, color: c === RED ? RED : INK, valign: 'middle' });
    rect(s, sx(lo), y + 0.06, w, 0.34, c);
    txt(s, lo === hi ? f(lo, 0) + ' DH' : f(lo, 0) + ' – ' + f(hi, 0) + ' DH', { x: sx(hi) + 0.12, y, w: 1.8, h: 0.45, fontSize: 13, bold: true, color: c === RED ? RED : INK, valign: 'middle' }); });
  A_(6); s.addShape(pres.shapes.LINE, { x: sx(350), y: yT - 0.1, w: 0, h: 5 * rh + 0.1, line: { color: GREEN, width: 2.5 } });
  txt(s, 'Cours : 350 DH', { x: sx(350) - 0.9, y: yT + 5 * rh, w: 1.8, h: 0.35, fontSize: 13, bold: true, color: GREEN, align: 'center' });
  await why(s, 'Le marché paie déjà une prime : Disty vaut en bourse 11,9 fois son EBITDA, contre 9,4 fois pour les distributeurs comparables.');
  await calc(s, 'ANCC = 185 − 19,5 (dividende) − 3,8 (créances) = 161,7 MDH  ·  Rendement = 25,9 / 10,85 %  ·  Multiples = 9,4 × 38,1 − 86,4 − 19,5  ·  ÷ 998 110 actions'); }

{ const s = content(2, 'Méthode retenue : le DCF');
  A_(0); card(s, 0.5, 1.95, 12.33, 3.45);
  const hd = ['Méthode', 'Valeur / action', 'Retenue', 'Raison'], xs = [0.8, 3.6, 5.6, 7.2], ws = [2.7, 1.9, 1.5, 5.5];
  hd.forEach((h, j) => txt(s, h, { x: xs[j], y: 2.05, w: ws[j], h: 0.45, fontSize: 13, bold: true, color: GREY, align: j === 1 || j === 2 ? 'center' : 'left', valign: 'middle' }));
  const rows = [['ANCC', '162 DH', '✗', 'Ignore les contrats et le réseau (incorporels)'], ['Valeur de rendement', '239 DH', '✗', 'Suppose un bénéfice constant, sans croissance'], ['DCF', '232 DH', '✓', 'Intègre croissance, besoin en fonds de roulement, synergies'], ['Goodwill', '229 – 295 DH', '✗', 'Dépend de deux paramètres arbitraires'], ['Multiples', '253 DH', 'contrôle', 'Un seul comparable marocain']];
  rows.forEach((r, i) => { const y = 2.55 + i * 0.55; A_(1 + i);
    if (i === 2) rect(s, 0.6, y - 0.03, 12.13, 0.5, RED2);
    r.forEach((t, j) => txt(s, t, { x: xs[j], y, w: ws[j], h: 0.45, fontSize: j === 2 && t.length < 3 ? 18 : 14, bold: j === 0 || i === 2 || j === 2, color: j === 2 ? (t === '✓' ? GREEN : (t === '✗' ? RED : GREY)) : INK, align: j === 1 || j === 2 ? 'center' : 'left', valign: 'middle' })); });
  await why(s, 'Disway veut le contrôle : elle achète des flux futurs. Nous ne prenons pas la méthode la plus haute : le DCF donne moins que les multiples.');
  await calc(s, 'Les multiples servent de contrôle de cohérence : 253 DH, proche du DCF (232 DH)'); }

{ const s = content(2, 'DCF : Disty vaut 232 DH par action');
  A_(0); card(s, 0.5, 1.95, 7.9, 3.45);
  const rows = dcf.rows;
  s.addChart(pres.charts.BAR, [{ name: 'Résultat d’exploitation après impôt', labels: rows.map(r => String(r.annee)), values: rows.map(r => +r.nopat.toFixed(0)) }, { name: 'Free cash-flow', labels: rows.map(r => String(r.annee)), values: rows.map(r => +r.fcf.toFixed(0)) }],
    { x: 0.7, y: 2.0, w: 7.5, h: 3.35, barDir: 'col', barGrouping: 'clustered', chartColors: ['B8C2D3', RED], showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0', showLegend: true, legendPos: 'b', barGapWidthPct: 45, ...CH });
  A_(1); rect(s, 8.7, 1.95, 4.13, 3.45, NAVY);
  txt(s, 'Valeur des fonds propres', { x: 8.8, y: 2.15, w: 3.93, h: 0.45, fontSize: 15, color: 'C9D3E3', align: 'center' });
  txt(s, '232 DH', { x: 8.8, y: 2.65, w: 3.93, h: 1.1, fontSize: 54, bold: true, color: WHITE, align: 'center', valign: 'middle' });
  txt(s, 'par action', { x: 8.8, y: 3.7, w: 3.93, h: 0.4, fontSize: 15, color: 'C9D3E3', align: 'center' });
  txt(s, 'fourchette : 183 – 286 DH', { x: 8.8, y: 4.45, w: 3.93, h: 0.45, fontSize: 15, bold: true, color: 'FF8A8C', align: 'center' });
  await why(s, 'La croissance consomme le cash : chaque dirham de ventes en plus immobilise 42 centimes de stocks et de créances.');
  await calc(s, 'Valeur d’entreprise = flux 2026-30 actualisés 45 + valeur terminale actualisée 292 = 338 MDH  ·  338 − dette 86 − dividende 19 = 232 MDH ÷ 998 110 actions'); }

// ============ 04 STRUCTURATION ET FINANCEMENT ============
await divider(3);
{ const s = content(3, 'Combien Disway peut-elle payer ?');
  A_(0); card(s, 0.5, 1.95, 12.33, 3.45);
  const X0 = 1.3, X1 = 12.0, V0 = 200, V1 = 420, sx = v => X0 + (v - V0) / (V1 - V0) * (X1 - X0);
  rect(s, X0, 3.55, X1 - X0, 0.12, LINE);
  rect(s, sx(296), 3.55, sx(400) - sx(296), 0.12, RED);
  const pts = [[232, 'Valeur seule', CYAN, 0], [296, 'Prix maximum\n(avec synergies)', NAVY, 1], [350, 'Cours de bourse', GREY, 0], [400, 'Offre en cash\n(prime 14 %)', RED, 1]];
  pts.forEach(([v, l, c, up], i) => { A_(1 + i);
    s.addShape(pres.shapes.OVAL, { x: sx(v) - 0.16, y: 3.45, w: 0.32, h: 0.32, fill: { color: c }, line: { color: WHITE, width: 2 } });
    txt(s, v + ' DH', { x: sx(v) - 1.0, y: up ? 2.1 : 3.95, w: 2.0, h: 0.5, fontSize: 22, bold: true, color: c, align: 'center' });
    txt(s, l, { x: sx(v) - 1.1, y: up ? 2.58 : 4.45, w: 2.2, h: 0.65, fontSize: 13, color: GREY, align: 'center' }); });
  await why(s, 'Pour réussir, une offre publique doit dépasser le cours : 400 DH, alors que Disty vaut au plus 296 DH pour Disway.');
  await calc(s, 'Prix maximum = (232 + 64 MDH de synergies) ÷ 998 110 = 296 DH  ·  Offre ≈ 350 × 1,14 = 400 DH (prime de l’OPA Sanlam : 20 %)  ·  Écart : 104 DH par action'); }

{ const s = content(3, 'Payer en actions, pas en cash');
  A_(0); card(s, 0.5, 1.95, 12.33, 3.45);
  const hd = ['Mode de paiement', 'Valeur créée pour Disway', 'Dette / EBITDA', 'Dilution'], xs = [0.8, 4.4, 7.6, 10.2], ws = [3.4, 3.0, 2.4, 2.3];
  hd.forEach((h, j) => txt(s, h, { x: xs[j], y: 2.1, w: ws[j], h: 0.45, fontSize: 13, bold: true, color: GREY, align: j ? 'center' : 'left', valign: 'middle' }));
  const fc = fin['Numéraire (bloc + OPA)'], fm = fin['Mixte 50/50'], fe = fin["Échange d'actions (fusion)"];
  const rows = [['Cash (offre à 400 DH)', f(cr['Numéraire 400 DH'].gain, 0) + ' MDH', f(fc.levier, 1) + ' fois', '0 %'], ['Mixte 50 % cash, 50 % actions', f(cr['Mixte 50/50'].gain, 0) + ' MDH', f(fm.levier, 1) + ' fois', '12 %'], ['Échange d’actions (fusion)', '+' + f(cr['Échange (parité retenue)'].gain, 0) + ' MDH', f(fe.levier, 1) + ' fois', '22 %']];
  rows.forEach((r, i) => { const y = 2.7 + i * 0.82; A_(1 + i);
    if (i === 2) rect(s, 0.6, y - 0.08, 12.13, 0.72, RED2);
    r.forEach((t, j) => txt(s, t, { x: xs[j], y, w: ws[j], h: 0.56, fontSize: j === 1 ? 24 : 16, bold: j < 2 || i === 2, color: j === 1 ? (t.startsWith('+') ? GREEN : RED) : (j === 2 && i === 0 ? RED : INK), align: j ? 'center' : 'left', valign: 'middle' })); });
  await why(s, 'En actions, la prime de Disty est payée avec des actions Disway, elles aussi valorisées avec une prime : les deux se compensent.');
  await calc(s, 'Cash : 296 − 399 = −103 MDH  ·  Actions : 78,2 % × (832 + 232 + 64) − 832 = +50 MDH  ·  Plafond de dette fixé par le client : 2,5 fois l’EBITDA'); }

{ const s = content(3, 'Parité : 10 actions Disway pour 19 actions Disty');
  const sq = 0.42, g = 0.1;
  A_(0); for (let i = 0; i < 19; i++) rect(s, 0.7 + (i % 5) * (sq + g), 2.0 + Math.floor(i / 5) * (sq + g), sq, sq, RED);
  txt(s, '19 actions Disty × 232 DH', { x: 0.7, y: 4.15, w: 3.5, h: 0.4, fontSize: 14, bold: true, color: RED });
  A_(1); s.addShape(pres.shapes.RIGHT_ARROW, { x: 3.45, y: 2.75, w: 0.9, h: 0.55, fill: { color: GREY }, line: { color: GREY } });
  A_(2); for (let i = 0; i < 10; i++) rect(s, 4.6 + (i % 5) * (sq + g), 2.5 + Math.floor(i / 5) * (sq + g), sq, sq, NAVY);
  txt(s, '10 actions Disway × 441 DH', { x: 4.6, y: 4.15, w: 3.5, h: 0.4, fontSize: 14, bold: true, color: NAVY });
  A_(3); card(s, 8.1, 1.95, 4.73, 3.45);
  [['525 321', 'actions Disway nouvelles'], ['179,3 MDH', 'prime de fusion'], ['21,8 %', 'du capital pour les actionnaires de Disty']].forEach(([b, l], i) => {
    txt(s, b, { x: 8.35, y: 2.1 + i * 1.07, w: 4.3, h: 0.55, fontSize: 26, bold: true, color: [NAVY, CYAN, RED][i] });
    txt(s, l, { x: 8.35, y: 2.62 + i * 1.07, w: 4.3, h: 0.35, fontSize: 13, color: GREY }); });
  await why(s, 'Même méthode (DCF), même date pour les deux sociétés. Disty reçoit 21,8 %, dans sa contribution à l’ensemble (19,8 à 23,9 %).');
  await calc(s, '232,23 / 441,37 = 0,526 ≈ 10/19  ·  998 110 × 10/19 = 525 321 actions  ·  capital + 52,5 MDH (nominal 100 DH)  ·  prime de fusion = 231,8 − 52,5 = 179,3 MDH'); }

// ============ 05 APPROCHE, DUE DILIGENCE, NÉGOCIATION ============
await divider(4);
{ const s = content(4, 'Une opération amicale et encadrée');
  const cols = [[FA.FaHandshake, 'Approche', ['Contact avec le fondateur de Disty', 'Accord de confidentialité (NDA)', 'Lettre d’intention : exclusivité 3 mois'], NAVY], [FA.FaMagnifyingGlass, 'Due diligence', ['Stocks et créances (192 MDH)', 'Contrats avec les constructeurs', 'Fiscal et social'], CYAN], [FA.FaFileSignature, 'Négociation', ['Engagement du fondateur', 'Ajustement de la parité si passif caché', 'Clause de changement défavorable'], RED]];
  for (let i = 0; i < 3; i++) { const x = 0.5 + i * 4.18, c = cols[i]; A_(i);
    card(s, x, 1.95, 3.97, 3.45);
    await badge(s, c[0], x + 0.3, 2.15, 0.75, c[3]);
    txt(s, c[1], { x: x + 1.2, y: 2.2, w: 2.6, h: 0.65, fontSize: 20, bold: true, color: c[3], valign: 'middle' });
    txt(s, c[2].map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < 2 } })), { x: x + 0.3, y: 3.15, w: 3.5, h: 2.1, fontSize: 15, paraSpaceAfter: 8 }); }
  await why(s, 'La valeur de Disty repose sur son fondateur et ses équipes : une offre hostile risquerait de les faire partir.');
  await calc(s, 'Les deux sociétés sont concurrentes : les prix et les marges ne sont vus que par des conseils externes (« clean team »)'); }

// ============ 06 CLOSING ET RÉGLEMENTATION ============
await divider(5);
{ const s = content(5, 'Closing visé à l’été 2027, sous conditions');
  const tl = [['Déc. – janv.', 'Approche, NDA, LOI'], ['Févr. – mars', 'Due diligence'], ['Mars – juil.', 'Conseil de la Concurrence'], ['Juil. – août', 'Assemblées et closing'], ['Sept. – déc.', 'Intégration']];
  A_(0); rect(s, 1.3, 2.38, 10.7, 0.08, LINE);
  tl.forEach(([d, t], i) => { const x = 0.6 + i * 2.45; A_(1 + i);
    s.addShape(pres.shapes.OVAL, { x: x + 0.83, y: 2.2, w: 0.44, h: 0.44, fill: { color: [NAVY, CYAN, RED, SLATE, NAVY][i] }, line: { color: WHITE, width: 2 } });
    txt(s, d, { x, y: 2.8, w: 2.1, h: 0.4, fontSize: 15, bold: true, color: [NAVY, CYAN, RED, SLATE, NAVY][i], align: 'center' });
    txt(s, t, { x, y: 3.2, w: 2.1, h: 0.6, fontSize: 13, color: GREY, align: 'center' }); });
  const cs = ['Autorisation du Conseil de la Concurrence', 'Accord des constructeurs (HP, Lenovo, Microsoft)', 'Engagement du fondateur de Disty', 'Rapport du commissaire à la fusion'];
  A_(6); txt(s, 'CONDITIONS SUSPENSIVES', { x: 0.5, y: 4.05, w: 6, h: 0.35, fontSize: 12, bold: true, color: RED, charSpacing: 2 });
  cs.forEach((t, i) => { const x = 0.5 + i * 3.1;
    card(s, x, 4.45, 2.95, 0.95);
    txt(s, t, { x: x + 0.2, y: 4.45, w: 2.55, h: 0.95, fontSize: 13, bold: true, color: i === 0 ? RED : INK, valign: 'middle' }); });
  await why(s, 'La notification est obligatoire : le chiffre d’affaires cumulé au Maroc (≈ 2,2 Md DH) dépasse le seuil de 400 MDH.');
  await calc(s, 'Décret 2-23-273 : CA mondial cumulé > 1,2 Md DH (ici 2,7) ou CA Maroc > 400 MDH avec deux parties > 50 MDH  ·  Examen : 60 jours, puis 90 jours'); }

// ============ 07 INTÉGRATION ============
await divider(6);
{ const s = content(6, 'Intégrer les coulisses, garder deux vitrines');
  const colsI = [[FA.FaGears, 'Mis en commun', ['Logistique', 'Systèmes d’information', 'Trésorerie et achats'], NAVY], [FA.FaStore, 'Reste séparé', ['Marque Disty', 'Équipes commerciales', 'Relations avec les constructeurs'], RED]];
  for (let i = 0; i < 2; i++) { const x = 0.5 + i * 4.18, c = colsI[i]; A_(i);
    rect(s, x, 1.95, 3.97, 3.45, c[3]);
    s.addImage({ data: await icon(c[0]), x: x + 0.3, y: 2.15, w: 0.6, h: 0.6 });
    txt(s, c[1], { x: x + 1.1, y: 2.15, w: 2.7, h: 0.6, fontSize: 20, bold: true, color: WHITE, valign: 'middle' });
    txt(s, c[2].map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < 2 } })), { x: x + 0.35, y: 3.1, w: 3.4, h: 2.0, fontSize: 16, color: WHITE, paraSpaceAfter: 8 }); }
  A_(2); card(s, 8.86, 1.95, 3.97, 3.45);
  txt(s, 'INDICATEURS SUIVIS', { x: 9.1, y: 2.1, w: 3.5, h: 0.4, fontSize: 12, bold: true, color: RED, charSpacing: 2 });
  [['≥ 5 MDH', 'de synergies par an'], ['≥ 97 %', 'du CA de Disty conservé'], ['< 2,5 fois', 'dette nette / EBITDA']].forEach(([b, l], i) => { txt(s, b, { x: 9.1, y: 2.55 + i * 0.92, w: 3.5, h: 0.5, fontSize: 22, bold: true, color: [CYAN, NAVY, SLATE][i] }); txt(s, l, { x: 9.1, y: 3.02 + i * 0.92, w: 3.5, h: 0.35, fontSize: 13, color: GREY }); });
  await why(s, 'Garder deux marques rassure les constructeurs, qui veulent deux distributeurs, et le Conseil de la Concurrence.');
  await calc(s, 'Plan des 100 jours : garder les 15 personnes clés, rencontrer chaque constructeur, logistique commune, un seul système informatique'); }

{ const s = content(6, 'Éviter les causes classiques d’échec');
  A_(0); card(s, 0.5, 1.95, 12.33, 3.45);
  const rk = [['Le Conseil de la Concurrence impose des conditions', 'Élevé', 'Proposer d’emblée deux réseaux commerciaux distincts'], ['Un constructeur refuse un distributeur unique', 'Moyen', 'Accord préalable des constructeurs (condition suspensive)'], ['Le fondateur et les commerciaux partent', 'Moyen', 'Conservation des actions, rôle de direction, non-concurrence'], ['Les synergies sont surestimées', 'Faible', 'Chiffrage prudent : la fusion reste neutre sans synergies']];
  [['Risque', 0.8, 4.6], ['Niveau', 5.5, 1.3], ['Parade', 7.0, 5.6]].forEach(([h, x, w]) => txt(s, h, { x, y: 2.05, w, h: 0.45, fontSize: 13, bold: true, color: GREY, valign: 'middle', align: h === 'Niveau' ? 'center' : 'left' }));
  rk.forEach((r, i) => { const y = 2.6 + i * 0.68; A_(1 + i);
    txt(s, r[0], { x: 0.8, y, w: 4.6, h: 0.55, fontSize: 14, bold: true, valign: 'middle' });
    txt(s, r[1], { x: 5.5, y, w: 1.3, h: 0.55, fontSize: 14, bold: true, color: r[1] === 'Élevé' ? RED : (r[1] === 'Moyen' ? 'C77700' : GREEN), align: 'center', valign: 'middle' });
    txt(s, r[2], { x: 7.0, y, w: 5.6, h: 0.55, fontSize: 14, valign: 'middle' }); });
  await why(s, 'Environ 70 % des fusions échouent, surtout à cause de la culture, de synergies surestimées ou d’une intégration ratée.');
  await calc(s, 'Sans synergies, la fusion en actions reste neutre (≈ 0 MDH) ; le rachat en cash détruirait alors 167 MDH (399 − 232)'); }

// ============ 08 DÉCISION ============
await divider(7);
{ const s = content(7, 'La fusion en actions obtient le meilleur score');
  A_(0); card(s, 0.5, 1.95, 12.33, 3.45);
  const SC = [['Création de valeur', 0.30, [3, 1, 2, 4]], ['Rapidité', 0.20, [1, 5, 4, 4]], ['Solidité financière', 0.20, [4, 1, 3, 5]], ['Exécution', 0.15, [3, 3, 3, 3]], ['Risque réglementaire', 0.15, [5, 2, 2, 2]]];
  const tot = [0, 1, 2, 3].map(j => SC.reduce((a, r) => a + r[1] * r[2][j], 0));
  const sc = ['Croissance interne', 'Cash', 'Mixte', 'Fusion en actions'], xs = [4.6, 6.6, 8.6, 10.6];
  rect(s, 10.5, 2.0, 2.15, 3.35, RED2);
  sc.forEach((t, j) => txt(s, t, { x: xs[j] - 0.1, y: 2.05, w: 2.0, h: 0.45, fontSize: 13, bold: true, color: j === 3 ? RED : GREY, align: 'center', valign: 'middle' }));
  A_(1); SC.forEach(([l, w, v], i) => { const y = 2.55 + i * 0.44;
    txt(s, l + '  (' + Math.round(w * 100) + ' %)', { x: 0.8, y, w: 3.7, h: 0.4, fontSize: 14, valign: 'middle' });
    v.forEach((n, j) => txt(s, String(n), { x: xs[j] - 0.1, y, w: 2.0, h: 0.4, fontSize: 16, bold: j === 3, color: j === 3 ? RED : INK, align: 'center', valign: 'middle' })); });
  A_(2); rect(s, 0.8, 4.78, 11.7, 0.03, LINE);
  txt(s, 'Score pondéré (sur 5)', { x: 0.8, y: 4.85, w: 3.7, h: 0.45, fontSize: 15, bold: true, valign: 'middle' });
  tot.forEach((t, j) => txt(s, f(t, 2), { x: xs[j] - 0.1, y: 4.85, w: 2.0, h: 0.45, fontSize: 22, bold: true, color: j === 3 ? RED : INK, align: 'center', valign: 'middle' }));
  await why(s, 'C’est la seule option qui crée de la valeur tout en gardant une dette faible ; la croissance interne est sûre mais trop lente.');
  await calc(s, 'Score = somme (poids × note sur 5)  ·  Fusion = 0,30 × 4 + 0,20 × 4 + 0,20 × 5 + 0,15 × 3 + 0,15 × 2 = 3,75'); }

{ const s = newSlide(); s.background = { color: BG };
  A_(0); rect(s, 0, 0, 5.1, 7.5, RED);
  txt(s, 'NOTRE', { x: 0.6, y: 2.2, w: 4.2, h: 0.7, fontSize: 30, bold: true, color: WHITE, charSpacing: 3 });
  txt(s, 'RECOMMAN-\nDATION', { x: 0.6, y: 2.85, w: 4.4, h: 1.9, fontSize: 40, bold: true, color: WHITE });
  s.addImage({ path: A('logo_white.png'), x: 0.6, y: 6.3, w: 2.0, h: 2.0 * 245 / 875 });
  const recs = [[FA.FaCodeMerge, 'Fusionner Disty en actions', 'Parité 10 : 19 · +50 MDH de valeur · dette 1,8 fois l’EBITDA', NAVY], [FA.FaBan, 'Ne pas racheter en cash', 'Au-delà de 296 DH par action, l’opération détruit de la valeur', RED], [FA.FaEarthAfrica, 'Continuer à grandir en Afrique', 'La croissance interne complète la fusion', CYAN], [FA.FaShieldHalved, 'Sous trois conditions', 'Conseil de la Concurrence · constructeurs · fondateur de Disty', SLATE]];
  for (let i = 0; i < 4; i++) { const y = 0.8 + i * 1.42; A_(1 + i);
    card(s, 5.6, y, 7.23, 1.22);
    await badge(s, recs[i][0], 5.85, y + 0.24, 0.74, recs[i][3]);
    txt(s, recs[i][1], { x: 6.85, y: y + 0.17, w: 5.8, h: 0.5, fontSize: 19, bold: true, color: recs[i][3] });
    txt(s, recs[i][2], { x: 6.85, y: y + 0.65, w: 5.8, h: 0.42, fontSize: 14, color: GREY }); }
  A_(5); txt(s, 'Une bonne cible ne fait pas forcément une bonne opération : c’est le mode de paiement qui décide de la valeur créée.', { x: 5.6, y: 6.55, w: 7.23, h: 0.6, fontSize: 14, bold: true, italic: true, color: NAVY });
  CUR = -1; num(s); }

// ============ SOURCES ============
{ const s = newSlide(); s.background = { color: BG };
  rect(s, 0.5, 0.45, 3.3, 1.0, RED);
  txt(s, 'SOURCES', { x: 0.5, y: 0.45, w: 3.3, h: 1.0, fontSize: 24, bold: true, color: WHITE, align: 'center', valign: 'middle', charSpacing: 3 });
  const cols = [['Sociétés', ['Disway : rapports financiers annuels 2023 et 2025, communiqués 2024-2026 (AMMC, Boursenews)', 'Disty Technologies : communiqués 2023-2025 et S1 2026, prospectus d’introduction en bourse 2022 (AMMC)', 'Bourse de Casablanca, Casabourse, Zonebourse : cours, actionnariat']],
    ['Marché', ['Bank Al-Maghrib : taux des bons du Trésor et taux débiteurs (2026)', 'Attijari Global Research : prime de risque (2025)', 'Damodaran : bêtas sectoriels (2026)', 'Multiples des distributeurs IT : TD Synnex, Arrow, Ingram Micro, ALSO, Esprinet']],
    ['Réglementation', ['Loi 104-12 modifiée par la loi 40-21, décret 2-23-273 (Conseil de la Concurrence)', 'Loi 26-03 relative aux offres publiques (AMMC)', 'Hypothèses du cabinet : business plan, synergies, calendrier (rapport, annexe A)']]];
  cols.forEach(([t, items], i) => { const x = 0.5 + i * 4.18; A_(i);
    card(s, x, 1.9, 3.97, 4.9);
    txt(s, t, { x: x + 0.3, y: 2.1, w: 3.4, h: 0.45, fontSize: 18, bold: true, color: [RED, NAVY, CYAN][i] });
    txt(s, items.map((it, j) => ({ text: it, options: { bullet: true, breakLine: j < items.length - 1 } })), { x: x + 0.3, y: 2.7, w: 3.4, h: 3.9, fontSize: 13, paraSpaceAfter: 8 }); });
  CUR = -1; mini(s); num(s); }

await pres.writeFile({ fileName: path.join(__dirname, '..', 'Presentation_Disway_Disty.pptx') });
console.log('ok', N);
})();
