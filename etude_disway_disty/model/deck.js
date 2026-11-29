// PowerPoint v3 – charte Disway (bleu nuit, cyan, rouge) + structure inspirée du modèle « agence »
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
function wrap(s) { for (const m of ['addShape', 'addText', 'addImage', 'addChart']) { const o = s[m].bind(s); s[m] = (a, b, c) => { const opt = m === 'addChart' ? c : (m === 'addImage' ? a : b); if (CUR >= 0 && opt) opt.objectName = `a${CUR}_${++OBJ}`; return o(a, b, c); }; } return s; }
const txt = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, fontFace: F, color: INK, valign: 'top', ...o });
function logo(s, dark, x, y, h) { s.addImage({ path: A(dark ? 'logo_white.png' : 'logo_dark.png'), x, y, w: h * LOGO_W.w / LOGO_W.h, h }); }
function tracker(s, idx) {
  const w = 1.0, g = 0.06, x0 = 13.333 - 0.55 - STEPS.length * (w + g) + g;
  STEPS.forEach((t, i) => { const on = i === idx;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x0 + i * (w + g), y: 0.36, w, h: 0.3, rectRadius: 0.15, fill: { color: on ? RED : 'E6EBF2' }, line: { color: on ? RED : 'E6EBF2' } });
    txt(s, t, { x: x0 + i * (w + g), y: 0.36, w, h: 0.3, fontSize: 9, bold: on, color: on ? WHITE : MUTED, align: 'center', valign: 'middle' }); });
}
function content({ kicker, title, step, src }) {
  const s = (CUR = -1, wrap(pres.addSlide())); N++; s.background = { color: BG };
  if (step !== undefined) tracker(s, step);
  txt(s, kicker.toUpperCase(), { x: 0.6, y: 0.34, w: 5.6, h: 0.34, fontSize: 11, bold: true, color: BLUE, charSpacing: 3, valign: 'middle' });
  txt(s, title, { x: 0.6, y: 0.76, w: 12.1, h: 0.85, fontSize: 29, bold: true, color: NAVY, valign: 'middle' });
  logo(s, false, 0.6, 7.0, 0.27);
  if (src) txt(s, src, { x: 1.75, y: 7.02, w: 10.3, h: 0.27, fontSize: 9, color: MUTED, valign: 'middle' });
  txt(s, String(N).padStart(2, '0'), { x: 12.25, y: 7.0, w: 0.55, h: 0.3, fontSize: 10, bold: true, color: MUTED, align: 'right', valign: 'middle' });
  return s;
}
function dark() { const s = (CUR = -1, wrap(pres.addSlide())); N++; s.background = { path: A('circuit.png') }; return s; }
function card(s, x, y, w, h, fill = WHITE) { s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: fill }, line: { color: fill }, shadow: fill === WHITE ? SH() : undefined }); }
async function badge(s, Comp, x, y, d, bg) { s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg } }); s.addImage({ data: await icon(Comp), x: x + d * 0.25, y: y + d * 0.25, w: d * 0.5, h: d * 0.5 }); }
async function divider(num, title, sub, Comp, notes) {
  const s = dark();
  A_(0); s.addShape(pres.shapes.OVAL, { x: 1.0, y: 2.25, w: 1.6, h: 1.6, fill: { color: NAVY, transparency: 100 }, line: { color: WHITE, width: 2.5 } });
  s.addImage({ data: await icon(Comp), x: 1.45, y: 2.7, w: 0.7, h: 0.7 });
  A_(1); txt(s, num, { x: 3.0, y: 2.05, w: 3, h: 0.6, fontSize: 22, bold: true, color: BLUE });
  txt(s, title.toUpperCase(), { x: 3.0, y: 2.6, w: 9.5, h: 1.0, fontSize: 44, bold: true, color: WHITE, valign: 'middle' });
  A_(2); txt(s, sub, { x: 3.0, y: 3.6, w: 9, h: 0.5, fontSize: 17, color: SOFT });
  [BLUE, RED, WHITE].forEach((c, i) => s.addShape(i === 1 ? pres.shapes.RECTANGLE : pres.shapes.OVAL, { x: 3.05 + i * 0.32, y: 4.35, w: 0.18, h: 0.18, fill: { color: c }, line: { color: c } }));
  CUR = -1; logo(s, true, 0.6, 6.85, 0.36);
  txt(s, String(N).padStart(2, '0'), { x: 12.25, y: 7.0, w: 0.55, h: 0.3, fontSize: 10, bold: true, color: SOFT, align: 'right' });
  s.addNotes(notes);
}
const CH = { catAxisLabelColor: MUTED, valAxisLabelColor: MUTED, catAxisLabelFontFace: F, valAxisLabelFontFace: F, dataLabelFontFace: F, catAxisLabelFontSize: 11, dataLabelFontSize: 11, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, catAxisLineShow: false, valAxisHidden: true, dataLabelColor: INK };

(async () => {
// ===== 01 COUVERTURE =====
{ const s = dark();
  logo(s, true, 0.7, 0.6, 0.55);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 1.75, w: 4.6, h: 0.42, rectRadius: 0.21, fill: { color: NAVY, transparency: 100 }, line: { color: SOFT, width: 1 } });
  txt(s, 'ENCG CASABLANCA · OPTION CAC · FUSIONS & ACQUISITIONS', { x: 0.7, y: 1.75, w: 4.6, h: 0.42, fontSize: 10.5, bold: true, color: SOFT, align: 'center', valign: 'middle', charSpacing: 1 });
  A_(0); txt(s, 'CROÎTRE SEUL, ACHETER OU FUSIONNER ?', { x: 0.7, y: 2.45, w: 7.6, h: 1.9, fontSize: 44, bold: true, color: WHITE, valign: 'middle' });
  A_(1); txt(s, [{ text: 'Disway × Disty Technologies', options: { bold: true, color: BLUE, breakLine: true } }, { text: 'Étude stratégique de croissance interne ou externe', options: { color: SOFT } }], { x: 0.7, y: 4.45, w: 7.5, h: 0.9, fontSize: 19 });
  A_(2); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 5.65, w: 3.3, h: 0.5, rectRadius: 0.25, fill: { color: RED }, line: { color: RED } });
  txt(s, 'Données au 29 novembre 2026', { x: 0.7, y: 5.65, w: 3.3, h: 0.5, fontSize: 12.5, bold: true, color: WHITE, align: 'center', valign: 'middle' });
  txt(s, 'Cabinet de conseil en stratégie & finance · Présenté par : ……………………', { x: 0.7, y: 6.7, w: 8, h: 0.35, fontSize: 12, color: SOFT });
  s.addNotes('[0:25] Bonjour à tous. Nous jouons le rôle d’un cabinet de conseil mandaté par Disway, le premier distributeur informatique du Maroc. Sa question : faut-il grandir seul, acheter un concurrent ou fusionner avec lui ? Nous avons appliqué le processus du cours à un cas réel, un rapprochement avec Disty Technologies, et la réponse n’est pas celle qu’on attend.'); }

