// Présentation PowerPoint « version premium » – synthèse fidèle du rapport (≈ 10 minutes)
const fs = require('fs'); const path = require('path');
const NM = process.env.NODE_MODULES_DIR ? process.env.NODE_MODULES_DIR + '/' : '';
const pptxgen = require(NM + 'pptxgenjs');
const React = require(NM + 'react'); const RDS = require(NM + 'react-dom/server'); const sharp = require(NM + 'sharp');
const FA = require(NM + 'react-icons/fa6');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'results.json')));
const D = R.D, W = R.W, syn = R.synergies, prix = R.prix, par = R.parite, fin = R.financement, cr = R.creation, dcf = R.dcf, wacc = R.wacc;
const f = (x, d = 1) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const pc = (x, d = 1) => f(x * 100, d) + ' %';

// ---------- Identité visuelle ----------
const INK = '0B1F3A', NAVY = '13315C', TEAL = '12A4A0', TEALD = '0C7C79', AMBER = 'F2A33A', RED = 'E4572E', BG = 'F3F6FA', CARD = 'FFFFFF', MUTED = '64748B', LINE = 'D5DDE7', SOFT = 'BFD0E4';
const HEAD = 'Calibri', BODY = 'Calibri';
const pres = new pptxgen(); pres.layout = 'LAYOUT_WIDE';
pres.title = 'Disway × Disty Technologies – Croissance interne ou externe ?';
pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
const SH = () => ({ type: 'outer', color: '0B1F3A', opacity: 0.12, blur: 8, offset: 2, angle: 90 });

async function icon(Comp, color = 'FFFFFF') {
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}
const STEPS = ['Stratégie', 'Cibles', 'Évaluation', 'Structuration', 'Closing', 'Intégration'];
let N = 0;
function tracker(s, idx, dark = false) {
  const w = 1.02, g = 0.06, x0 = 13.333 - 0.55 - STEPS.length * (w + g) + g;
  STEPS.forEach((t, i) => {
    const on = i === idx;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x0 + i * (w + g), y: 0.38, w, h: 0.3, rectRadius: 0.15, fill: { color: on ? TEAL : (dark ? '1E3A63' : 'E2E8F0') }, line: { color: on ? TEAL : (dark ? '1E3A63' : 'E2E8F0') } });
    s.addText(t, { x: x0 + i * (w + g), y: 0.38, w, h: 0.3, fontSize: 9, bold: on, color: on ? 'FFFFFF' : (dark ? '9FB3CC' : MUTED), align: 'center', valign: 'middle', isTextBox: true, margin: 0 });
  });
}
function slide({ kicker, title, step, dark = false, src }) {
  const s = pres.addSlide(); N++;
  s.background = { color: dark ? INK : BG };
  if (step !== undefined) tracker(s, step, dark);
  if (kicker) s.addText(kicker.toUpperCase(), { x: 0.6, y: 0.36, w: 5.5, h: 0.34, fontSize: 11, bold: true, color: TEAL, charSpacing: 3, isTextBox: true, margin: 0, valign: 'middle' });
  if (title) s.addText(title, { x: 0.6, y: 0.78, w: 12.1, h: 0.85, fontSize: 30, bold: true, color: dark ? 'FFFFFF' : INK, isTextBox: true, margin: 0, valign: 'middle', fontFace: HEAD });
  if (src) s.addText(src, { x: 0.6, y: 7.06, w: 11.3, h: 0.28, fontSize: 8.5, color: dark ? '7E93B0' : MUTED, isTextBox: true, margin: 0 });
  s.addText(String(N).padStart(2, '0'), { x: 12.25, y: 7.02, w: 0.55, h: 0.3, fontSize: 10, bold: true, color: dark ? '7E93B0' : MUTED, align: 'right', isTextBox: true, margin: 0 });
  return s;
}
function card(s, x, y, w, h, fill = CARD) { s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: fill }, shadow: fill === CARD ? SH() : undefined }); }
function txt(s, t, o) { s.addText(t, { isTextBox: true, margin: 0, fontFace: BODY, color: INK, valign: 'top', ...o }); }
async function badge(s, Comp, x, y, d = 0.62, bg = TEAL) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg } });
  s.addImage({ data: await icon(Comp), x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52 });
}
const CH = { catAxisLabelColor: MUTED, valAxisLabelColor: MUTED, catAxisLabelFontFace: BODY, valAxisLabelFontFace: BODY, dataLabelFontFace: BODY, catAxisLabelFontSize: 11, dataLabelFontSize: 11, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, catAxisLineShow: false, valAxisHidden: true, dataLabelColor: INK };

(async () => {
// ================= 01 COUVERTURE =================
{ const s = slide({ dark: true });
  s.addShape(pres.shapes.OVAL, { x: 8.3, y: 1.3, w: 3.6, h: 3.6, fill: { color: NAVY }, line: { color: NAVY } });
  s.addShape(pres.shapes.OVAL, { x: 10.0, y: 2.6, w: 2.6, h: 2.6, fill: { color: TEAL, transparency: 15 }, line: { color: TEAL } });
  txt(s, 'DISWAY', { x: 8.6, y: 2.4, w: 2.6, h: 0.6, fontSize: 26, bold: true, color: 'FFFFFF' });
  txt(s, f(W.ca25, 0) + ' MDH de CA', { x: 8.6, y: 2.95, w: 2.6, h: 0.4, fontSize: 13, color: SOFT });
  txt(s, 'DISTY', { x: 10.6, y: 3.45, w: 2.0, h: 0.5, fontSize: 22, bold: true, color: 'FFFFFF' });
  txt(s, f(D.ca25, 0) + ' MDH', { x: 10.6, y: 3.9, w: 2.0, h: 0.4, fontSize: 13, color: 'E6FFFE' });
  txt(s, 'ENCG CASABLANCA · OPTION CAC · FUSIONS & ACQUISITIONS', { x: 0.7, y: 0.7, w: 9, h: 0.35, fontSize: 12, bold: true, color: TEAL, charSpacing: 3 });
  txt(s, 'Croître seul, acheter ou fusionner ?', { x: 0.7, y: 1.9, w: 7.4, h: 1.9, fontSize: 46, bold: true, color: 'FFFFFF', fontFace: HEAD, valign: 'middle' });
  txt(s, 'Le cas Disway × Disty Technologies : la meilleure cible ne fait pas toujours la meilleure opération', { x: 0.7, y: 3.9, w: 7.2, h: 1.0, fontSize: 19, color: SOFT });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 5.35, w: 3.6, h: 0.5, rectRadius: 0.25, fill: { color: AMBER }, line: { color: AMBER } });
  txt(s, 'Étude de cas réelle · données au 29/11/2026', { x: 0.7, y: 5.35, w: 3.6, h: 0.5, fontSize: 12, bold: true, color: INK, align: 'center', valign: 'middle' });
  txt(s, 'Cabinet de conseil en stratégie & finance', { x: 0.7, y: 6.6, w: 7, h: 0.35, fontSize: 12, color: '7E93B0' });
  s.addNotes('[0:30] Bonjour à tous. Nous jouons le rôle d’un cabinet de conseil mandaté par Disway, le premier distributeur informatique du Maroc. Sa question : comment relancer la croissance, en grandissant seul, en achetant un concurrent ou en fusionnant avec lui ? Nous avons appliqué le processus du cours à un cas réel : un rapprochement avec Disty Technologies, le numéro deux du secteur. Et vous allez voir que la réponse n’est pas celle qu’on attend.'); }

