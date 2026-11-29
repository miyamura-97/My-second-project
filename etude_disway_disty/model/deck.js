// Présentation PowerPoint – synthèse du rapport (10 minutes)
const fs = require('fs'); const path = require('path');
const NM = process.env.NODE_MODULES_DIR ? process.env.NODE_MODULES_DIR + "/" : "";
const pptxgen = require(NM + 'pptxgenjs');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'results.json')));
const D = R.D, W = R.W, syn = R.synergies, prix = R.prix, par = R.parite, fin = R.financement, cr = R.creation, dcf = R.dcf, wacc = R.wacc;
const f = (x, d = 1) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const pc = (x, d = 1) => f(x * 100, d) + ' %';

const NAVY = '14325C', TEAL = '0F8B8D', ORANGE = 'E07A1F', INK = '1F2937', MUTED = '5B6573', LIGHT = 'EEF3F8', TEALL = 'E3F2F2', WHITE = 'FFFFFF';
const pres = new pptxgen(); pres.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5
pres.title = 'Disway – Disty Technologies : étude de croissance';
pres.theme = { headFontFace: 'Calibri', bodyFontFace: 'Calibri' };
const SW = 13.333;
let n = 0;
function base(title, src) {
  const s = pres.addSlide(); n++;
  s.background = { color: WHITE };
  s.addText(title, { x: 0.6, y: 0.35, w: 12.1, h: 0.8, fontSize: 28, bold: true, color: NAVY, isTextBox: true, margin: 0, valign: 'middle' });
  if (src) s.addText(src, { x: 0.6, y: 7.0, w: 11.2, h: 0.3, fontSize: 9, color: MUTED, isTextBox: true, margin: 0 });
  s.addText(String(n), { x: 12.3, y: 7.0, w: 0.5, h: 0.3, fontSize: 9, color: MUTED, align: 'right', isTextBox: true, margin: 0 });
  return s;
}
function stat(s, x, y, w, big, label, color = NAVY, fill = LIGHT) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 1.35, fill: { color: fill }, line: { color: fill }, rectRadius: 0.08 });
  s.addText(big, { x: x + 0.15, y: y + 0.1, w: w - 0.3, h: 0.7, fontSize: 28, bold: true, color, isTextBox: true, margin: 0, valign: 'middle' });
  s.addText(label, { x: x + 0.15, y: y + 0.78, w: w - 0.3, h: 0.5, fontSize: 12, color: INK, isTextBox: true, margin: 0, valign: 'top' });
}
function bullets(s, items, x, y, w, h, size = 15) {
  s.addText(items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1, paraSpaceAfter: 6 } })), { x, y, w, h, fontSize: size, color: INK, valign: 'top', isTextBox: true, margin: 0.05 });
}
function table(s, rows, opt) {
  const head = rows[0].map(t => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY } } }));
  const body = rows.slice(1).map((r, ri) => r.map((t, ci) => {
    const o = { color: INK, fill: { color: ri % 2 ? 'F7F9FB' : WHITE } };
    if (opt.hl && opt.hl.includes(ri)) { o.bold = true; o.fill = { color: TEALL }; }
    return { text: t, options: o };
  }));
  s.addTable([head, ...body], { x: opt.x, y: opt.y, w: opt.w, colW: opt.colW, fontSize: opt.fs || 12, border: { type: 'solid', pt: 0.5, color: 'C9D2DC' }, valign: 'middle', align: 'center', margin: 0.05, rowH: opt.rowH });
}
const chartTxt = { catAxisLabelColor: MUTED, valAxisLabelColor: MUTED, catAxisLabelFontFace: 'Calibri', valAxisLabelFontFace: 'Calibri', dataLabelFontFace: 'Calibri', catAxisLabelFontSize: 11, valAxisLabelFontSize: 10, dataLabelFontSize: 11, valGridLine: { color: 'E5E7EB', size: 0.5 }, catGridLine: { style: 'none' } };

// ---------- 1. Titre ----------
{ const s = pres.addSlide(); n++; s.background = { color: NAVY };
  s.addText('ENCG Casablanca · Option CAC · Fusions et acquisitions', { x: 0.8, y: 0.7, w: 11, h: 0.4, fontSize: 14, color: 'BFD3E6', isTextBox: true, margin: 0 });
  s.addText('Disway : croître par l’interne, l’acquisition ou la fusion ?', { x: 0.8, y: 2.0, w: 11.5, h: 1.6, fontSize: 40, bold: true, color: WHITE, isTextBox: true, margin: 0 });
  s.addText('Étude de cas : rapprochement avec Disty Technologies', { x: 0.8, y: 3.7, w: 11, h: 0.6, fontSize: 22, color: '9FE0DF', isTextBox: true, margin: 0 });
  s.addText('Cabinet de conseil en stratégie et finance · Données au 29 novembre 2026', { x: 0.8, y: 6.3, w: 11, h: 0.4, fontSize: 13, color: 'BFD3E6', isTextBox: true, margin: 0 });
  s.addNotes('Bonjour à tous. Nous avons joué le rôle d’un cabinet de conseil mandaté par Disway, le premier distributeur informatique du Maroc. La question du client est simple : comment relancer sa croissance, et faut-il passer par la croissance interne, une acquisition ou une fusion ? Nous avons appliqué le processus du cours à un cas réel, celui d’un rapprochement avec Disty Technologies, son principal concurrent coté. [30 secondes]'); }