// ===== 02 SOMMAIRE (grille d'icônes) =====
{ const s = (CUR = -1, wrap(pres.addSlide())); N++; s.background = { color: BG };
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 2.15, w: 13.333, h: 4.2, fill: { color: NAVY }, line: { color: NAVY } });
  txt(s, 'SOMMAIRE', { x: 0.6, y: 0.5, w: 6, h: 0.35, fontSize: 11, bold: true, color: BLUE, charSpacing: 3 });
  txt(s, 'Six étapes, dans l’ordre du processus du cours', { x: 0.6, y: 0.9, w: 12, h: 0.8, fontSize: 29, bold: true, color: NAVY, valign: 'middle' });
  const items = [[FA.FaChessKnight, 'Planification stratégique', 'Diagnostic et objectifs'], [FA.FaBullseye, 'Recherche de cibles', 'Filtre et synergies'], [FA.FaCalculator, 'Évaluation', 'ANCC · VR · DCF · goodwill · multiples'], [FA.FaScaleBalanced, 'Structuration', 'Mode de paiement et parité'], [FA.FaHandshake, 'Approche et closing', 'DD, négociation, réglementation'], [FA.FaPuzzlePiece, 'Intégration', '100 jours, synergies, décision']];
  for (let i = 0; i < 6; i++) { const x = 0.6 + i * 2.05, y = 2.55; A_(i);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 1.9, h: 3.4, rectRadius: 0.08, fill: { color: WHITE }, line: { color: WHITE }, shadow: SH() });
    txt(s, '0' + (i + 1), { x: x + 0.2, y: y + 0.2, w: 1.0, h: 0.4, fontSize: 16, bold: true, color: i % 2 ? RED : BLUE });
    await badge(s, items[i][0], x + 0.55, y + 0.75, 0.8, i % 2 ? RED : NAVY2);
    txt(s, items[i][1], { x: x + 0.12, y: y + 1.75, w: 1.66, h: 0.7, fontSize: 14, bold: true, color: NAVY, align: 'center', valign: 'middle' });
    txt(s, items[i][2], { x: x + 0.12, y: y + 2.45, w: 1.66, h: 0.8, fontSize: 11, color: MUTED, align: 'center' }); }
  CUR = -1; logo(s, false, 0.6, 7.0, 0.27); txt(s, '02', { x: 12.25, y: 7.0, w: 0.55, h: 0.3, fontSize: 10, bold: true, color: MUTED, align: 'right' });
  s.addNotes('[0:20] Notre présentation suit les six étapes du processus du cours, sans en ajouter : planification stratégique, recherche de cibles, évaluation avec les cinq méthodes, structuration, approche et closing, puis intégration. Le bandeau en haut de chaque diapositive indique l’étape en cours.'); }

// ===== 03 EXECUTIVE SUMMARY =====
{ const s = content({ kicker: 'Synthèse', title: 'La réponse en 30 secondes : la bonne cible, payée en actions', src: 'Chiffres issus du rapport (parties 4 et 5) ; valeurs par action et valeur créée calculées par le cabinet à partir des comptes 2025.' });
  const k = [[FA.FaMagnifyingGlassDollar, f(dcf.par_action, 0) + ' DH', 'Valeur de Disty (DCF)', 'contre un cours de 350 DH', NAVY2], [FA.FaMoneyBillWave, f(cr['Numéraire 400 DH'].gain, 0) + ' MDH', 'Rachat en cash à 400 DH', 'détruit de la valeur', RED], [FA.FaArrowRightArrowLeft, '+' + f(cr['Échange (parité retenue)'].gain, 0) + ' MDH', 'Fusion en actions', 'crée de la valeur', BLUE], [FA.FaCodeMerge, '10 : 19', 'Parité d’échange', 'actions Disway : actions Disty', MID]];
  for (let i = 0; i < 4; i++) { const x = 0.6 + i * 3.08; A_(i);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.95, w: 2.9, h: 1.45, rectRadius: 0.1, fill: { color: k[i][4] }, line: { color: k[i][4] } });
    s.addImage({ data: await icon(k[i][0]), x: x + 1.12, y: 2.3, w: 0.65, h: 0.65 });
    card(s, x, 3.25, 2.9, 2.35);
    txt(s, k[i][1], { x: x + 0.2, y: 3.45, w: 2.5, h: 0.8, fontSize: 34, bold: true, color: k[i][4] === MID ? MID : k[i][4], align: 'center', valign: 'middle' });
    txt(s, k[i][2], { x: x + 0.2, y: 4.3, w: 2.5, h: 0.4, fontSize: 14, bold: true, align: 'center' });
    txt(s, k[i][3], { x: x + 0.2, y: 4.72, w: 2.5, h: 0.4, fontSize: 12.5, color: MUTED, align: 'center' }); }
  A_(4); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 5.9, w: 12.13, h: 0.8, rectRadius: 0.4, fill: { color: SKY }, line: { color: SKY } });
  txt(s, [{ text: 'Recommandation : ', options: { bold: true, color: RED } }, { text: 'fusion-absorption de Disty par Disway, payée en actions, sous trois conditions (Conseil de la Concurrence, constructeurs, fondateur).', options: { color: NAVY } }], { x: 0.9, y: 5.9, w: 11.6, h: 0.8, fontSize: 15, valign: 'middle', align: 'center' });
  s.addNotes('[0:40] Voici la conclusion d’entrée, avant de la démontrer. Disty vaut 232 dirhams par action en DCF, mais elle cote 350. La racheter en cash avec une prime détruirait 103 millions de valeur. La fusionner en actions en crée au contraire 50 millions, avec une parité de 10 actions Disway pour 19 actions Disty. C’est notre recommandation, sous trois conditions.'); }

// ===== 04 DIVIDER =====
await divider('01', 'Analyse stratégique', 'Le client, ses objectifs, les options de croissance et la cible', FA.FaChessKnight, '[0:05] Première partie : l’analyse stratégique.');