// ================= 02 LA RÉPONSE EN 30 SECONDES =================
{ const s = slide({ kicker: 'La réponse en 30 secondes', title: 'Disty est la bonne cible, mais seulement si on la paie en actions', step: undefined, src: 'Processus du cours (programme FA S9) : planification stratégique → recherche de cibles → évaluation → structuration → approche, DD, closing → intégration.' });
  const k = [[f(dcf.par_action, 0) + ' DH', 'Valeur de Disty (DCF)', 'contre un cours de 350 DH', NAVY],
    [f(cr['Numéraire 400 DH'].gain, 0) + ' MDH', 'Rachat en cash à 400 DH', 'détruit de la valeur', RED],
    ['+' + f(cr['Échange (parité retenue)'].gain, 0) + ' MDH', 'Fusion en actions', 'crée de la valeur', TEAL],
    ['10 : 19', 'Parité d’échange', 'actions Disway : actions Disty', AMBER]];
  k.forEach(([big, l1, l2, c], i) => { const x = 0.6 + i * 3.08;
    card(s, x, 1.95, 2.9, 2.55);
    s.addShape(pres.shapes.RECTANGLE, { x: x + 0.3, y: 2.25, w: 0.5, h: 0.08, fill: { color: c }, line: { color: c } });
    txt(s, big, { x: x + 0.3, y: 2.45, w: 2.5, h: 0.95, fontSize: 38, bold: true, color: c, fontFace: HEAD, valign: 'middle' });
    txt(s, l1, { x: x + 0.3, y: 3.45, w: 2.45, h: 0.45, fontSize: 14, bold: true });
    txt(s, l2, { x: x + 0.3, y: 3.85, w: 2.45, h: 0.45, fontSize: 13, color: MUTED }); });
  // process strip
  STEPS.forEach((t, i) => { const x = 0.6 + i * 2.05;
    s.addShape(pres.shapes.CHEVRON, { x, y: 5.05, w: 2.0, h: 0.75, fill: { color: i === 2 || i === 3 ? TEAL : NAVY }, line: { color: BG } });
    txt(s, (i + 1) + '. ' + t, { x: x + 0.3, y: 5.05, w: 1.5, h: 0.75, fontSize: 13, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' }); });
  txt(s, 'Notre démarche suit le processus du cours, sans étape ajoutée. Les 5 méthodes d’évaluation sont appliquées dans l’ordre : ANCC, rendement, DCF, goodwill, multiples.', { x: 0.6, y: 6.0, w: 12.1, h: 0.6, fontSize: 13, color: MUTED, italic: true });
  s.addNotes('[0:45] Voici la conclusion d’entrée, avant de la démontrer. Disty vaut 232 dirhams par action selon notre DCF, mais elle cote 350 dirhams. Racheter Disty en cash, avec une prime, détruirait 103 millions de valeur. La fusionner en payant en actions Disway en crée au contraire 50 millions, avec une parité de 10 actions Disway pour 19 actions Disty. Pour y arriver, nous avons suivi les six étapes du processus du cours, qu’on voit en bas. Le bandeau en haut des diapositives indique à quelle étape nous sommes.'); }

// ================= 03 DIAGNOSTIC CLIENT =================
{ const s = slide({ kicker: 'Étape 1 · Planification stratégique', title: 'Disway grandit hors du Maroc… et recule chez lui', step: 0, src: 'Sources : Disway, RFA 2025 ; Boursenews (résultats 2024-2025) ; Infomédiaire. International = CA consolidé − CA Disway Maroc (calcul du cabinet). Objectifs : hypothèses de mission (H).' });
  card(s, 0.6, 1.85, 5.6, 4.95);
  txt(s, 'Chiffre d’affaires (MDH)', { x: 0.9, y: 2.0, w: 5, h: 0.4, fontSize: 14, bold: true, color: NAVY });
  s.addChart(pres.charts.BAR, [{ name: 'Maroc', labels: ['2024', '2025'], values: [1601, 1579] }, { name: 'International', labels: ['2024', '2025'], values: [W.ca24 - 1601, W.ca25 - 1579] }],
    { x: 0.8, y: 2.35, w: 5.2, h: 4.3, barDir: 'col', barGrouping: 'stacked', chartColors: [NAVY, TEAL], showValue: true, dataLabelPosition: 'ctr', dataLabelColor: 'FFFFFF', dataLabelFontSize: 13, dataLabelFontBold: true, showLegend: true, legendPos: 'b', legendFontSize: 12, legendFontFace: BODY, barGapWidthPct: 70, ...CH, dataLabelColor: 'FFFFFF', dataLabelFormatCode: '0' });
  const st = [['−1,4 %', 'CA Maroc 2025', '−7 % au S1 2026', RED], ['+63 %', 'CA international 2025', '24 % du total', TEAL], [pc(W.rex25 / W.ca25), 'Marge d’exploitation', '6,7 % en 2023', AMBER], ['98 %', 'Résultat versé en dividende', 'peu de cash pour acheter', NAVY]];
  st.forEach(([b, l, sub, c], i) => { const x = 6.5 + (i % 2) * 3.13, y = 1.85 + Math.floor(i / 2) * 1.5;
    card(s, x, y, 3.0, 1.35);
    txt(s, b, { x: x + 0.25, y: y + 0.12, w: 2.6, h: 0.6, fontSize: 28, bold: true, color: c, valign: 'middle' });
    txt(s, l, { x: x + 0.25, y: y + 0.72, w: 2.6, h: 0.3, fontSize: 12, bold: true });
    txt(s, sub, { x: x + 0.25, y: y + 0.99, w: 2.6, h: 0.3, fontSize: 11, color: MUTED }); });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.5, y: 4.95, w: 6.13, h: 1.85, rectRadius: 0.12, fill: { color: INK }, line: { color: INK } });
  txt(s, 'OBJECTIFS DU CLIENT', { x: 6.75, y: 5.08, w: 5.6, h: 0.3, fontSize: 11, bold: true, color: TEAL, charSpacing: 2 });
  txt(s, [{ text: 'O1 Relancer le Maroc (≥ 2,2 Md DH en 2028)   ', options: { breakLine: true } }, { text: 'O2 Viser ≈ 3 Md DH de CA groupe   ·   O3 Enrichir les marques', options: { breakLine: true } }, { text: 'O4 Dette nette / EBITDA < 2,5x   ·   O5 Créer de la valeur par action' }], { x: 6.75, y: 5.42, w: 5.75, h: 1.3, fontSize: 13, color: 'FFFFFF', paraSpaceAfter: 4 });
  s.addNotes('[0:50] Premier temps du processus : la planification stratégique. Disway a dépassé 2 milliards de chiffre d’affaires, mais regardez le graphique : le Maroc, en bleu foncé, recule, et toute la croissance vient de l’international. La marge d’exploitation baisse, et Disway distribue 98 % de son résultat en dividendes, ce qui lui laisse peu de cash pour une acquisition. Nous avons fixé cinq objectifs avec le client. Le premier est de relancer le Maroc, sans dépasser 2,5 fois l’EBITDA de dette.'); }

// ================= 04 OPTIONS & CIBLES =================
{ const s = slide({ kicker: 'Étapes 1-2 · Options et cibles', title: 'Grandir seul coûte du temps : Disty sort du filtre', step: 1, src: 'Calculs du cabinet : capitaux employés de Disway = 43 % du CA (CP + dette nette) / CA 2025. Cibles : communiqués 2025 (Boursenews, Medias24).' });
  card(s, 0.6, 1.85, 4.55, 4.95, INK);
  await badge(s, FA.FaHourglassHalf, 0.9, 2.1, 0.62, AMBER);
  txt(s, 'CROISSANCE INTERNE', { x: 1.7, y: 2.2, w: 3.3, h: 0.4, fontSize: 13, bold: true, color: AMBER, charSpacing: 2 });
  txt(s, 'Pour ajouter +638 MDH de CA (la taille de Disty) :', { x: 0.9, y: 2.95, w: 4.0, h: 0.6, fontSize: 13, color: SOFT });
  txt(s, f(R.interne.besoin, 0) + ' MDH', { x: 0.9, y: 3.55, w: 4, h: 0.8, fontSize: 40, bold: true, color: 'FFFFFF' });
  txt(s, 'de BFR à financer', { x: 0.9, y: 4.3, w: 4, h: 0.35, fontSize: 13, color: SOFT });
  txt(s, f(R.interne.annees_9pct, 1) + ' – ' + f(R.interne.annees_5pct, 1) + ' ans', { x: 0.9, y: 4.85, w: 4, h: 0.8, fontSize: 40, bold: true, color: 'FFFFFF' });
  txt(s, 'à 9 % ou 5 % de croissance par an, pendant que Disty continue de grandir', { x: 0.9, y: 5.6, w: 3.95, h: 0.7, fontSize: 13, color: SOFT });
  // entonnoir
  const fun = [['4 cibles étudiées', 'Disty · Microdata · distributeur ouest-africain · éditeurs', 7.15, NAVY], ['Même métier ?', 'Les éditeurs (S2M, M2M, Involys) sont écartés', 6.55, '1E4A80'], ['Pas de conflit de canal ?', 'Microdata, client des distributeurs, est écarté', 5.95, '2A6AA0'], ['Données vérifiables ?', 'La cible ouest-africaine (non cotée) est écartée', 5.35, TEALD]];
  fun.forEach(([t, d, w, c], i) => { const x = 5.5 + (7.15 - w) / 2, y = 1.85 + i * 0.98;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.86, rectRadius: 0.1, fill: { color: c }, line: { color: c } });
    txt(s, t, { x: x + 0.25, y: y + 0.08, w: w - 0.5, h: 0.35, fontSize: 14, bold: true, color: 'FFFFFF', align: 'center' });
    txt(s, d, { x: x + 0.25, y: y + 0.44, w: w - 0.5, h: 0.35, fontSize: 11.5, color: 'E2ECF7', align: 'center' }); });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.0, y: 5.85, w: 4.15, h: 0.95, rectRadius: 0.47, fill: { color: TEAL }, line: { color: TEAL }, shadow: SH() });
  txt(s, 'Cible retenue : DISTY TECHNOLOGIES', { x: 7.0, y: 5.85, w: 4.15, h: 0.95, fontSize: 16, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
  s.addNotes('[0:45] Avant d’acheter, il faut chiffrer l’alternative. Pour ajouter par croissance interne l’équivalent de Disty, il faudrait financer environ 275 millions de BFR et attendre trois à cinq ans et demi. Nous avons ensuite passé quatre cibles au filtre. Les éditeurs de logiciels exercent un autre métier. Microdata est un client des distributeurs : l’acheter créerait un conflit avec le réseau de revendeurs de Disway. La cible africaine ne publie aucune donnée. Il reste Disty Technologies.'); }

// ================= 05 DISTY & SYNERGIES =================
{ const s = slide({ kicker: 'Étape 2 · Cible et synergies', title: 'Disty court plus vite ; ensemble, ≈ 6,5 MDH de gains par an', step: 1, src: 'Sources : Disty, communiqués 2025 et S1 2026 ; AMMC ; BAM (taux débiteurs T3 2026). Synergies : hypothèses prudentes (H) du cabinet, régime de croisière 2030.' });
  const cmp = [['Croissance du CA 2025', '+9,0 %', '+16,5 %'], ['Rentabilité des capitaux propres', pc(W.rn25 / W.cp25), pc(D.rn25 / D.cp25)], ['Marge d’EBITDA', '≈5,8 %', pc(D.ebitda25 / D.ca25)], ['Effectif', '≈230', '≈70']];
  card(s, 0.6, 1.85, 5.2, 4.95);
  txt(s, 'Disway', { x: 3.05, y: 2.0, w: 1.3, h: 0.4, fontSize: 13, bold: true, color: NAVY, align: 'center' });
  txt(s, 'Disty', { x: 4.35, y: 2.0, w: 1.3, h: 0.4, fontSize: 13, bold: true, color: TEAL, align: 'center' });
  cmp.forEach(([l, a, b], i) => { const y = 2.5 + i * 0.72;
    s.addShape(pres.shapes.LINE, { x: 0.85, y: y - 0.05, w: 4.7, h: 0, line: { color: LINE, width: 0.75 } });
    txt(s, l, { x: 0.85, y, w: 2.2, h: 0.6, fontSize: 12.5, valign: 'middle' });
    txt(s, a, { x: 3.05, y, w: 1.3, h: 0.6, fontSize: 17, bold: true, color: NAVY, align: 'center', valign: 'middle' });
    txt(s, b, { x: 4.35, y, w: 1.3, h: 0.6, fontSize: 17, bold: true, color: TEAL, align: 'center', valign: 'middle' }); });
  txt(s, 'Marques complémentaires : Asus, Acer, Canon, NVIDIA, Aruba. Point faible : un BFR lourd (dette nette de 86 à 154 MDH au S1 2026).', { x: 0.85, y: 5.5, w: 4.75, h: 1.1, fontSize: 12, color: MUTED });
  // waterfall en formes
  card(s, 6.1, 1.85, 6.63, 4.95);
  txt(s, 'Synergies en régime de croisière (MDH/an, avant impôt)', { x: 6.4, y: 2.0, w: 6.1, h: 0.4, fontSize: 14, bold: true, color: NAVY });
  const r4 = syn.rows[4];
  const items = [['Achats', r4.achats, TEAL], ['Support', r4.structure, TEAL], ['Logistique', r4.logistique, TEAL], ['Afrique', r4.revenus, TEAL], ['Financières', r4.financieres, TEAL], ['Dyssyn.', r4.dyssyn, RED]];
  const total = items.reduce((a, b) => a + b[1], 0);
  const base0 = 6.25, scale = 0.36, bw = 0.72, gx = 0.13; let cum = 0;
  items.forEach(([l, v, c], i) => { const x = 6.45 + i * (bw + gx); const top = cum + Math.max(v, 0), bot = cum + Math.min(v, 0);
    s.addShape(pres.shapes.RECTANGLE, { x, y: base0 - top * scale, w: bw, h: Math.abs(v) * scale, fill: { color: c }, line: { color: c } });
    txt(s, (v > 0 ? '+' : '') + f(v, 1), { x: x - 0.1, y: base0 - top * scale - 0.33, w: bw + 0.2, h: 0.3, fontSize: 11, bold: true, align: 'center', color: v < 0 ? RED : INK });
    txt(s, l, { x: x - 0.15, y: base0 + 0.06, w: bw + 0.3, h: 0.3, fontSize: 10.5, align: 'center', color: MUTED });
    cum += v; });
  const xt = 6.45 + items.length * (bw + gx);
  s.addShape(pres.shapes.RECTANGLE, { x: xt, y: base0 - total * scale, w: bw, h: total * scale, fill: { color: NAVY }, line: { color: NAVY } });
  txt(s, f(total, 1), { x: xt - 0.1, y: base0 - total * scale - 0.33, w: bw + 0.2, h: 0.3, fontSize: 12, bold: true, align: 'center', color: NAVY });
  txt(s, 'Total', { x: xt - 0.15, y: base0 + 0.06, w: bw + 0.3, h: 0.3, fontSize: 10.5, bold: true, align: 'center', color: NAVY });
  s.addShape(pres.shapes.LINE, { x: 6.4, y: base0, w: 6.1, h: 0, line: { color: LINE, width: 1 } });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.4, y: 2.5, w: 2.45, h: 1.05, rectRadius: 0.1, fill: { color: 'E6F6F5' }, line: { color: 'E6F6F5' } });
  txt(s, f(syn.total, 1) + ' MDH', { x: 6.45, y: 2.55, w: 2.35, h: 0.55, fontSize: 24, bold: true, color: TEALD, align: 'center' });
  txt(s, 'valeur actualisée des synergies', { x: 6.45, y: 3.07, w: 2.35, h: 0.4, fontSize: 11, color: INK, align: 'center' });
  s.addNotes('[0:45] Disty croît presque deux fois plus vite que Disway et rentabilise mieux ses capitaux propres. Ses marques complètent celles de Disway : Asus, Acer, Canon, NVIDIA. À droite, les synergies, chiffrées prudemment : achats, fonctions support, logistique et financement. En rouge, une dyssynergie, car les constructeurs n’aiment pas dépendre d’un seul distributeur. Au total, environ 6,5 millions par an avant impôt, soit 64 millions de valeur actualisée, coûts d’intégration compris.'); }