// ---------- 2. Démarche ----------
{ const s = base('Notre démarche suit le processus du cours', 'Sources : programme FA S9 (Objectifs 1 à 10) ; supports « Évaluation des entreprises », « Parité d’échange », « Traitement comptable des fusions ».');
  const steps = [['1', 'Planification\nstratégique'], ['2', 'Recherche\nde cibles'], ['3', 'Évaluation'], ['4', 'Structuration\n& parité'], ['5', 'Approche, DD,\nnégociation, closing'], ['6', 'Intégration\n& synergies']];
  const w = 1.85, g = 0.18, x0 = 0.6;
  steps.forEach(([k, t], i) => { const x = x0 + i * (w + g);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.7, w, h: 1.6, fill: { color: i === 2 || i === 3 ? TEAL : NAVY }, line: { color: WHITE }, rectRadius: 0.1 });
    s.addText(k, { x, y: 1.8, w, h: 0.5, fontSize: 22, bold: true, color: WHITE, align: 'center', isTextBox: true, margin: 0 });
    s.addText(t, { x: x + 0.05, y: 2.3, w: w - 0.1, h: 0.9, fontSize: 14, color: WHITE, align: 'center', valign: 'middle', isTextBox: true, margin: 0 }); });
  s.addText('Méthodes d’évaluation, dans l’ordre du cours', { x: 0.6, y: 3.75, w: 6, h: 0.4, fontSize: 16, bold: true, color: NAVY, isTextBox: true, margin: 0 });
  bullets(s, ['ANCC (approche patrimoniale)', 'Valeur de rendement', 'DCF (flux de trésorerie actualisés)', 'Goodwill (méthode mixte)', 'Multiples (VE/EBITDA)'], 0.6, 4.2, 5.8, 2.4);
  s.addText('Règles de travail', { x: 7.0, y: 3.75, w: 5.6, h: 0.4, fontSize: 16, bold: true, color: NAVY, isTextBox: true, margin: 0 });
  bullets(s, ['Données réelles et sourcées : comptes 2025, S1 2026, AMMC, Bourse de Casablanca', 'Hypothèses signalées (H) et regroupées en annexe du rapport', 'Calculs reproductibles (modèle unique pour le rapport et la présentation)'], 7.0, 4.2, 5.7, 2.4);
  s.addNotes('Nous avons respecté l’ordre du cours, sans ajouter d’étape. D’abord la planification stratégique et la recherche de cibles. Puis l’évaluation, avec les cinq méthodes dans l’ordre du support : ANCC, rendement, DCF, goodwill et multiples. Ensuite la structuration et la parité, puis l’approche, la due diligence et le closing, et enfin l’intégration. Toutes les données sont sourcées, et chaque hypothèse est signalée dans le rapport. [40 secondes]'); }

// ---------- 3. Client ----------
{ const s = base('Disway grandit à l’international mais recule au Maroc', 'Sources : Disway, RFA 2025 ; Boursenews (résultats 2024-2025, S1 2026) ; Infomédiaire. Objectifs : hypothèses de mission (H).');
  stat(s, 0.6, 1.4, 2.9, f(W.ca25, 0) + ' MDH', 'CA consolidé 2025 (+9 %)');
  stat(s, 3.7, 1.4, 2.9, '−1,4 %', 'CA Maroc 2025 (−7 % au S1 2026)', ORANGE);
  stat(s, 6.8, 1.4, 2.9, pc(W.rex25 / W.ca25), 'Marge d’exploitation (6,7 % en 2023)', ORANGE);
  stat(s, 9.9, 1.4, 2.85, '98 %', 'Résultat distribué en dividende');
  s.addText('Objectifs fixés avec le client', { x: 0.6, y: 3.1, w: 12, h: 0.4, fontSize: 16, bold: true, color: NAVY, isTextBox: true, margin: 0 });
  table(s, [['Objectif', 'Cible (H)'], ['O1 · Relancer la croissance au Maroc', 'CA Maroc ≥ 2,2 Md DH en 2028'], ['O2 · Consolider le leadership', 'CA groupe ≈ 3 Md DH'], ['O3 · Enrichir le portefeuille de marques', 'Gaming, IA, impression'], ['O4 · Préserver la solidité financière', 'Dette nette / EBITDA < 2,5x'], ['O5 · Créer de la valeur par action', 'Valeur créée > 0, BPA relutif']], { x: 0.6, y: 3.55, w: 12.1, colW: [6.6, 5.5], fs: 13, rowH: 0.42 });
  s.addNotes('Voici le client. Disway a dépassé 2 milliards de dirhams de chiffre d’affaires en 2025. Mais attention : toute la croissance vient de l’international. Au Maroc, l’activité recule de 1,4 % en 2025, puis de 7 % au premier semestre 2026. La marge d’exploitation s’érode, et Disway distribue presque tout son résultat en dividendes, ce qui limite sa capacité à financer une acquisition en cash. Nous en avons tiré cinq objectifs, dont le plus important est de relancer la croissance au Maroc sans fragiliser le bilan. [50 secondes]'); }