// ===== 05 DIAGNOSTIC =====
{ const s = content({ kicker: 'Étape 1 · Planification stratégique', title: 'Disway grandit hors du Maroc… et recule chez lui', step: 0, src: 'Sources : Disway, RFA 2025 ; Boursenews ; Infomédiaire. International = CA consolidé − CA Disway Maroc (calcul du cabinet). Objectifs : hypothèses de mission (H).' });
  A_(0); card(s, 0.6, 1.85, 5.4, 4.95);
  txt(s, 'Chiffre d’affaires (MDH)', { x: 0.9, y: 2.0, w: 5, h: 0.4, fontSize: 14, bold: true, color: NAVY });
  s.addChart(pres.charts.BAR, [{ name: 'Maroc', labels: ['2024', '2025'], values: [1601, 1579] }, { name: 'International', labels: ['2024', '2025'], values: [W.ca24 - 1601, W.ca25 - 1579] }],
    { x: 0.8, y: 2.35, w: 5.0, h: 4.3, barDir: 'col', barGrouping: 'stacked', chartColors: [NAVY, BLUE], showValue: true, dataLabelPosition: 'ctr', dataLabelFontSize: 13, dataLabelFontBold: true, showLegend: true, legendPos: 'b', legendFontSize: 12, legendFontFace: F, barGapWidthPct: 70, ...CH, dataLabelColor: WHITE, dataLabelFormatCode: '0' });
  A_(1); const st = [[FA.FaArrowTrendDown, '−1,4 %', 'CA Maroc 2025', '−7 % au S1 2026', RED], [FA.FaEarthAfrica, '+63 %', 'CA international', '24 % du total', BLUE], [FA.FaPercent, pc(W.rex25 / W.ca25), 'Marge d’exploitation', '6,7 % en 2023', AMBER], [FA.FaHandHoldingDollar, '98 %', 'Résultat distribué', 'peu de cash disponible', NAVY2]];
  for (let i = 0; i < 4; i++) { const x = 6.3 + (i % 2) * 3.23, y = 1.85 + Math.floor(i / 2) * 1.5;
    card(s, x, y, 3.1, 1.35); await badge(s, st[i][0], x + 0.2, y + 0.33, 0.68, st[i][4]);
    txt(s, st[i][1], { x: x + 1.05, y: y + 0.12, w: 1.95, h: 0.6, fontSize: 26, bold: true, color: st[i][4] === AMBER ? 'C27C0E' : st[i][4], valign: 'middle' });
    txt(s, st[i][2], { x: x + 1.05, y: y + 0.72, w: 1.95, h: 0.3, fontSize: 12, bold: true });
    txt(s, st[i][3], { x: x + 1.05, y: y + 0.99, w: 1.95, h: 0.3, fontSize: 11, color: MUTED }); }
  A_(2); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.3, y: 4.95, w: 6.43, h: 1.85, rectRadius: 0.1, fill: { color: NAVY }, line: { color: NAVY } });
  txt(s, 'OBJECTIFS DU CLIENT', { x: 6.55, y: 5.08, w: 5.9, h: 0.3, fontSize: 11, bold: true, color: BLUE, charSpacing: 2 });
  txt(s, [{ text: 'O1  Relancer le Maroc : CA Maroc ≥ 2,2 Md DH en 2028', options: { breakLine: true } }, { text: 'O2  ≈ 3 Md DH de CA groupe   ·   O3  Enrichir les marques', options: { breakLine: true } }, { text: 'O4  Dette nette / EBITDA < 2,5x   ·   O5  Créer de la valeur' }], { x: 6.55, y: 5.42, w: 6.05, h: 1.3, fontSize: 13.5, color: WHITE, paraSpaceAfter: 4 });
  s.addNotes('[0:45] Premier temps du processus : la planification stratégique. Disway a dépassé 2 milliards de chiffre d’affaires, mais le Maroc, en bleu foncé, recule, et toute la croissance vient de l’international. La marge baisse, et Disway distribue 98 % de son résultat, ce qui lui laisse peu de cash pour une acquisition. Nous en tirons cinq objectifs. Le premier est de relancer le Maroc sans dépasser 2,5 fois l’EBITDA de dette.'); }

// ===== 06 OPTIONS & FILTRE =====
{ const s = content({ kicker: 'Étapes 1-2 · Options et cibles', title: 'Grandir seul coûte du temps : Disty sort du filtre', step: 1, src: 'Calculs du cabinet : capitaux employés de Disway = 43 % du CA. Cibles : communiqués 2025 (Boursenews, Medias24).' });
  A_(0); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.85, w: 4.55, h: 4.95, rectRadius: 0.1, fill: { color: NAVY }, line: { color: NAVY } });
  await badge(s, FA.FaHourglassHalf, 0.9, 2.1, 0.62, RED);
  txt(s, 'CROISSANCE INTERNE', { x: 1.7, y: 2.22, w: 3.3, h: 0.4, fontSize: 13, bold: true, color: WHITE, charSpacing: 2 });
  txt(s, 'Pour ajouter +638 MDH de CA (la taille de Disty) :', { x: 0.9, y: 2.95, w: 4.0, h: 0.6, fontSize: 13, color: SOFT });
  txt(s, f(R.interne.besoin, 0) + ' MDH', { x: 0.9, y: 3.55, w: 4, h: 0.8, fontSize: 40, bold: true, color: BLUE });
  txt(s, 'de BFR à financer', { x: 0.9, y: 4.3, w: 4, h: 0.35, fontSize: 13, color: SOFT });
  txt(s, f(R.interne.annees_9pct, 1) + ' – ' + f(R.interne.annees_5pct, 1) + ' ans', { x: 0.9, y: 4.85, w: 4, h: 0.8, fontSize: 40, bold: true, color: BLUE });
  txt(s, 'à 9 % ou 5 % de croissance par an, pendant que Disty continue de grandir', { x: 0.9, y: 5.6, w: 3.95, h: 0.7, fontSize: 13, color: SOFT });
  const fun = [['4 cibles étudiées', 'Disty · Microdata · distributeur ouest-africain · éditeurs', 7.15, NAVY2], ['Même métier ?', 'Les éditeurs (S2M, M2M, Involys) sont écartés', 6.55, MID], ['Pas de conflit de canal ?', 'Microdata, client des distributeurs, est écarté', 5.95, '3C86C9'], ['Données vérifiables ?', 'La cible ouest-africaine (non cotée) est écartée', 5.35, BLUE]];
  fun.forEach(([t, d, w, c], i) => { const x = 5.5 + (7.15 - w) / 2, y = 1.85 + i * 0.98; A_(1 + i);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.86, rectRadius: 0.1, fill: { color: c }, line: { color: c } });
    txt(s, t, { x: x + 0.25, y: y + 0.08, w: w - 0.5, h: 0.35, fontSize: 14, bold: true, color: WHITE, align: 'center' });
    txt(s, d, { x: x + 0.25, y: y + 0.44, w: w - 0.5, h: 0.35, fontSize: 11.5, color: 'EAF2FB', align: 'center' }); });
  A_(5); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.0, y: 5.85, w: 4.15, h: 0.95, rectRadius: 0.47, fill: { color: RED }, line: { color: RED }, shadow: SH() });
  txt(s, 'Cible retenue : DISTY TECHNOLOGIES', { x: 7.0, y: 5.85, w: 4.15, h: 0.95, fontSize: 16, bold: true, color: WHITE, align: 'center', valign: 'middle' });
  s.addNotes('[0:40] Avant d’acheter, il faut chiffrer l’alternative. Pour ajouter seul l’équivalent de Disty, Disway devrait financer environ 275 millions de BFR et attendre trois à cinq ans et demi. Nous avons ensuite passé quatre cibles au filtre. Les éditeurs exercent un autre métier, Microdata est un client des distributeurs, et la cible africaine ne publie aucune donnée. Il reste Disty Technologies.'); }