// ================= 06 ÉVALUATION – FOOTBALL FIELD =================
{ const s = slide({ kicker: 'Étape 3 · Les 5 méthodes du cours', title: 'Toutes les méthodes placent Disty sous son cours de bourse', step: 2, src: 'Ke = 3,71 % (BDT 10 ans) + 0,767 × 6,7 % (prime AGR) + 2 % (taille, H) = 10,85 % ; CMPC 9,50 % ; g = 2 %. Multiples : panel de 6 distributeurs IT (médiane 9,4x).' });
  card(s, 0.6, 1.85, 12.13, 4.95);
  const X0 = 3.6, X1 = 12.2, V0 = 100, V1 = 420, sx = v => X0 + (v - V0) / (V1 - V0) * (X1 - X0);
  const rows = [['ANCC', 'Plancher patrimonial', R.ancc.vmi, R.ancc.vmi, NAVY], ['Valeur de rendement', 'Ke de 10 à 14 %', R.vr.sens['14%'] / D.shares * 1e6, R.vr.sens['10%'] / D.shares * 1e6, NAVY], ['DCF – méthode retenue', 'Scénarios prudent → optimiste', R.dcf_scen.prudent, R.dcf_scen.optimiste, TEAL], ['Goodwill', 'Rente 5 ans → perpétuelle', R.goodwill.pa_5, R.goodwill.pa_perp, NAVY], ['Multiples VE/EBITDA', 'Q1 → Q3 du panel', R.multiples.res['prudent (Q1)'].pa, R.multiples.res['optimiste (Q3)'].pa, NAVY]];
  const yTop = 2.55, rh = 0.76;
  [100, 150, 200, 250, 300, 350, 400].forEach(v => { s.addShape(pres.shapes.LINE, { x: sx(v), y: yTop - 0.05, w: 0, h: rows.length * rh, line: { color: 'EEF2F6', width: 0.75 } }); txt(s, String(v), { x: sx(v) - 0.3, y: yTop + rows.length * rh, w: 0.6, h: 0.3, fontSize: 10, color: MUTED, align: 'center' }); });
  rows.forEach(([n, d, lo, hi, c], i) => { const y = yTop + i * rh;
    txt(s, n, { x: 0.85, y: y + 0.05, w: 2.7, h: 0.35, fontSize: 13, bold: true, color: c === TEAL ? TEALD : INK });
    txt(s, d, { x: 0.85, y: y + 0.38, w: 2.7, h: 0.3, fontSize: 10.5, color: MUTED });
    const w = Math.max(sx(hi) - sx(lo), 0.12);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: sx(lo), y: y + 0.17, w, h: 0.42, rectRadius: 0.08, fill: { color: c }, line: { color: c } });
    if (lo === hi) txt(s, f(lo, 0), { x: sx(hi) + 0.1, y: y + 0.17, w: 1.0, h: 0.42, fontSize: 12, bold: true, valign: 'middle' });
    else txt(s, f(lo, 0) + ' – ' + f(hi, 0), { x: sx(lo), y: y + 0.17, w: w - 0.12, h: 0.42, fontSize: 12, bold: true, color: 'FFFFFF', align: 'right', valign: 'middle' }); });
  const dy = yTop + 2 * rh; s.addShape(pres.shapes.OVAL, { x: sx(dcf.par_action) - 0.09, y: dy + 0.29, w: 0.18, h: 0.18, fill: { color: 'FFFFFF' }, line: { color: INK, width: 1.5 } });
  const vline = (v, c, lab, dash) => { s.addShape(pres.shapes.LINE, { x: sx(v), y: yTop - 0.12, w: 0, h: rows.length * rh + 0.12, line: { color: c, width: 2, dashType: dash } }); txt(s, lab, { x: sx(v) - 0.65, y: 1.95, w: 1.3, h: 0.48, fontSize: 10.5, bold: true, color: c, align: 'center', valign: 'bottom' }); };
  vline(prix.plafond_pa, TEALD, 'Max. synergies\n296', 'dash');
  vline(350, AMBER, 'Cours\n350', 'solid');
  vline(400, RED, 'Offre cash\n400', 'dash');
  txt(s, 'Axe : DH par action Disty', { x: 0.85, y: yTop + rows.length * rh, w: 2.6, h: 0.28, fontSize: 10, color: MUTED });
  s.addNotes('[0:55] Troisième étape : l’évaluation, avec les cinq méthodes du cours, dans l’ordre. L’ANCC donne 162 dirhams : c’est un plancher, car un distributeur n’a presque pas d’actifs. Le rendement, le DCF, le goodwill et les multiples donnent entre 185 et 295 dirhams. Le point blanc marque notre valeur centrale : 232 dirhams en DCF. La ligne orange est le cours, à 350 dirhams. Même en ajoutant toutes les synergies, on n’atteint que 296 dirhams, et une offre en cash devrait monter à environ 400. Le marché paie déjà Disty plus cher que sa valeur intrinsèque.'); }