// ---------- 4. Options & cible ----------
{ const s = base('La croissance interne est lente ; Disty est la cible la plus pertinente', 'Sources : communiqués annuels 2025 (Boursenews, Medias24) ; calculs du cabinet (capitaux employés Disway = 43 % du CA).');
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.4, w: 4.6, h: 5.3, fill: { color: LIGHT }, line: { color: LIGHT }, rectRadius: 0.08 });
  s.addText('Croissance interne : le coût du temps', { x: 0.85, y: 1.55, w: 4.2, h: 0.5, fontSize: 16, bold: true, color: NAVY, isTextBox: true, margin: 0 });
  s.addText([{ text: 'Pour générer +638 MDH de CA (la taille de Disty), il faudrait :', options: { breakLine: true } }], { x: 0.85, y: 2.1, w: 4.2, h: 0.8, fontSize: 14, color: INK, isTextBox: true, margin: 0 });
  s.addText(f(R.interne.besoin, 0) + ' MDH', { x: 0.85, y: 2.9, w: 4.2, h: 0.7, fontSize: 32, bold: true, color: TEAL, isTextBox: true, margin: 0 });
  s.addText('de capitaux employés (BFR)', { x: 0.85, y: 3.55, w: 4.2, h: 0.4, fontSize: 13, color: INK, isTextBox: true, margin: 0 });
  s.addText(f(R.interne.annees_9pct, 1) + ' à ' + f(R.interne.annees_5pct, 1) + ' ans', { x: 0.85, y: 4.1, w: 4.2, h: 0.7, fontSize: 32, bold: true, color: TEAL, isTextBox: true, margin: 0 });
  s.addText('à 9 % ou 5 % de croissance par an, avec un concurrent qui continue de grandir', { x: 0.85, y: 4.75, w: 4.2, h: 0.8, fontSize: 13, color: INK, isTextBox: true, margin: 0 });
  table(s, [['Cible potentielle', 'Logique', 'Décision'],
    ['Disty Technologies', 'Horizontale : n°2 du secteur, +16,5 % de CA', 'Retenue'],
    ['Microdata', 'Verticale : intégrateur, client des distributeurs', 'Écartée'],
    ['Distributeur d’Afrique de l’Ouest', 'Géographique, non coté', 'Écartée (pas de données)'],
    ['S2M, M2M, Involys', 'Diversification vers l’édition', 'Écartée (autre métier)']], { x: 5.6, y: 1.4, w: 7.1, colW: [2.4, 3.1, 1.6], fs: 13, rowH: 0.55, hl: [0] });
  bullets(s, ['Même métier, marques complémentaires (Asus, Acer, Canon, NVIDIA)', 'Les deux sociétés sont cotées et indépendantes : données complètes'], 5.6, 4.6, 7.1, 1.6, 14);
  s.addNotes('Avant d’acheter, il faut regarder l’alternative interne. Un distributeur immobilise environ 43 % de son chiffre d’affaires en capitaux. Faire grossir Disway de la taille de Disty demanderait donc environ 275 millions de dirhams et trois à cinq ans. Nous avons ensuite comparé quatre cibles. Microdata est un client des distributeurs, et l’acheter créerait un conflit avec le réseau de Disway. Les cibles africaines ne publient pas de données, et les éditeurs exercent un autre métier. Disty est la plus cohérente : même métier, marques complémentaires, et deux sociétés cotées. [45 secondes]'); }