// ===== 07 DISTY & SYNERGIES (roue) =====
{ const s = content({ kicker: 'Étape 2 · Cible et synergies', title: 'Disty court plus vite ; ensemble, ≈ 6,5 MDH de gains par an', step: 1, src: 'Sources : Disty, communiqués 2025 et S1 2026 ; BAM (taux débiteurs T3 2026). Synergies : hypothèses prudentes (H), régime de croisière, avant impôt.' });
  const cmp = [['Croissance du CA 2025', '+9,0 %', '+16,5 %'], ['Rentabilité des capitaux propres', pc(W.rn25 / W.cp25), pc(D.rn25 / D.cp25)], ['Marge d’EBITDA', '≈5,8 %', pc(D.ebitda25 / D.ca25)], ['Effectif', '≈230', '≈70']];
  A_(0); card(s, 0.6, 1.85, 5.0, 4.95);
  txt(s, 'Disway', { x: 2.95, y: 2.0, w: 1.3, h: 0.4, fontSize: 13, bold: true, color: NAVY, align: 'center' });
  txt(s, 'Disty', { x: 4.2, y: 2.0, w: 1.3, h: 0.4, fontSize: 13, bold: true, color: RED, align: 'center' });
  cmp.forEach(([l, a, b], i) => { const y = 2.5 + i * 0.72;
    s.addShape(pres.shapes.LINE, { x: 0.85, y: y - 0.05, w: 4.5, h: 0, line: { color: LINE, width: 0.75 } });
    txt(s, l, { x: 0.85, y, w: 2.1, h: 0.6, fontSize: 12.5, valign: 'middle' });
    txt(s, a, { x: 2.95, y, w: 1.3, h: 0.6, fontSize: 17, bold: true, color: NAVY, align: 'center', valign: 'middle' });
    txt(s, b, { x: 4.2, y, w: 1.3, h: 0.6, fontSize: 17, bold: true, color: RED, align: 'center', valign: 'middle' }); });
  txt(s, 'Marques complémentaires : Asus, Acer, Canon, NVIDIA, Aruba. Point faible : un BFR lourd (dette nette de 86 à 154 MDH au S1 2026).', { x: 0.85, y: 5.5, w: 4.55, h: 1.1, fontSize: 12, color: MUTED });
  // roue des synergies
  A_(1); card(s, 5.9, 1.85, 6.83, 4.95);
  const r4 = syn.rows[4];
  const fam = [['Opérationnelles', 'Achats + logistique', r4.achats + r4.logistique, NAVY2, FA.FaTruckFast], ['Organisationnelles', 'Fonctions support', r4.structure, BLUE, FA.FaSitemap], ['Financières', 'Taux du BFR (+16,5 MDH de cash une fois)', r4.financieres, MID, FA.FaPiggyBank], ['Commerciales', 'Afrique +0,9 · dyssynergies −1,7', r4.revenus + r4.dyssyn, RED, FA.FaStore]];
  const cx = 7.95, cy = 4.3, Rr = 1.75;
  for (let i = 0; i < 4; i++) {
    s.addShape(pres.shapes.BLOCK_ARC, { x: cx - Rr, y: cy - Rr, w: 2 * Rr, h: 2 * Rr, angleRange: [(i * 90 + 272) % 360, (i * 90 + 358) % 360], arcThicknessRatio: 0.42, fill: { color: fam[i][3] }, line: { color: fam[i][3] } });
    const ang = (i * 90 + 45 - 90) * Math.PI / 180, rr = Rr * 0.79;
    s.addImage({ data: await icon(fam[i][4]), x: cx + rr * Math.cos(ang) - 0.22, y: cy + rr * Math.sin(ang) - 0.22, w: 0.44, h: 0.44 });
  }
  s.addShape(pres.shapes.OVAL, { x: cx - 0.95, y: cy - 0.95, w: 1.9, h: 1.9, fill: { color: WHITE }, line: { color: WHITE } });
  txt(s, f(syn.total, 0), { x: cx - 0.9, y: cy - 0.55, w: 1.8, h: 0.6, fontSize: 30, bold: true, color: NAVY, align: 'center', valign: 'middle' });
  txt(s, 'MDH de valeur actualisée', { x: cx - 0.85, y: cy + 0.05, w: 1.7, h: 0.5, fontSize: 10.5, color: MUTED, align: 'center' });
  A_(2); fam.forEach(([t, d, v, c], i) => { const y = 2.15 + i * 1.12;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.05, y, w: 0.12, h: 0.9, rectRadius: 0.05, fill: { color: c }, line: { color: c } });
    txt(s, t, { x: 10.3, y, w: 2.3, h: 0.3, fontSize: 13, bold: true, color: c });
    txt(s, (v >= 0 ? '+' : '') + f(v, 1) + ' MDH/an', { x: 10.3, y: y + 0.28, w: 2.3, h: 0.32, fontSize: 15, bold: true });
    txt(s, d, { x: 10.3, y: y + 0.6, w: 2.35, h: 0.32, fontSize: 9.5, color: MUTED }); });
  s.addNotes('[0:45] Disty croît presque deux fois plus vite que Disway et rentabilise mieux ses capitaux propres. Ses marques complètent celles de Disway : Asus, Acer, Canon, NVIDIA. La roue présente les quatre familles de synergies du cours. Les plus importantes sont opérationnelles : achats et logistique. Les synergies commerciales sont presque nulles, car nous avons intégré le risque que les constructeurs refusent de dépendre d’un seul distributeur. Au total, environ 6,5 millions par an, soit 64 millions de valeur actualisée.'); }

// ===== 08 DIVIDER =====
await divider('02', 'Évaluation', 'Les cinq méthodes du cours, et pourquoi nous retenons le DCF', FA.FaCalculator, '[0:05] Deuxième partie : l’évaluation de la cible.');