// ================= 07 DCF =================
{ const s = slide({ kicker: 'Étape 3 · Choix de la méthode', title: 'Pourquoi le DCF ? La croissance de Disty consomme son cash', step: 2, src: 'BP 2026-2030 (H) : croissance de 12 % → 5 %, marge EBITDA 6 %, BFR 41,8 % du CA. FCF = EBIT(1−t) + DAP − CapEx − ΔBFR (formule du cours). VT = FCF normatif × 1,02 / (9,50 % − 2 %).' });
  card(s, 0.6, 1.85, 7.0, 4.95);
  txt(s, 'Résultat d’exploitation après IS vs free cash-flow (MDH)', { x: 0.9, y: 2.0, w: 6.5, h: 0.4, fontSize: 14, bold: true, color: NAVY });
  const rows = dcf.rows;
  s.addChart(pres.charts.BAR, [{ name: 'EBIT après IS', labels: rows.map(r => String(r.annee)), values: rows.map(r => +r.nopat.toFixed(1)) }, { name: 'Free cash-flow', labels: rows.map(r => String(r.annee)), values: rows.map(r => +r.fcf.toFixed(1)) }],
    { x: 0.8, y: 2.4, w: 6.6, h: 4.3, barDir: 'col', barGrouping: 'clustered', chartColors: [SOFT, TEAL], showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0.0', showLegend: true, legendPos: 'b', legendFontSize: 12, legendFontFace: BODY, barGapWidthPct: 45, ...CH });
  // pont VE -> par action
  card(s, 7.9, 1.85, 4.83, 2.75, INK);
  const br = [['VE', f(dcf.ev, 0)], ['− DN − div.', f(-(D.nd25 + D.div25), 0)], ['Fonds propres', f(dcf.equity, 0)]];
  br.forEach(([l, v], i) => { const x = 8.1 + i * 1.53;
    txt(s, v, { x, y: 2.1, w: 1.45, h: 0.6, fontSize: 24, bold: true, color: i === 2 ? TEAL : 'FFFFFF', align: 'center' });
    txt(s, l, { x, y: 2.7, w: 1.45, h: 0.35, fontSize: 11, color: SOFT, align: 'center' }); });
  txt(s, f(dcf.par_action, 0) + ' DH / action', { x: 8.1, y: 3.2, w: 4.45, h: 0.6, fontSize: 28, bold: true, color: 'FFFFFF', align: 'center' });
  txt(s, 'Fourchette de 183 à 286 DH · VT = ' + pc(dcf.pv_vt / dcf.ev, 0) + ' de la VE', { x: 8.1, y: 3.82, w: 4.45, h: 0.35, fontSize: 11.5, color: SOFT, align: 'center' });
  const why = [[FA.FaChessKnight, 'C’est la logique d’un acquéreur majoritaire : les flux futurs'], [FA.FaArrowsRotate, 'C’est la seule méthode qui modélise la croissance et le BFR'], [FA.FaPuzzlePiece, 'Elle permet d’ajouter la valeur des synergies'], [FA.FaScaleBalanced, 'Elle n’est pas la plus flatteuse : elle donne moins que les multiples']];
  for (let i = 0; i < why.length; i++) { const y = 4.78 + i * 0.52; await badge(s, why[i][0], 7.95, y, 0.42, i === 3 ? AMBER : TEAL); txt(s, why[i][1], { x: 8.5, y, w: 4.2, h: 0.42, fontSize: 12.5, valign: 'middle' }); }
  s.addNotes('[0:50] Pourquoi retenir le DCF ? Regardez 2026 : Disty dégage 32 millions de résultat, mais son free cash-flow est quasi nul, car chaque dirham de croissance immobilise 42 centimes de BFR. Seul le DCF voit ce mécanisme. On obtient une valeur d’entreprise de 338 millions, et 232 millions de fonds propres après la dette et le dividende. Nous ne l’avons pas choisi pour son résultat : il donne moins que les multiples. Les multiples nous servent de contrôle de cohérence.'); }

// ================= 08 LE MOMENT CLÉ (dark) =================
{ const s = slide({ kicker: 'Étape 4 · Mode de paiement', title: 'Payer en cash détruit de la valeur. Payer en actions en crée.', step: 3, dark: true, src: 'Base 2025 pro forma, synergies en régime de croisière ; dette d’acquisition à 4,31 % (BAM) ; EBITDA Disway = consensus 121,3 MDH (H). Valeur créée = part des actionnaires de Disway dans (V Disway + V Disty + synergies) − V Disway.' });
  const cols = [['Cash à 400 DH', cr['Numéraire 400 DH'].gain, fin['Numéraire (bloc + OPA)'], RED], ['Mixte 50/50', cr['Mixte 50/50'].gain, fin['Mixte 50/50'], AMBER], ['Actions 10 : 19', cr['Échange (parité retenue)'].gain, fin["Échange d'actions (fusion)"], TEAL]];
  const base = 3.75, sc = 0.0135;
  s.addShape(pres.shapes.LINE, { x: 0.7, y: base, w: 7.0, h: 0, line: { color: '3B5578', width: 1 } });
  cols.forEach(([l, v, fz, c], i) => { const x = 1.0 + i * 2.3, w = 1.6, h = Math.abs(v) * sc;
    s.addShape(pres.shapes.RECTANGLE, { x, y: v >= 0 ? base - h : base, w, h, fill: { color: c }, line: { color: c } });
    const inside = v < 0 && h > 0.9;
    txt(s, (v > 0 ? '+' : '') + f(v, 0), { x: x - 0.3, y: v >= 0 ? base - h - 0.75 : (inside ? base + h - 0.8 : base + h + 0.05), w: w + 0.6, h: 0.7, fontSize: 34, bold: true, color: inside ? 'FFFFFF' : c, align: 'center', valign: 'middle' });
    txt(s, l, { x: x - 0.3, y: v >= 0 ? base + 0.1 : base - 0.42, w: w + 0.6, h: 0.35, fontSize: 13, bold: true, color: 'FFFFFF', align: 'center' }); });
  txt(s, 'MDH de valeur créée pour les actionnaires de Disway', { x: 0.7, y: 1.8, w: 7, h: 0.35, fontSize: 12, color: SOFT });
  // levier
  txt(s, 'Dette nette / EBITDA après l’opération', { x: 8.3, y: 1.8, w: 4.4, h: 0.35, fontSize: 12, color: SOFT });
  cols.forEach(([l, v, fz, c], i) => { const y = 2.3 + i * 0.85, w = fz.levier / 4.5 * 4.2;
    txt(s, l, { x: 8.3, y, w: 4.3, h: 0.3, fontSize: 11.5, color: 'FFFFFF' });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.3, y: y + 0.32, w, h: 0.32, rectRadius: 0.06, fill: { color: c }, line: { color: c } });
    txt(s, f(fz.levier, 1) + 'x', { x: 8.3 + w + 0.08, y: y + 0.3, w: 0.8, h: 0.36, fontSize: 14, bold: true, color: c, valign: 'middle' }); });
  const lx = 8.3 + 2.5 / 4.5 * 4.2; s.addShape(pres.shapes.LINE, { x: lx, y: 2.25, w: 0, h: 2.6, line: { color: 'FFFFFF', width: 1.25, dashType: 'dash' } });
  txt(s, 'plafond 2,5x (O4)', { x: lx - 0.8, y: 4.88, w: 1.6, h: 0.3, fontSize: 10.5, color: 'FFFFFF', align: 'center' });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 5.6, w: 12.03, h: 1.2, rectRadius: 0.12, fill: { color: '15315A' }, line: { color: '15315A' } });
  await badge(s, FA.FaLightbulb, 0.95, 5.84, 0.72, AMBER);
  txt(s, [{ text: 'Le piège de la relution : ', options: { bold: true, color: AMBER } }, { text: `le cash fait monter le BPA de 20 %, mais il fait payer 103 MDH de trop. En actions, la prime de marché de Disty est payée avec des actions Disway, que le même marché valorise lui aussi avec une prime : les deux primes se neutralisent.`, options: { color: 'FFFFFF' } }], { x: 1.9, y: 5.7, w: 10.6, h: 1.0, fontSize: 14, valign: 'middle' });
  s.addNotes('[0:55] C’est le cœur de l’étude. Si Disway rachète Disty en cash à 400 dirhams, elle paie 103 millions de plus que la valeur qu’elle reçoit, et sa dette monte à 4,2 fois l’EBITDA, bien au-delà du plafond de 2,5. Pourtant le bénéfice par action augmenterait de 20 % : c’est le piège de la relution, qui ne garantit pas la création de valeur. Si Disway paie en actions, la prime de marché de Disty est réglée avec des actions Disway, elles aussi valorisées avec une prime. Résultat : 50 millions de valeur créée et une dette limitée à 1,8 fois l’EBITDA.'); }