// ---------- 5. Disty & synergies ----------
{ const s = base('Disty : plus dynamique, et des synergies réelles mais modestes', 'Sources : Disty, communiqués 2025 et S1 2026 ; AMMC ; BAM (taux débiteurs T3 2026). Synergies : hypothèses (H) du cabinet.');
  stat(s, 0.6, 1.4, 2.3, f(D.ca25, 0) + ' MDH', 'CA 2025 (+16,5 %)', TEAL, TEALL);
  stat(s, 3.05, 1.4, 2.3, f(D.ebitda25, 1) + ' MDH', 'EBITDA 2025 (marge 6,0 %)', TEAL, TEALL);
  stat(s, 0.6, 2.95, 2.3, f(D.rn25, 1) + ' MDH', 'Résultat net (+33,6 %)', TEAL, TEALL);
  stat(s, 3.05, 2.95, 2.3, '350 DH', 'Cours · capitalisation 349 MDH', TEAL, TEALL);
  bullets(s, ['Fondateur : 29,8 % ; flottant : 67,5 %', 'Point faible : BFR lourd (dette nette de 86 à 154 MDH au S1 2026)'], 0.6, 4.55, 4.8, 1.6, 13);
  s.addChart(pres.charts.BAR, [{ name: 'Synergies (MDH/an)', labels: ['Achats (+0,3 pt de marge)', 'Fonctions support', 'Logistique mutualisée', 'Ventes en Afrique', 'Financières (taux BFR)', 'Dyssynergies (−3 % CA)'], values: [syn.rows[4].achats, syn.rows[4].structure, syn.rows[4].logistique, syn.rows[4].revenus, syn.rows[4].financieres, syn.rows[4].dyssyn] }],
    { x: 5.7, y: 1.35, w: 7.0, h: 4.2, barDir: 'bar', chartColors: [TEAL, TEAL, TEAL, TEAL, TEAL, ORANGE], invertedColors: [ORANGE], showValue: true, dataLabelFormatCode: '0.0', dataLabelPosition: 'outEnd', showLegend: false, showTitle: true, title: 'Synergies en régime de croisière (MDH/an, avant impôt)', titleFontSize: 13, titleColor: NAVY, titleFontFace: 'Calibri', valAxisHidden: true, ...chartTxt, catAxisOrientation: 'maxMin', catAxisLabelPos: 'low' });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 5.7, y: 5.7, w: 7.0, h: 1.0, fill: { color: LIGHT }, line: { color: LIGHT }, rectRadius: 0.08 });
  s.addText([{ text: 'Valeur actualisée des synergies : ', options: { bold: false } }, { text: f(syn.total, 1) + ' MDH', options: { bold: true, color: TEAL } }, { text: ` (≈ ${f(syn.par_action, 0)} DH/action), coûts d’intégration et libération de BFR compris`, options: {} }], { x: 5.9, y: 5.75, w: 6.7, h: 0.9, fontSize: 14, color: INK, isTextBox: true, margin: 0, valign: 'middle' });
  s.addNotes('Disty croît deux fois plus vite que Disway, avec 638 millions de chiffre d’affaires et un bénéfice en hausse d’un tiers. Nous avons chiffré les synergies prudemment : environ 5,5 millions d’EBITDA par an, surtout sur les achats, les fonctions support et la logistique. Nous avons aussi intégré une dyssynergie, car les constructeurs n’aiment pas dépendre d’un seul distributeur. Une fois actualisées, et après les coûts d’intégration, les synergies valent environ 64 millions de dirhams. [45 secondes]'); }

// ---------- 6. Évaluation (5 méthodes) ----------
{ const s = base('Cinq méthodes : la valeur intrinsèque de Disty reste sous son cours', `Paramètres : BDT 10 ans 3,71 % (Le Seco) ; prime de risque 6,7 % (AGR) ; bêta désendetté 0,64 (Damodaran) ; prime de taille 2 % (H) ; IS 20 %.`);
  s.addImage({ path: path.join(__dirname, 'charts', 'football.png'), x: 0.5, y: 1.3, w: 8.2, h: 3.69 });
  table(s, [['Méthode', 'DH/action'], ['ANCC', f(R.synthese.ANCC, 0)], ['Valeur de rendement', f(R.synthese['Valeur de rendement'], 0)], ['DCF (central)', f(dcf.par_action, 0)], ['Goodwill', f(R.goodwill.pa_5, 0) + '–' + f(R.goodwill.pa_perp, 0)], ['Multiples VE/EBITDA (9,4x)', f(R.multiples.res['médian'].pa, 0)], ['Cours de bourse', '350']], { x: 9.0, y: 1.4, w: 3.75, colW: [2.55, 1.2], fs: 12, rowH: 0.42, hl: [2] });
  stat(s, 0.6, 5.25, 3.8, 'Ke ' + pc(wacc.ke, 2), 'Coût des capitaux propres (MEDAF)');
  stat(s, 4.6, 5.25, 3.8, 'CMPC ' + pc(wacc.wacc, 2), 'avec g = 2 %');
  stat(s, 8.6, 5.25, 4.15, '11,9x', 'VE/EBITDA du cours, contre 9,4x pour les pairs', ORANGE);
  s.addNotes('Nous avons appliqué les cinq méthodes du cours. L’ANCC donne 162 dirhams : c’est un plancher, car un distributeur a très peu d’actifs. La valeur de rendement, le goodwill et les multiples donnent entre 230 et 290 dirhams. Le DCF central donne 232 dirhams. Toutes les méthodes restent sous le cours de bourse de 350 dirhams. Au cours actuel, Disty se paie près de 12 fois son EBITDA, contre 9,4 fois pour les grands distributeurs internationaux : le marché marocain intègre donc une prime. [50 secondes]'); }