// ===== 09 FOOTBALL FIELD =====
{ const s = content({ kicker: 'Étape 3 · Les 5 méthodes du cours', title: 'Toutes les méthodes placent Disty sous son cours de bourse', step: 2, src: 'Ke = 3,71 % (BDT 10 ans) + 0,767 × 6,7 % (prime AGR) + 2 % (taille, H) = 10,85 % ; CMPC 9,50 % ; g = 2 %. Multiples : panel de 6 distributeurs IT (médiane 9,4x).' });
  A_(0); card(s, 0.6, 1.85, 12.13, 4.95);
  const X0 = 3.6, X1 = 12.2, V0 = 100, V1 = 420, sx = v => X0 + (v - V0) / (V1 - V0) * (X1 - X0);
  const rows = [['ANCC', 'Plancher patrimonial', R.ancc.vmi, R.ancc.vmi, NAVY2], ['Valeur de rendement', 'Ke de 10 à 14 %', R.vr.sens['14%'] / D.shares * 1e6, R.vr.sens['10%'] / D.shares * 1e6, NAVY2], ['DCF · méthode retenue', 'Scénarios prudent → optimiste', R.dcf_scen.prudent, R.dcf_scen.optimiste, BLUE], ['Goodwill', 'Rente 5 ans → perpétuelle', R.goodwill.pa_5, R.goodwill.pa_perp, NAVY2], ['Multiples VE/EBITDA', 'Q1 → Q3 du panel', R.multiples.res['prudent (Q1)'].pa, R.multiples.res['optimiste (Q3)'].pa, NAVY2]];
  const yTop = 2.55, rh = 0.76;
  [100, 150, 200, 250, 300, 350, 400].forEach(v => { s.addShape(pres.shapes.LINE, { x: sx(v), y: yTop - 0.05, w: 0, h: rows.length * rh, line: { color: 'EEF2F6', width: 0.75 } }); txt(s, String(v), { x: sx(v) - 0.3, y: yTop + rows.length * rh, w: 0.6, h: 0.3, fontSize: 10, color: MUTED, align: 'center' }); });
  rows.forEach(([n, d, lo, hi, c], i) => { const y = yTop + i * rh, w = Math.max(sx(hi) - sx(lo), 0.12); A_(1 + i);
    txt(s, n, { x: 0.85, y: y + 0.05, w: 2.7, h: 0.35, fontSize: 13, bold: true, color: c === BLUE ? BLUE : INK });
    txt(s, d, { x: 0.85, y: y + 0.38, w: 2.7, h: 0.3, fontSize: 10.5, color: MUTED });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: sx(lo), y: y + 0.17, w, h: 0.42, rectRadius: 0.08, fill: { color: c }, line: { color: c } });
    if (lo === hi) txt(s, f(lo, 0), { x: sx(hi) + 0.1, y: y + 0.17, w: 1.0, h: 0.42, fontSize: 12, bold: true, valign: 'middle' });
    else txt(s, f(lo, 0) + ' – ' + f(hi, 0), { x: sx(lo), y: y + 0.17, w: w - 0.12, h: 0.42, fontSize: 12, bold: true, color: WHITE, align: 'right', valign: 'middle' }); });
  A_(3); const dy = yTop + 2 * rh; s.addShape(pres.shapes.OVAL, { x: sx(dcf.par_action) - 0.09, y: dy + 0.29, w: 0.18, h: 0.18, fill: { color: WHITE }, line: { color: NAVY, width: 1.5 } });
  const vline = (v, c, lab, dash) => { s.addShape(pres.shapes.LINE, { x: sx(v), y: yTop - 0.12, w: 0, h: rows.length * rh + 0.12, line: { color: c, width: 2, dashType: dash } }); txt(s, lab, { x: sx(v) - 0.65, y: 1.95, w: 1.3, h: 0.48, fontSize: 10.5, bold: true, color: c, align: 'center', valign: 'bottom' }); };
  A_(6); vline(prix.plafond_pa, BLUE, 'Max. synergies\n296', 'dash'); vline(350, AMBER, 'Cours\n350', 'solid'); vline(400, RED, 'Offre cash\n400', 'dash');
  txt(s, 'Axe : DH par action Disty', { x: 0.85, y: yTop + rows.length * rh, w: 2.6, h: 0.28, fontSize: 10, color: MUTED });
  s.addNotes('[0:50] Voici les cinq méthodes du cours, dans l’ordre. L’ANCC donne 162 dirhams : c’est un plancher, car un distributeur n’a presque pas d’actifs. Le rendement, le DCF, le goodwill et les multiples donnent entre 185 et 295 dirhams. Le point blanc marque notre valeur centrale : 232 dirhams en DCF. La ligne orange est le cours, à 350. Même avec toutes les synergies, on n’atteint que 296, alors qu’une offre en cash devrait monter à environ 400.'); }