// ================= 09 PARITÉ (pictogramme) =================
{ const s = slide({ kicker: 'Étape 4 · Parité d’échange', title: '10 actions Disway pour 19 actions Disty', step: 3, src: 'Cours « parité d’échange » : valeurs à la même date et selon les mêmes méthodes. DCF Disway (CMPC 8,73 %) : annexe B du rapport. Rompus : cession sur le marché (mécanisme Sanlam-Allianz).' });
  card(s, 0.6, 1.85, 7.3, 4.95);
  const sq = 0.36, g = 0.08;
  for (let i = 0; i < 19; i++) { const x = 0.95 + (i % 5) * (sq + g), y = 2.35 + Math.floor(i / 5) * (sq + g); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: sq, h: sq, rectRadius: 0.05, fill: { color: TEAL }, line: { color: TEAL } }); }
  txt(s, '19 actions Disty', { x: 0.95, y: 4.15, w: 2.3, h: 0.35, fontSize: 13, bold: true, color: TEALD });
  txt(s, '× ' + f(par.vu_ab, 0) + ' DH = 4 412 DH', { x: 0.95, y: 4.48, w: 2.6, h: 0.3, fontSize: 11.5, color: MUTED });
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 3.4, y: 2.85, w: 1.0, h: 0.6, fill: { color: AMBER }, line: { color: AMBER } });
  for (let i = 0; i < 10; i++) { const x = 4.75 + (i % 5) * (sq + g), y = 2.57 + Math.floor(i / 5) * (sq + g); s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: sq, h: sq, rectRadius: 0.05, fill: { color: NAVY }, line: { color: NAVY } }); }
  txt(s, '10 actions Disway', { x: 4.75, y: 4.15, w: 2.4, h: 0.35, fontSize: 13, bold: true, color: NAVY });
  txt(s, '× ' + f(par.vu_abs, 0) + ' DH = 4 414 DH', { x: 4.75, y: 4.48, w: 2.6, h: 0.3, fontSize: 11.5, color: MUTED });
  const kp = [[f(par.n_new, 0), 'actions nouvelles'], [f(par.prime_fusion, 1) + ' MDH', 'prime de fusion'], ['+' + pc(par.prime_marche, 1), 'prime / cours Disty']];
  kp.forEach(([b, l], i) => { const x = 0.95 + i * 2.3; txt(s, b, { x, y: 5.2, w: 2.2, h: 0.55, fontSize: 22, bold: true, color: INK }); txt(s, l, { x, y: 5.75, w: 2.2, h: 0.35, fontSize: 12, color: MUTED }); });
  txt(s, `Rapport DCF : ${f(par.vu_ab, 2)} / ${f(par.vu_abs, 2)} = ${f(par.exact, 4)} ≈ 10/19`, { x: 0.95, y: 6.2, w: 6.8, h: 0.35, fontSize: 12, italic: true, color: NAVY });
  // contributions
  card(s, 8.2, 1.85, 4.53, 4.95);
  txt(s, 'Poids de Disty dans l’ensemble', { x: 8.45, y: 2.0, w: 4.1, h: 0.4, fontSize: 14, bold: true, color: NAVY });
  const c = R.contrib; const ck = Object.keys(c);
  ck.forEach((k, i) => { const y = 2.5 + i * 0.58, v = c[k], w = v / 0.26 * 2.4, last = k.startsWith('Part');
    txt(s, last ? 'Part reçue' : k.replace(' 2025', ''), { x: 8.45, y, w: 1.55, h: 0.4, fontSize: 11.5, bold: last, valign: 'middle', color: last ? AMBER : INK });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.0, y: y + 0.08, w, h: 0.26, rectRadius: 0.05, fill: { color: last ? AMBER : SOFT }, line: { color: last ? AMBER : SOFT } });
    txt(s, pc(v), { x: 10.05 + w, y, w: 0.75, h: 0.4, fontSize: 11.5, bold: true, valign: 'middle', color: last ? AMBER : INK }); });
  s.addNotes('[0:50] Pour la parité, le cours impose d’évaluer les deux sociétés à la même date et avec les mêmes méthodes. Nous avons donc aussi valorisé Disway par DCF : 441 dirhams par action. Dix-neuf actions Disty valent autant que dix actions Disway, d’où une parité de 10 pour 19. Disway émet 525 321 actions, avec une prime de fusion de 179 millions. À droite, le contrôle d’équité : les actionnaires de Disty reçoivent 21,8 % de l’ensemble, en plein dans leur contribution, entre 19,8 et 23,9 %. Ils gagnent aussi 12,8 % par rapport au cours.'); }