// ---------- 7. DCF & choix ----------
{ const s = base('Méthode retenue : le DCF, car la croissance consomme du cash', 'BP 2026-2030 (H) : croissance de 12 % à 5 %, marge EBITDA 6 %, BFR 41,8 % du CA ; FCF = EBIT(1−t) + DAP − CapEx − ΔBFR (formule du cours).');
  const rows = dcf.rows;
  s.addChart(pres.charts.BAR, [{ name: 'EBIT après IS', labels: rows.map(r => String(r.annee)), values: rows.map(r => +r.nopat.toFixed(1)) }, { name: 'Free cash-flow', labels: rows.map(r => String(r.annee)), values: rows.map(r => +r.fcf.toFixed(1)) }],
    { x: 0.5, y: 1.3, w: 6.6, h: 4.2, barDir: 'col', barGrouping: 'clustered', chartColors: [NAVY, TEAL], showValue: true, dataLabelFormatCode: '0.0', dataLabelPosition: 'outEnd', showLegend: true, legendPos: 'b', legendFontSize: 11, legendFontFace: 'Calibri', showTitle: true, title: 'Disty : résultat vs free cash-flow (MDH)', titleFontSize: 13, titleColor: NAVY, titleFontFace: 'Calibri', valAxisHidden: true, ...chartTxt });
  table(s, [['DCF (MDH)', 'Montant'], ['FCF actualisés 2026-30', f(dcf.sum_pv, 1)], ['Valeur terminale actualisée', f(dcf.pv_vt, 1)], ['Valeur d’entreprise', f(dcf.ev, 1)], ['− Dette nette − dividende', f(-(D.nd25 + D.div25), 1)], ['Fonds propres', f(dcf.equity, 1)], ['Par action (DH)', f(dcf.par_action, 0) + ' (183–286)']], { x: 7.5, y: 1.35, w: 5.25, colW: [3.25, 2.0], fs: 12, rowH: 0.38, hl: [5] });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.5, y: 4.25, w: 5.25, h: 2.45, fill: { color: TEALL }, line: { color: TEALL }, rectRadius: 0.08 });
  s.addText([{ text: 'Pourquoi le DCF', options: { bold: true, color: TEAL, breakLine: true } },
    { text: 'C’est la logique d’un acquéreur majoritaire (les flux futurs)', options: { bullet: true, breakLine: true } },
    { text: 'C’est la seule méthode qui modélise la croissance et le BFR', options: { bullet: true, breakLine: true } },
    { text: 'Elle permet d’ajouter la valeur des synergies', options: { bullet: true, breakLine: true } },
    { text: 'Ce n’est pas la plus favorable : elle donne moins que les multiples', options: { bullet: true } }], { x: 7.7, y: 4.35, w: 4.95, h: 2.25, fontSize: 13, color: INK, isTextBox: true, margin: 0, valign: 'top', paraSpaceAfter: 4 });
  s.addText('En 2026, le FCF est presque nul : chaque dirham de croissance mobilise 42 centimes de BFR.', { x: 0.6, y: 5.7, w: 6.5, h: 0.9, fontSize: 14, italic: true, color: NAVY, isTextBox: true, margin: 0 });
  s.addNotes('Nous retenons le DCF comme méthode principale, et nous ne la choisissons pas pour son résultat : elle donne moins que les multiples. Nous la retenons parce que c’est la seule qui voit le vrai problème d’un distributeur. Regardez le graphique : en 2026, Disty dégage 32 millions de résultat, mais un free cash-flow quasi nul, car la croissance est absorbée par le BFR. La valeur des fonds propres ressort à 232 millions, soit 232 dirhams par action, dans une fourchette de 183 à 286 selon les scénarios. Les multiples servent de contrôle de cohérence. [50 secondes]'); }