// ===== 10 DCF =====
{ const s = content({ kicker: 'Étape 3 · Choix de la méthode', title: 'Pourquoi le DCF ? La croissance de Disty consomme son cash', step: 2, src: 'BP 2026-2030 (H) : croissance de 12 % → 5 %, marge EBITDA 6 %, BFR 41,8 % du CA. FCF = EBIT(1−t) + DAP − CapEx − ΔBFR. VT = FCF normatif × 1,02 / (9,50 % − 2 %).' });
  A_(0); card(s, 0.6, 1.85, 7.0, 4.95);
  txt(s, 'Résultat d’exploitation après IS vs free cash-flow (MDH)', { x: 0.9, y: 2.0, w: 6.5, h: 0.4, fontSize: 14, bold: true, color: NAVY });
  const rows = dcf.rows;
  s.addChart(pres.charts.BAR, [{ name: 'EBIT après IS', labels: rows.map(r => String(r.annee)), values: rows.map(r => +r.nopat.toFixed(1)) }, { name: 'Free cash-flow', labels: rows.map(r => String(r.annee)), values: rows.map(r => +r.fcf.toFixed(1)) }],
    { x: 0.8, y: 2.4, w: 6.6, h: 4.3, barDir: 'col', barGrouping: 'clustered', chartColors: [SOFT, BLUE], showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0.0', showLegend: true, legendPos: 'b', legendFontSize: 12, legendFontFace: F, barGapWidthPct: 45, ...CH });
  A_(1); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.9, y: 1.85, w: 4.83, h: 2.75, rectRadius: 0.1, fill: { color: NAVY }, line: { color: NAVY } });
  [['VE', f(dcf.ev, 0)], ['− DN − div.', f(-(D.nd25 + D.div25), 0)], ['Fonds propres', f(dcf.equity, 0)]].forEach(([l, v], i) => { const x = 8.1 + i * 1.53;
    txt(s, v, { x, y: 2.1, w: 1.45, h: 0.6, fontSize: 24, bold: true, color: i === 2 ? BLUE : WHITE, align: 'center' });
    txt(s, l, { x, y: 2.7, w: 1.45, h: 0.35, fontSize: 11, color: SOFT, align: 'center' }); });
  txt(s, f(dcf.par_action, 0) + ' DH / action', { x: 8.1, y: 3.2, w: 4.45, h: 0.6, fontSize: 28, bold: true, color: WHITE, align: 'center' });
  txt(s, 'Fourchette de 183 à 286 DH · VT = ' + pc(dcf.pv_vt / dcf.ev, 0) + ' de la VE', { x: 8.1, y: 3.82, w: 4.45, h: 0.35, fontSize: 11.5, color: SOFT, align: 'center' });
  A_(2); const why = [[FA.FaChessKnight, 'C’est la logique d’un acquéreur majoritaire : les flux futurs'], [FA.FaArrowsRotate, 'C’est la seule méthode qui modélise la croissance et le BFR'], [FA.FaPuzzlePiece, 'Elle permet d’ajouter la valeur des synergies'], [FA.FaScaleBalanced, 'Elle n’est pas la plus flatteuse : elle donne moins que les multiples']];
  for (let i = 0; i < 4; i++) { const y = 4.78 + i * 0.52; await badge(s, why[i][0], 7.95, y, 0.42, i === 3 ? RED : BLUE); txt(s, why[i][1], { x: 8.5, y, w: 4.2, h: 0.42, fontSize: 12.5, valign: 'middle' }); }
  s.addNotes('[0:45] Pourquoi le DCF ? Regardez 2026 : Disty dégage 32 millions de résultat, mais un free cash-flow quasi nul, car chaque dirham de croissance immobilise 42 centimes de BFR. Seul le DCF voit ce mécanisme. On obtient 338 millions de valeur d’entreprise et 232 de fonds propres. Nous ne l’avons pas choisi pour son résultat : il donne moins que les multiples, qui nous servent de contrôle de cohérence.'); }

// ===== 11 DIVIDER =====
await divider('03', 'Opération & décision', 'Mode de paiement, parité d’échange, mise en œuvre et recommandation', FA.FaHandshake, '[0:05] Troisième partie : l’opération et la décision.');

// ===== 12 CASH VS ACTIONS =====
{ const s = dark();
  tracker(s, 3);
  txt(s, 'ÉTAPE 4 · MODE DE PAIEMENT', { x: 0.6, y: 0.34, w: 5.6, h: 0.34, fontSize: 11, bold: true, color: BLUE, charSpacing: 3, valign: 'middle' });
  txt(s, 'Payer en cash détruit de la valeur. Payer en actions en crée.', { x: 0.6, y: 0.76, w: 12.1, h: 0.85, fontSize: 29, bold: true, color: WHITE, valign: 'middle' });
  A_(0); const cols = [['Cash à 400 DH', cr['Numéraire 400 DH'].gain, fin['Numéraire (bloc + OPA)'], RED], ['Mixte 50/50', cr['Mixte 50/50'].gain, fin['Mixte 50/50'], AMBER], ['Actions 10 : 19', cr['Échange (parité retenue)'].gain, fin["Échange d'actions (fusion)"], BLUE]];
  const base = 3.75, sc = 0.0135;
  s.addShape(pres.shapes.LINE, { x: 0.7, y: base, w: 7.0, h: 0, line: { color: '3B5578', width: 1 } });
  cols.forEach(([l, v, fz, c], i) => { const x = 1.0 + i * 2.3, w = 1.6, h = Math.abs(v) * sc, inside = v < 0 && h > 0.9;
    s.addShape(pres.shapes.RECTANGLE, { x, y: v >= 0 ? base - h : base, w, h, fill: { color: c }, line: { color: c } });
    txt(s, (v > 0 ? '+' : '') + f(v, 0), { x: x - 0.3, y: v >= 0 ? base - h - 0.82 : (inside ? base + h - 0.8 : base + h + 0.05), w: w + 0.6, h: 0.7, fontSize: 34, bold: true, color: inside ? WHITE : c, align: 'center', valign: 'middle' });
    txt(s, l, { x: x - 0.3, y: v >= 0 ? base + 0.1 : base - 0.42, w: w + 0.6, h: 0.35, fontSize: 13, bold: true, color: WHITE, align: 'center' }); });
  txt(s, 'MDH de valeur créée pour les actionnaires de Disway', { x: 0.7, y: 1.8, w: 7, h: 0.35, fontSize: 12, color: SOFT });
  A_(1); txt(s, 'Dette nette / EBITDA après l’opération', { x: 8.3, y: 1.8, w: 4.4, h: 0.35, fontSize: 12, color: SOFT });
  cols.forEach(([l, v, fz, c], i) => { const y = 2.3 + i * 0.85, w = fz.levier / 4.5 * 4.2;
    txt(s, l, { x: 8.3, y, w: 4.3, h: 0.3, fontSize: 11.5, color: WHITE });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.3, y: y + 0.32, w, h: 0.32, rectRadius: 0.06, fill: { color: c }, line: { color: c } });
    txt(s, f(fz.levier, 1) + 'x', { x: 8.3 + w + 0.08, y: y + 0.3, w: 0.8, h: 0.36, fontSize: 14, bold: true, color: c, valign: 'middle' }); });
  const lx = 8.3 + 2.5 / 4.5 * 4.2; s.addShape(pres.shapes.LINE, { x: lx, y: 2.25, w: 0, h: 2.6, line: { color: WHITE, width: 1.25, dashType: 'dash' } });
  txt(s, 'plafond 2,5x (O4)', { x: lx - 0.8, y: 4.88, w: 1.6, h: 0.3, fontSize: 10.5, color: WHITE, align: 'center' });
  A_(2); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 5.6, w: 12.03, h: 1.15, rectRadius: 0.12, fill: { color: NAVY2 }, line: { color: NAVY2 } });
  await badge(s, FA.FaLightbulb, 0.95, 5.82, 0.72, RED);
  txt(s, [{ text: 'Le piège de la relution : ', options: { bold: true, color: AMBER } }, { text: 'le cash fait monter le BPA de 20 %, mais il fait payer 103 MDH de trop. En actions, la prime de marché de Disty est payée avec des actions Disway que le même marché valorise aussi avec une prime : les deux primes se neutralisent.', options: { color: WHITE } }], { x: 1.9, y: 5.68, w: 10.6, h: 1.0, fontSize: 14, valign: 'middle' });
  CUR = -1; logo(s, true, 0.6, 6.95, 0.3);
  txt(s, String(N).padStart(2, '0'), { x: 12.25, y: 7.0, w: 0.55, h: 0.3, fontSize: 10, bold: true, color: SOFT, align: 'right' });
  s.addNotes('[0:50] C’est le cœur de l’étude. En cash à 400 dirhams, Disway paie 103 millions de plus que la valeur qu’elle reçoit, et sa dette monte à 4,2 fois l’EBITDA, au-delà du plafond de 2,5. Le bénéfice par action augmenterait pourtant de 20 % : c’est le piège de la relution. En actions, la prime de Disty est réglée avec des actions Disway, elles aussi valorisées avec une prime. Résultat : 50 millions de valeur créée et une dette limitée à 1,8 fois l’EBITDA.'); }