// ================= 10 MISE EN ŒUVRE =================
{ const s = slide({ kicker: 'Étapes 5-6 · Mise en œuvre', title: 'Une opération amicale, encadrée par le Conseil de la Concurrence', step: 4, src: 'Loi 104-12 modifiée par la loi 40-21 ; décret 2-23-273 (seuils 1,2 Md DH / 400 MDH) ; loi 26-03 (OPA, seuil de 40 %). Calendrier : hypothèse (H).' });
  const tl = [[FA.FaHandshake, 'Déc. 26 – janv. 27', 'Approche · NDA « clean team » · LOI'], [FA.FaMagnifyingGlass, 'Févr. – mars 27', 'DD : stocks, créances, contrats constructeurs'], [FA.FaGavel, 'Mars – juil. 27', 'Conseil de la Concurrence (60 + 90 j), AMMC'], [FA.FaFileSignature, 'Juil. – août 27', 'AGE (2/3) · closing · cotation'], [FA.FaRocket, 'Sept. – déc. 27', 'Plan d’intégration des 100 jours']];
  s.addShape(pres.shapes.LINE, { x: 1.2, y: 2.25, w: 10.9, h: 0, line: { color: SOFT, width: 2 } });
  for (let i = 0; i < tl.length; i++) { const x = 0.65 + i * 2.45; await badge(s, tl[i][0], x + 0.73, 1.92, 0.66, i === 2 ? AMBER : (i === 4 ? TEAL : NAVY));
    txt(s, tl[i][1], { x, y: 2.68, w: 2.1, h: 0.32, fontSize: 12.5, bold: true, color: NAVY, align: 'center' });
    txt(s, tl[i][2], { x, y: 3.0, w: 2.1, h: 0.62, fontSize: 11.5, color: INK, align: 'center' }); }
  card(s, 0.6, 3.95, 7.2, 2.85);
  txt(s, 'Conditions suspensives', { x: 0.9, y: 4.08, w: 6.6, h: 0.4, fontSize: 14, bold: true, color: NAVY });
  const cs = [['Conseil de la Concurrence', 'CA Maroc cumulé ≈ 2,2 Md DH ; part de marché possiblement > 40 %', AMBER], ['Constructeurs clés', 'Clauses de changement de contrôle (HP, Lenovo, Microsoft)', NAVY], ['Fondateur de Disty', 'Vote en AGE, lock-up, non-concurrence, rétention', NAVY], ['Commissaire à la fusion et AGE', 'Validation de la parité 10/19', NAVY]];
  cs.forEach(([a, b, c], i) => { const y = 4.55 + i * 0.55; s.addShape(pres.shapes.OVAL, { x: 0.92, y: y + 0.12, w: 0.18, h: 0.18, fill: { color: c }, line: { color: c } });
    txt(s, [{ text: a + ' — ', options: { bold: true } }, { text: b, options: { color: MUTED } }], { x: 1.22, y, w: 6.45, h: 0.45, fontSize: 12, valign: 'middle' }); });
  card(s, 8.1, 3.95, 4.63, 2.85, INK);
  txt(s, 'INTÉGRATION DIFFÉRENCIÉE', { x: 8.35, y: 4.1, w: 4.2, h: 0.35, fontSize: 12, bold: true, color: TEAL, charSpacing: 2 });
  txt(s, [{ text: 'Back-office commun', options: { bold: true, color: 'FFFFFF', breakLine: true } }, { text: 'logistique · SI · trésorerie · achats', options: { color: SOFT, breakLine: true } }, { text: ' ', options: { breakLine: true, fontSize: 6 } }, { text: 'Front-office distinct', options: { bold: true, color: 'FFFFFF', breakLine: true } }, { text: 'marque Disty · équipes · constructeurs', options: { color: SOFT, breakLine: true } }, { text: ' ', options: { breakLine: true, fontSize: 6 } }, { text: 'KPI : synergies ≥ 5 MDH/an · CA conservé ≥ 97 %', options: { color: AMBER, bold: true } }], { x: 8.35, y: 4.5, w: 4.2, h: 2.2, fontSize: 13 });
  s.addNotes('[0:50] Pour la mise en œuvre, nous recommandons une approche amicale : la valeur de Disty repose sur son fondateur et ses équipes. Nous commençons par un accord de confidentialité avec une « clean team », puisque les deux sociétés sont concurrentes. Le point orange est le principal risque : le Conseil de la Concurrence. La notification est obligatoire et la part de marché cumulée pourrait dépasser 40 %. D’où notre modèle d’intégration : back-office mis en commun, front-office séparé. On protège ainsi les synergies, les relations avec les constructeurs et la concurrence.'); }