// ---------- 8. Constat : mode de paiement ----------
{ const s = base('Payer en cash détruit de la valeur ; payer en actions en crée', 'Base 2025 pro forma, synergies en régime de croisière ; dette d’acquisition à 4,31 % ; EBITDA Disway = consensus 121,3 MDH (H).');
  stat(s, 0.6, 1.4, 2.95, f(prix.plafond_pa, 0) + ' DH', 'Prix max : DCF + 100 % des synergies', TEAL, TEALL);
  stat(s, 0.6, 2.9, 2.95, '350 DH', 'Cours actuel de Disty', ORANGE);
  stat(s, 0.6, 4.4, 2.95, '400 DH', 'Offre en cash réaliste (+14 %)', ORANGE);
  const ks = ['Numéraire 400 DH', 'Échange 10 pour 19', 'Mixte 50/50'];
  s.addChart(pres.charts.BAR, [{ name: 'Valeur créée (MDH)', labels: ks, values: [cr['Numéraire 400 DH'].gain, cr['Échange (parité retenue)'].gain, cr['Mixte 50/50'].gain].map(v => +v.toFixed(0)) }],
    { x: 3.85, y: 1.3, w: 4.5, h: 4.5, barDir: 'col', chartColors: [ORANGE, TEAL, ORANGE], invertedColors: [ORANGE], showValue: true, dataLabelFormatCode: '+0;−0', dataLabelPosition: 'outEnd', showLegend: false, showTitle: true, title: 'Valeur créée pour les actionnaires de Disway (MDH)', titleFontSize: 12, titleColor: NAVY, titleFontFace: 'Calibri', valAxisHidden: true, ...chartTxt });
  const fe = fin["Échange d'actions (fusion)"], fc = fin['Numéraire (bloc + OPA)'], fm = fin['Mixte 50/50'];
  table(s, [['', 'Cash', 'Mixte', 'Actions'], ['Relution BPA', '+' + pc(fc.relution, 0), '+' + pc(fm.relution, 0), '+' + pc(fe.relution, 0)], ['DN / EBITDA', f(fc.levier, 1) + 'x', f(fm.levier, 1) + 'x', f(fe.levier, 1) + 'x'], ['Dilution', '0 %', pc(fm.dilution, 0), pc(fe.dilution, 0)]], { x: 8.65, y: 1.45, w: 4.1, colW: [1.4, 0.9, 0.9, 0.9], fs: 12, rowH: 0.45 });
  s.addText('Le cash est le plus relutif (+20 %), mais il fait payer 103 MDH de trop et porte le levier à 4,2x. En actions, la prime de marché de Disty est payée avec des actions Disway que le marché valorise aussi avec une prime.', { x: 8.65, y: 3.55, w: 4.1, h: 2.9, fontSize: 13, color: INK, isTextBox: true, margin: 0, valign: 'top' });
  s.addNotes('Voici le constat central de l’étude. En ajoutant toutes les synergies, Disty vaut au maximum 296 dirhams par action pour Disway. Or l’action cote 350 dirhams, et une offre en cash devrait proposer environ 400 dirhams pour réussir. Payer en cash détruirait donc 103 millions de valeur, même si le bénéfice par action augmente de 20 % : la relution comptable ne garantit pas la création de valeur. Le levier monterait aussi à 4,2 fois l’EBITDA. En revanche, si l’on paie en actions Disway, que le marché valorise lui aussi avec une prime, on crée environ 50 millions de valeur. [55 secondes]'); }

// ---------- 9. Parité ----------
{ const s = base('Parité retenue : 10 actions Disway pour 19 actions Disty', 'Valeurs déterminées à la même date et selon les mêmes méthodes (cours « parité d’échange ») ; DCF Disway : CMPC 8,73 % (annexe B du rapport).');
  const crit = Object.entries(par.criteres);
  table(s, [['Critère', 'Disty', 'Disway', 'Rapport'], ...crit.map(([k, v]) => [k, f(v[0], 0), f(v[1], 0), f(v[2], 3)])], { x: 0.6, y: 1.35, w: 6.0, colW: [2.6, 1.1, 1.1, 1.2], fs: 12, rowH: 0.4, hl: [3] });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 4.4, w: 6.0, h: 2.3, fill: { color: LIGHT }, line: { color: LIGHT }, rectRadius: 0.08 });
  s.addText([{ text: `Rapport DCF : ${f(par.vu_ab, 2)} / ${f(par.vu_abs, 2)} = ${f(par.exact, 4)} ≈ 10/19`, options: { bold: true, color: NAVY, breakLine: true } },
    { text: `998 110 × 10/19 = ${f(par.n_new, 0)} actions nouvelles`, options: { bullet: true, breakLine: true } },
    { text: `Augmentation de capital : ${f(par.aug_cap, 1)} MDH · prime de fusion : ${f(par.prime_fusion, 1)} MDH`, options: { bullet: true, breakLine: true } },
    { text: `Équivalent de marché : ${f(par.equiv_marche, 0)} DH, soit une prime de ${pc(par.prime_marche, 1)} pour Disty`, options: { bullet: true } }], { x: 0.8, y: 4.5, w: 5.7, h: 2.1, fontSize: 13, color: INK, isTextBox: true, margin: 0, valign: 'top', paraSpaceAfter: 4 });
  const c = R.contrib; const ck = Object.keys(c);
  s.addChart(pres.charts.BAR, [{ name: 'Poids de Disty', labels: ck.map(k => k.replace(' 2025', '').replace('Part reçue (parité retenue)', 'Part reçue')), values: ck.map(k => +(c[k] * 100).toFixed(1)) }],
    { x: 7.0, y: 1.3, w: 5.75, h: 5.4, barDir: 'bar', chartColors: [NAVY, NAVY, NAVY, NAVY, NAVY, NAVY, ORANGE], showValue: true, dataLabelFormatCode: '0.0"%"', dataLabelPosition: 'outEnd', showLegend: false, showTitle: true, title: 'Contribution de Disty à l’ensemble (%)', titleFontSize: 13, titleColor: NAVY, titleFontFace: 'Calibri', valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 28, ...chartTxt, catAxisOrientation: 'maxMin' });
  s.addNotes('Pour la parité, le cours impose d’évaluer les deux sociétés à la même date et avec les mêmes méthodes. Nous avons donc aussi valorisé Disway par DCF : 441 dirhams par action. Le rapport est de 232 sur 441, soit 0,526, que nous arrondissons à 10 actions Disway pour 19 actions Disty. Disway émet ainsi 525 321 actions, avec une prime de fusion de 179 millions. Contrôle d’équité : les actionnaires de Disty reçoivent 21,8 % du nouvel ensemble, dans la fourchette de leur contribution, de 19,8 % à 23,9 %. Ils bénéficient aussi d’une prime de 12,8 % sur le cours. [55 secondes]'); }