// ===== 13 PARITÉ =====
{ const s = content({ kicker: 'Étape 4 · Parité d’échange', title: '10 actions Disway pour 19 actions Disty', step: 3, src: 'Cours « parité d’échange » : valeurs à la même date et selon les mêmes méthodes. DCF Disway (CMPC 8,73 %) : annexe B du rapport. Rompus : cession sur le marché (mécanisme Sanlam-Allianz).' });
  A_(0); card(s, 0.6, 1.85, 7.3, 4.95);
  const sq = 0.36, g = 0.08;
  for (let i = 0; i < 19; i++) s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.95 + (i % 5) * (sq + g), y: 2.35 + Math.floor(i / 5) * (sq + g), w: sq, h: sq, rectRadius: 0.05, fill: { color: RED }, line: { color: RED } });
  txt(s, '19 actions Disty', { x: 0.95, y: 4.15, w: 2.3, h: 0.35, fontSize: 13, bold: true, color: RED });
  txt(s, '× ' + f(par.vu_ab, 0) + ' DH = 4 412 DH', { x: 0.95, y: 4.48, w: 2.6, h: 0.3, fontSize: 11.5, color: MUTED });
  A_(1); s.addShape(pres.shapes.RIGHT_ARROW, { x: 3.4, y: 2.85, w: 1.0, h: 0.6, fill: { color: BLUE }, line: { color: BLUE } });
  A_(2); for (let i = 0; i < 10; i++) s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.75 + (i % 5) * (sq + g), y: 2.57 + Math.floor(i / 5) * (sq + g), w: sq, h: sq, rectRadius: 0.05, fill: { color: NAVY }, line: { color: NAVY } });
  txt(s, '10 actions Disway', { x: 4.75, y: 4.15, w: 2.4, h: 0.35, fontSize: 13, bold: true, color: NAVY });
  txt(s, '× ' + f(par.vu_abs, 0) + ' DH = 4 414 DH', { x: 4.75, y: 4.48, w: 2.6, h: 0.3, fontSize: 11.5, color: MUTED });
  A_(3); [[f(par.n_new, 0), 'actions nouvelles'], [f(par.prime_fusion, 1) + ' MDH', 'prime de fusion'], ['+' + pc(par.prime_marche, 1), 'prime / cours Disty']].forEach(([b, l], i) => { const x = 0.95 + i * 2.3; txt(s, b, { x, y: 5.2, w: 2.2, h: 0.55, fontSize: 22, bold: true, color: NAVY }); txt(s, l, { x, y: 5.75, w: 2.2, h: 0.35, fontSize: 12, color: MUTED }); });
  txt(s, `Rapport DCF : ${f(par.vu_ab, 2)} / ${f(par.vu_abs, 2)} = ${f(par.exact, 4)} ≈ 10/19`, { x: 0.95, y: 6.2, w: 6.8, h: 0.35, fontSize: 12, italic: true, color: MID });
  A_(4); card(s, 8.2, 1.85, 4.53, 4.95);
  txt(s, 'Poids de Disty dans l’ensemble', { x: 8.45, y: 2.0, w: 4.1, h: 0.4, fontSize: 14, bold: true, color: NAVY });
  const c = R.contrib; Object.keys(c).forEach((k, i) => { const y = 2.5 + i * 0.58, v = c[k], w = v / 0.26 * 2.4, last = k.startsWith('Part');
    txt(s, last ? 'Part reçue' : k.replace(' 2025', ''), { x: 8.45, y, w: 1.55, h: 0.4, fontSize: 11.5, bold: last, valign: 'middle', color: last ? RED : INK });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.0, y: y + 0.08, w, h: 0.26, rectRadius: 0.05, fill: { color: last ? RED : SOFT }, line: { color: last ? RED : SOFT } });
    txt(s, pc(v), { x: 10.05 + w, y, w: 0.75, h: 0.4, fontSize: 11.5, bold: true, valign: 'middle', color: last ? RED : INK }); });
  s.addNotes('[0:45] Pour la parité, le cours impose d’évaluer les deux sociétés à la même date et avec les mêmes méthodes. Nous avons donc valorisé Disway par DCF : 441 dirhams par action. Dix-neuf actions Disty valent autant que dix actions Disway, d’où la parité de 10 pour 19. Disway émet 525 321 actions, avec une prime de fusion de 179 millions. Les actionnaires de Disty reçoivent 21,8 % de l’ensemble, en plein dans leur contribution, avec une prime de 12,8 % sur le cours.'); }