// ================= 11 MATRICE =================
{ const s = slide({ kicker: 'Décision · Comparaison des scénarios', title: 'La fusion en actions obtient le meilleur score', src: 'Notes de 1 (défavorable) à 5 (favorable), fondées sur les résultats chiffrés du rapport (partie 8.1).' });
  const SC = [['Création de valeur', 0.30, [3, 1, 2, 4]], ['Rapidité', 0.20, [1, 5, 4, 4]], ['Solidité financière', 0.20, [4, 1, 3, 5]], ['Exécution / intégration', 0.15, [3, 3, 3, 3]], ['Risque réglementaire', 0.15, [5, 2, 2, 2]]];
  const tot = [0, 1, 2, 3].map(j => SC.reduce((a, r) => a + r[1] * r[2][j], 0));
  const scen = ['Croissance\ninterne', 'Cash\n(OPA)', 'Mixte\n50/50', 'Fusion\n(actions)'];
  card(s, 0.6, 1.85, 12.13, 4.95);
  scen.forEach((t, j) => txt(s, t, { x: 4.5 + j * 2.0, y: 2.0, w: 1.9, h: 0.6, fontSize: 13, bold: true, align: 'center', color: j === 3 ? TEALD : INK }));
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.5 + 3 * 2.0 + 0.05, y: 1.95, w: 1.8, h: 4.75, rectRadius: 0.12, fill: { color: 'E6F6F5' }, line: { color: 'E6F6F5' } });
  scen.forEach((t, j) => { if (j === 3) txt(s, t, { x: 4.5 + j * 2.0, y: 2.0, w: 1.9, h: 0.6, fontSize: 13, bold: true, align: 'center', color: TEALD }); });
  SC.forEach(([l, w, v], i) => { const y = 2.75 + i * 0.6;
    txt(s, l, { x: 0.9, y, w: 2.6, h: 0.45, fontSize: 13, valign: 'middle' });
    txt(s, pc(w, 0), { x: 3.5, y, w: 0.8, h: 0.45, fontSize: 12, color: MUTED, valign: 'middle', align: 'center' });
    v.forEach((sc, j) => { for (let k = 0; k < 5; k++) { const on = k < sc; s.addShape(pres.shapes.OVAL, { x: 4.85 + j * 2.0 + k * 0.25, y: y + 0.13, w: 0.19, h: 0.19, fill: { color: on ? (j === 3 ? TEAL : NAVY) : 'E2E8F0' }, line: { color: on ? (j === 3 ? TEAL : NAVY) : 'E2E8F0' } }); } }); });
  s.addShape(pres.shapes.LINE, { x: 0.9, y: 5.82, w: 11.5, h: 0, line: { color: LINE, width: 1 } });
  txt(s, 'Score pondéré', { x: 0.9, y: 5.95, w: 3, h: 0.55, fontSize: 15, bold: true, valign: 'middle' });
  tot.forEach((t, j) => txt(s, f(t, 2), { x: 4.5 + j * 2.0, y: 5.9, w: 1.9, h: 0.65, fontSize: 26, bold: true, align: 'center', valign: 'middle', color: j === 3 ? TEALD : (j === 1 ? RED : INK) }));
  s.addNotes('[0:40] Nous avons comparé les quatre scénarios sur cinq critères pondérés, issus des objectifs du client. La fusion en actions l’emporte avec 3,75 sur 5 : c’est la seule option qui crée de la valeur, et c’est la plus solide financièrement. La croissance interne arrive deuxième, sûre mais lente. Le cash arrive dernier. Le risque réglementaire est le même pour les trois options externes, car il dépend du rapprochement lui-même, pas de son mode de paiement.'); }