// ---------- 10. Mise en œuvre ----------
{ const s = base('Mise en œuvre : une opération amicale, sous conditions', 'Loi 104-12 modifiée (40-21), décret 2-23-273 ; loi 26-03 (OPA, seuil de 40 %) ; AMMC. Calendrier : hypothèse (H).');
  const tl = [['Déc. 26 – janv. 27', 'Approche, NDA (« clean team »), LOI'], ['Févr. – mars 27', 'Due diligence : stocks, créances, contrats'], ['Mars – juil. 27', 'Conseil de la Concurrence (60 + 90 j), visa AMMC'], ['Juil. – août 27', 'AGE, closing, cotation des actions'], ['Sept. – déc. 27', 'Intégration : plan des 100 jours']];
  tl.forEach(([d, t], i) => { const x = 0.6 + i * 2.45;
    s.addShape(pres.shapes.OVAL, { x: x + 0.95, y: 1.45, w: 0.4, h: 0.4, fill: { color: i === 2 ? ORANGE : TEAL }, line: { color: WHITE } });
    if (i < 4) s.addShape(pres.shapes.LINE, { x: x + 1.35, y: 1.65, w: 2.05, h: 0, line: { color: 'B8C2CF', width: 1.5 } });
    s.addText(d, { x, y: 1.95, w: 2.3, h: 0.35, fontSize: 12, bold: true, color: NAVY, align: 'center', isTextBox: true, margin: 0 });
    s.addText(t, { x, y: 2.3, w: 2.3, h: 0.8, fontSize: 12, color: INK, align: 'center', isTextBox: true, margin: 0 }); });
  table(s, [['Conditions suspensives', 'Pourquoi'], ['Autorisation du Conseil de la Concurrence', 'CA Maroc cumulé ≈ 2,2 Md DH > 400 MDH ; part cumulée possiblement > 40 %'], ['Accord des constructeurs clés', 'Clauses de changement de contrôle (HP, Lenovo, Microsoft)'], ['Protocole avec le fondateur de Disty', 'Vote en AGE, lock-up, non-concurrence, rétention'], ['Rapport du commissaire et AGE (2/3)', 'Validation de la parité 10/19']], { x: 0.6, y: 3.4, w: 7.4, colW: [3.0, 4.4], fs: 12, rowH: 0.5 });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.3, y: 3.4, w: 4.45, h: 3.3, fill: { color: TEALL }, line: { color: TEALL }, rectRadius: 0.08 });
  s.addText([{ text: 'Intégration différenciée', options: { bold: true, color: TEAL, breakLine: true } },
    { text: 'Back-office commun : logistique, SI, trésorerie, achats', options: { bullet: true, breakLine: true } },
    { text: 'Front-office distinct : marque Disty, équipes, relations constructeurs', options: { bullet: true, breakLine: true } },
    { text: 'KPI : synergies ≥ 5 MDH/an, CA de Disty conservé ≥ 97 %, DN/EBITDA < 2,5x', options: { bullet: true } }], { x: 8.5, y: 3.5, w: 4.1, h: 3.1, fontSize: 13, color: INK, isTextBox: true, margin: 0, valign: 'top', paraSpaceAfter: 6 });
  s.addNotes('Pour la mise en œuvre, nous recommandons une approche amicale, car la valeur de Disty repose sur son fondateur et ses équipes. Il faut d’abord un accord de confidentialité avec une « clean team », puisque les deux sociétés sont concurrentes. Le principal risque est réglementaire : l’opération doit être notifiée au Conseil de la Concurrence, et la part de marché cumulée pourrait dépasser 40 %. D’où notre modèle d’intégration : back-office mis en commun, mais front-office distinct. Cela protège les synergies et répond aux préoccupations du Conseil. [50 secondes]'); }