// ===== 14 MISE EN ŒUVRE =====
{ const s = content({ kicker: 'Étapes 5-6 · Mise en œuvre', title: 'Une opération amicale, encadrée par le Conseil de la Concurrence', step: 4, src: 'Loi 104-12 modifiée par la loi 40-21 ; décret 2-23-273 (seuils 1,2 Md DH / 400 MDH) ; loi 26-03 (OPA, seuil de 40 %). Calendrier : hypothèse (H).' });
  A_(0); const tl = [[FA.FaHandshake, 'Déc. 26 – janv. 27', 'Approche · NDA « clean team » · LOI'], [FA.FaMagnifyingGlass, 'Févr. – mars 27', 'DD : stocks, créances, contrats constructeurs'], [FA.FaGavel, 'Mars – juil. 27', 'Conseil de la Concurrence (60 + 90 j), AMMC'], [FA.FaFileSignature, 'Juil. – août 27', 'AGE (2/3) · closing · cotation'], [FA.FaRocket, 'Sept. – déc. 27', 'Plan d’intégration des 100 jours']];
  s.addShape(pres.shapes.LINE, { x: 1.2, y: 2.25, w: 10.9, h: 0, line: { color: SOFT, width: 2 } });
  for (let i = 0; i < 5; i++) { const x = 0.65 + i * 2.45; await badge(s, tl[i][0], x + 0.73, 1.92, 0.66, i === 2 ? RED : (i === 4 ? BLUE : NAVY2));
    txt(s, tl[i][1], { x, y: 2.68, w: 2.1, h: 0.32, fontSize: 12.5, bold: true, color: NAVY, align: 'center' });
    txt(s, tl[i][2], { x, y: 3.0, w: 2.1, h: 0.62, fontSize: 11.5, align: 'center' }); }
  A_(1); card(s, 0.6, 3.95, 7.2, 2.85);
  txt(s, 'Conditions suspensives', { x: 0.9, y: 4.08, w: 6.6, h: 0.4, fontSize: 14, bold: true, color: NAVY });
  [['Conseil de la Concurrence', 'CA Maroc cumulé ≈ 2,2 Md DH ; part de marché possiblement > 40 %', RED], ['Constructeurs clés', 'Clauses de changement de contrôle (HP, Lenovo, Microsoft)', NAVY2], ['Fondateur de Disty', 'Vote en AGE, lock-up, non-concurrence, rétention', NAVY2], ['Commissaire à la fusion et AGE', 'Validation de la parité 10/19', NAVY2]].forEach(([a, b, c], i) => { const y = 4.55 + i * 0.55;
    s.addShape(pres.shapes.OVAL, { x: 0.92, y: y + 0.12, w: 0.18, h: 0.18, fill: { color: c }, line: { color: c } });
    txt(s, [{ text: a + ' — ', options: { bold: true } }, { text: b, options: { color: MUTED } }], { x: 1.22, y, w: 6.45, h: 0.45, fontSize: 12, valign: 'middle' }); });
  A_(2); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.1, y: 3.95, w: 4.63, h: 2.85, rectRadius: 0.1, fill: { color: NAVY }, line: { color: NAVY } });
  txt(s, 'INTÉGRATION DIFFÉRENCIÉE', { x: 8.35, y: 4.1, w: 4.2, h: 0.35, fontSize: 12, bold: true, color: BLUE, charSpacing: 2 });
  txt(s, [{ text: 'Back-office commun', options: { bold: true, color: WHITE, breakLine: true } }, { text: 'logistique · SI · trésorerie · achats', options: { color: SOFT, breakLine: true } }, { text: ' ', options: { breakLine: true, fontSize: 6 } }, { text: 'Front-office distinct', options: { bold: true, color: WHITE, breakLine: true } }, { text: 'marque Disty · équipes · constructeurs', options: { color: SOFT, breakLine: true } }, { text: ' ', options: { breakLine: true, fontSize: 6 } }, { text: 'KPI : synergies ≥ 5 MDH/an · CA conservé ≥ 97 %', options: { color: AMBER, bold: true } }], { x: 8.35, y: 4.5, w: 4.2, h: 2.2, fontSize: 13.5 });
  s.addNotes('[0:45] Nous recommandons une approche amicale, car la valeur de Disty repose sur son fondateur et ses équipes. On commence par un accord de confidentialité avec une « clean team », puisque les deux sociétés sont concurrentes. Le point rouge est le principal risque : le Conseil de la Concurrence. La notification est obligatoire et la part de marché cumulée pourrait dépasser 40 %. D’où l’intégration différenciée : back-office commun, front-office séparé.'); }

// ===== 15 MATRICE =====
{ const s = content({ kicker: 'Décision · Comparaison des scénarios', title: 'La fusion en actions obtient le meilleur score', src: 'Notes de 1 (défavorable) à 5 (favorable), fondées sur les résultats chiffrés du rapport (partie 8.1).' });
  const SC = [['Création de valeur', 0.30, [3, 1, 2, 4]], ['Rapidité', 0.20, [1, 5, 4, 4]], ['Solidité financière', 0.20, [4, 1, 3, 5]], ['Exécution / intégration', 0.15, [3, 3, 3, 3]], ['Risque réglementaire', 0.15, [5, 2, 2, 2]]];
  const tot = [0, 1, 2, 3].map(j => SC.reduce((a, r) => a + r[1] * r[2][j], 0));
  const scen = ['Croissance\ninterne', 'Cash\n(OPA)', 'Mixte\n50/50', 'Fusion\n(actions)'];
  A_(0); card(s, 0.6, 1.85, 12.13, 4.95);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.55, y: 1.95, w: 1.8, h: 4.75, rectRadius: 0.1, fill: { color: SKY }, line: { color: SKY } });
  scen.forEach((t, j) => txt(s, t, { x: 4.5 + j * 2.0, y: 2.0, w: 1.9, h: 0.6, fontSize: 13, bold: true, align: 'center', color: j === 3 ? BLUE : INK }));
  A_(1); SC.forEach(([l, w, v], i) => { const y = 2.75 + i * 0.6;
    txt(s, l, { x: 0.9, y, w: 2.6, h: 0.45, fontSize: 13, valign: 'middle' });
    txt(s, pc(w, 0), { x: 3.5, y, w: 0.8, h: 0.45, fontSize: 12, color: MUTED, valign: 'middle', align: 'center' });
    v.forEach((sc, j) => { for (let k = 0; k < 5; k++) { const on = k < sc, col = on ? (j === 3 ? BLUE : NAVY2) : 'E2E8F0'; s.addShape(pres.shapes.OVAL, { x: 4.85 + j * 2.0 + k * 0.25, y: y + 0.13, w: 0.19, h: 0.19, fill: { color: col }, line: { color: col } }); } }); });
  A_(2); s.addShape(pres.shapes.LINE, { x: 0.9, y: 5.82, w: 11.5, h: 0, line: { color: LINE, width: 1 } });
  txt(s, 'Score pondéré', { x: 0.9, y: 5.95, w: 3, h: 0.55, fontSize: 15, bold: true, valign: 'middle' });
  tot.forEach((t, j) => txt(s, f(t, 2), { x: 4.5 + j * 2.0, y: 5.9, w: 1.9, h: 0.65, fontSize: 26, bold: true, align: 'center', valign: 'middle', color: j === 3 ? BLUE : (j === 1 ? RED : INK) }));
  s.addNotes('[0:35] Nous avons comparé les quatre scénarios sur cinq critères pondérés, issus des objectifs du client. La fusion en actions l’emporte avec 3,75 sur 5 : c’est la seule option qui crée de la valeur, et la plus solide financièrement. La croissance interne arrive deuxième, sûre mais lente. Le cash arrive dernier.'); }

// ===== 16 RECOMMANDATION =====
{ const s = dark();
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

await pres.writeFile({ fileName: path.join(__dirname, '..', 'Presentation_Disway_Disty.pptx') });
console.log('ok', N);
})();