// ================= 12 RECOMMANDATION =================
{ const s = slide({ dark: true });
  txt(s, 'NOTRE RECOMMANDATION', { x: 0.7, y: 0.55, w: 8, h: 0.4, fontSize: 13, bold: true, color: TEAL, charSpacing: 3 });
  txt(s, 'Fusionner Disty en actions, à 10 pour 19, sous conditions', { x: 0.7, y: 0.95, w: 12, h: 0.9, fontSize: 32, bold: true, color: 'FFFFFF' });
  const recs = [[FA.FaCodeMerge, 'Fusion-absorption en actions', '525 321 actions nouvelles · +50 MDH de valeur · levier de 1,8x', TEAL], [FA.FaBan, 'Pas de rachat en cash', 'Au-delà de 296 DH par action, il détruit de la valeur', RED], [FA.FaEarthAfrica, 'Croissance interne en Afrique', 'Elle complète la fusion : un débouché pour les marques Disty', TEAL], [FA.FaShieldHalved, 'Trois conditions', 'Conseil de la Concurrence · constructeurs · fondateur de Disty', AMBER]];
  for (let i = 0; i < recs.length; i++) { const x = 0.7 + (i % 2) * 6.1, y = 2.2 + Math.floor(i / 2) * 1.75;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 5.85, h: 1.5, rectRadius: 0.12, fill: { color: '15315A' }, line: { color: '15315A' } });
    await badge(s, recs[i][0], x + 0.3, y + 0.38, 0.75, recs[i][3]);
    txt(s, recs[i][1], { x: x + 1.3, y: y + 0.25, w: 4.4, h: 0.45, fontSize: 18, bold: true, color: 'FFFFFF' });
    txt(s, recs[i][2], { x: x + 1.3, y: y + 0.72, w: 4.4, h: 0.6, fontSize: 13, color: SOFT }); }
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.7, y: 5.85, w: 11.95, h: 0.95, rectRadius: 0.47, fill: { color: AMBER }, line: { color: AMBER } });
  txt(s, 'Une bonne cible ne fait pas une bonne opération : c’est le mode de paiement qui décide de la valeur créée.', { x: 0.9, y: 5.85, w: 11.55, h: 0.95, fontSize: 17, bold: true, color: INK, align: 'center', valign: 'middle' });
  txt(s, 'Prochaine étape : mandat du conseil de surveillance, puis approche du fondateur de Disty (déc. 2026). Point d’arrêt si la part de marché cumulée dépasse nettement 50 %.', { x: 0.7, y: 6.95, w: 11.3, h: 0.35, fontSize: 10.5, color: '7E93B0' });
  s.addNotes('[0:45] Notre recommandation tient en quatre points. Premièrement, fusionner Disty en actions, à 10 pour 19 : 50 millions de valeur créée, avec une dette limitée à 1,8 fois l’EBITDA. Deuxièmement, ne pas racheter en cash, car au-delà de 296 dirhams on détruit de la valeur. Troisièmement, continuer la croissance interne en Afrique, en complément. Quatrièmement, poser trois conditions : le feu vert du Conseil de la Concurrence, l’accord des constructeurs et l’engagement du fondateur de Disty. Ce que nous retenons : une bonne cible ne fait pas une bonne opération, c’est le mode de paiement qui fait la différence. Merci pour votre attention, nous répondons à vos questions.'); }

await pres.writeFile({ fileName: path.join(__dirname, '..', 'Presentation_Disway_Disty.pptx') });
console.log('ok', N, 'slides');
})();