// ---------- 11. Matrice ----------
{ const s = base('Comparaison des scénarios : la fusion obtient le meilleur score', 'Notes de 1 (défavorable) à 5 (favorable), fondées sur les résultats chiffrés du rapport (partie 8).');
  const SC = [['Création de valeur', 0.30, [3, 1, 2, 4]], ['Rapidité', 0.20, [1, 5, 4, 4]], ['Solidité financière', 0.20, [4, 1, 3, 5]], ['Exécution et intégration', 0.15, [3, 3, 3, 3]], ['Risque réglementaire', 0.15, [5, 2, 2, 2]]];
  const tot = [0, 1, 2, 3].map(j => SC.reduce((a, r) => a + r[1] * r[2][j], 0));
  table(s, [['Critère', 'Poids', 'Interne', 'Cash', 'Mixte', 'Fusion'], ...SC.map(r => [r[0], pc(r[1], 0), ...r[2].map(String)]), ['Score pondéré', '100 %', ...tot.map(t => f(t, 2))]], { x: 0.6, y: 1.4, w: 7.4, colW: [2.6, 0.9, 0.95, 0.95, 0.95, 1.05], fs: 13, rowH: 0.5, hl: [5] });
  s.addChart(pres.charts.BAR, [{ name: 'Score', labels: ['Croissance interne', 'Cash (OPA)', 'Mixte 50/50', 'Fusion (actions)'], values: tot.map(t => +t.toFixed(2)) }],
    { x: 8.3, y: 1.3, w: 4.45, h: 4.0, barDir: 'col', chartColors: [NAVY, ORANGE, ORANGE, TEAL], showValue: true, dataLabelFormatCode: '0.00', dataLabelPosition: 'outEnd', showLegend: false, valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 5, ...chartTxt });
  s.addText('La croissance interne arrive deuxième : elle ne détruit pas de valeur, mais elle est trop lente pour relancer le Maroc. Nous la gardons en complément de la fusion, pour l’Afrique.', { x: 0.6, y: 5.4, w: 12.1, h: 1.1, fontSize: 15, color: NAVY, italic: true, isTextBox: true, margin: 0 });
  s.addNotes('Nous avons synthétisé les quatre scénarios dans une matrice pondérée. La fusion obtient le meilleur score, 3,75 sur 5 : c’est la seule option qui crée de la valeur, et elle garde un levier faible. La croissance interne arrive deuxième, car elle est sûre mais lente. L’acquisition en cash arrive dernière. Le risque réglementaire est le même pour les trois options externes, car il dépend du rapprochement lui-même. [40 secondes]'); }

// ---------- 12. Recommandation ----------
{ const s = pres.addSlide(); n++; s.background = { color: NAVY };
  s.addText('Notre recommandation', { x: 0.6, y: 0.4, w: 12, h: 0.8, fontSize: 30, bold: true, color: WHITE, isTextBox: true, margin: 0 });
  const recs = [['1', 'Fusion-absorption de Disty par Disway, en actions', 'Parité 10 pour 19 · 525 321 actions nouvelles · +50 MDH de valeur créée · levier de 1,8x'], ['2', 'Renoncer au rachat en numéraire', 'Au-delà de 296 DH par action, il détruit de la valeur ; le marché exige plus de 350 DH'], ['3', 'Poursuivre la croissance interne en Afrique', 'Elle complète la fusion : les marques Disty y trouvent un débouché'], ['4', 'Sous conditions', 'Conseil de la Concurrence (engagements), accord des constructeurs, protocole avec le fondateur']];
  recs.forEach(([k, t, d], i) => { const y = 1.45 + i * 1.3;
    s.addShape(pres.shapes.OVAL, { x: 0.7, y: y + 0.1, w: 0.7, h: 0.7, fill: { color: i === 3 ? ORANGE : TEAL }, line: { color: NAVY } });
    s.addText(k, { x: 0.7, y: y + 0.1, w: 0.7, h: 0.7, fontSize: 20, bold: true, color: WHITE, align: 'center', valign: 'middle', isTextBox: true, margin: 0 });
    s.addText(t, { x: 1.7, y, w: 10.9, h: 0.5, fontSize: 20, bold: true, color: WHITE, isTextBox: true, margin: 0 });
    s.addText(d, { x: 1.7, y: y + 0.5, w: 10.9, h: 0.5, fontSize: 15, color: 'BFD3E6', isTextBox: true, margin: 0 }); });
  s.addText('Prochaine étape : mandat du conseil de surveillance, puis approche du fondateur de Disty (décembre 2026). Point d’arrêt si la part de marché cumulée dépasse nettement 50 %.', { x: 0.6, y: 6.6, w: 12.1, h: 0.6, fontSize: 13, color: '9FE0DF', isTextBox: true, margin: 0 });
  s.addNotes('Pour conclure, nous recommandons quatre choses à Disway. Premièrement, une fusion-absorption de Disty payée en actions, à la parité de 10 pour 19 : elle crée environ 50 millions de valeur et garde un levier de 1,8 fois. Deuxièmement, renoncer au rachat en cash, qui ferait payer trop cher. Troisièmement, poursuivre en parallèle la croissance interne en Afrique. Quatrièmement, poser des conditions strictes : l’autorisation du Conseil de la Concurrence, l’accord des constructeurs et un engagement du fondateur de Disty. Ce que nous retenons de ce cas : une bonne cible ne fait pas toujours une bonne opération, et le mode de paiement peut décider de la création de valeur. Merci, nous sommes prêts pour vos questions. [45 secondes]'); }

pres.writeFile({ fileName: path.join(__dirname, '..', 'Presentation_Disway_Disty.pptx') }).then(f => console.log('written', f));
