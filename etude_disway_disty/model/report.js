// Génération du rapport Word – Étude Disway / Disty Technologies
const fs = require('fs');
const path = require('path');
const NM = process.env.NODE_MODULES_DIR ? process.env.NODE_MODULES_DIR + "/" : "";
const docx = require(NM + 'docx');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel,
  BorderStyle, ShadingType, ImageRun, PageBreak, TableOfContents, Footer, Header, PageNumber, LevelFormat, TabStopType } = docx;

const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'results.json')));
const D = R.D, W = R.W;
const f = (x, d = 1) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const pc = (x, d = 1) => f(x * 100, d) + ' %';
const NAVY = '14325C', TEAL = '0F8B8D', LIGHT = 'E8EEF5', ORANGE = 'E07A1F';
const CW = 9638;

// ---------- helpers ----------
function runs(text, base = {}) {
  // **gras** et _italique_ simples
  const out = []; const re = /(\*\*[^*]+\*\*|__[^_]+__)/g; let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith('**')) out.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else out.push(new TextRun({ text: t.slice(2, -2), italics: true, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}
const P = (t, o = {}) => new Paragraph({ children: runs(t, o.run || {}), alignment: o.align || AlignmentType.JUSTIFIED, spacing: { after: 120, line: 276 }, ...(o.p || {}) });
const H1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)], pageBreakBefore: true });
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const H3 = t => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(t)] });
const B = (t, lvl = 0) => new Paragraph({ numbering: { reference: 'bul', level: lvl }, children: runs(t), spacing: { after: 60, line: 264 }, alignment: AlignmentType.LEFT });
let NI = 1; const NEWLIST = () => { NI++; };
const N = (t) => new Paragraph({ numbering: { reference: 'num', level: 0, instance: NI }, children: runs(t), spacing: { after: 60, line: 264 } });
const SRC = t => new Paragraph({ children: runs(t, { size: 17, italics: true, color: '555555' }), spacing: { before: 40, after: 160 } });
const FORM = t => new Paragraph({ children: runs(t, { bold: true, color: NAVY }), alignment: AlignmentType.CENTER, spacing: { before: 80, after: 120 } });
const BOX = (title, lines) => new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [CW],
  rows: [new TableRow({ children: [new TableCell({
    width: { size: CW, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, fill: 'EAF4F4', color: 'auto' },
    margins: { top: 120, bottom: 120, left: 180, right: 180 },
    borders: { top: { style: BorderStyle.SINGLE, size: 6, color: TEAL }, bottom: { style: BorderStyle.SINGLE, size: 6, color: TEAL }, left: { style: BorderStyle.SINGLE, size: 6, color: TEAL }, right: { style: BorderStyle.SINGLE, size: 6, color: TEAL } },
    children: [new Paragraph({ children: [new TextRun({ text: title, bold: true, color: TEAL })], spacing: { after: 80 } }),
      ...lines.map(l => new Paragraph({ children: runs(l), spacing: { after: 60 }, alignment: AlignmentType.LEFT }))]
  })] })]
});
function T(headers, rows, widths, o = {}) {
  const tot = widths.reduce((a, b) => a + b, 0); widths = widths.map(w => Math.round(w * CW / tot));
  widths[widths.length - 1] += CW - widths.reduce((a, b) => a + b, 0);
  const brd = { style: BorderStyle.SINGLE, size: 4, color: 'B8C2CF' };
  const borders = { top: brd, bottom: brd, left: brd, right: brd };
  const cell = (txt, i, head, rowIdx, bold) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA }, borders,
    shading: head ? { type: ShadingType.CLEAR, fill: NAVY, color: 'auto' } : (bold ? { type: ShadingType.CLEAR, fill: LIGHT, color: 'auto' } : undefined),
    margins: { top: 50, bottom: 50, left: 80, right: 80 },
    children: String(txt).split('\n').map(line => new Paragraph({
      alignment: i === 0 ? AlignmentType.LEFT : (o.left && o.left.includes(i) ? AlignmentType.LEFT : AlignmentType.CENTER),
      children: runs(line, { size: 18, bold: head || bold, color: head ? 'FFFFFF' : undefined })
    }))
  });
  const tr = [new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, i, true)) })];
  rows.forEach((r, ri) => { const bold = o.boldRows && o.boldRows.includes(ri); tr.push(new TableRow({ children: r.map((c, i) => cell(c, i, false, ri, bold)) })); });
  return new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: widths, rows: tr });
}
const IMG = (file, w, h) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 },
  children: [new ImageRun({ type: 'png', data: fs.readFileSync(path.join(__dirname, 'charts', file)), transformation: { width: w, height: h } })] });
const CAP = t => new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: t, italics: true, size: 18, color: '444444' })], spacing: { after: 200 } });
const SP = () => new Paragraph({ children: [], spacing: { after: 60 } });

// ---------- valeurs dérivées ----------
const wacc = R.wacc, dcf = R.dcf, gw = R.goodwill, mu = R.multiples, syn = R.synergies, prix = R.prix, par = R.parite, fin = R.financement, cr = R.creation, dv = R.disway_val;
const evMktDisty = (D.mcap + D.nd25 + D.div25) / D.ebitda25;
const peDisty = D.mcap / D.rn25, peDisway = W.mcap / W.rn25;
const payoutW = W.div25 / W.rn25, payoutD = D.div25 / D.rn25;
const synRun = syn.rows[syn.rows.length - 1];
const finE = fin["Échange d'actions (fusion)"], finC = fin['Numéraire (bloc + OPA)'], finM = fin['Mixte 50/50'];
const crE = cr['Échange (parité retenue)'], crC = cr['Numéraire 400 DH'], crM = cr['Mixte 50/50'];
const hakamPost = 0.218 * W.shares / (W.shares + par.n_new);
const caMarocCombine = 1579 + D.ca25;

const C = [];
// ================= PAGE DE GARDE =================
C.push(new Paragraph({ spacing: { before: 1800, after: 0 }, alignment: AlignmentType.LEFT, children: [new TextRun({ text: 'ENCG Casablanca – Option CAC – S9', color: '555555', size: 22 })] }));
C.push(new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: 'Module Fusions et Acquisitions – Pr Mohammed IBRAHIMI', color: '555555', size: 22 })], spacing: { after: 900 } }));
C.push(new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: 'ÉTUDE STRATÉGIQUE', bold: true, size: 26, color: TEAL })], spacing: { after: 120 } }));
C.push(new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: 'Opportunité de croissance interne ou externe pour DISWAY', bold: true, size: 44, color: NAVY })], spacing: { after: 200 } }));
C.push(new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: 'Analyse d’un rapprochement avec Disty Technologies : cible, synergies, valorisation, structuration et recommandation', size: 26, color: '333333' })], spacing: { after: 1200 } }));
C.push(new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: 'Rapport de mission – Cabinet de conseil en stratégie et finance', size: 22 })] }));
C.push(new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: 'Données arrêtées au 29 novembre 2026 (comptes annuels 2025, semestriels 2026)', size: 22, color: '555555' })] }));
C.push(new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: 'Réalisé par : ………………………………………………', size: 22 })], spacing: { before: 600 } }));
C.push(new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: 'Année universitaire 2026-2027', size: 22 })] }));

// ================= SOMMAIRE =================
C.push(new Paragraph({ pageBreakBefore: true, children: [new TextRun({ text: 'Sommaire', bold: true, size: 32, color: NAVY })], spacing: { after: 200 } }));
C.push(new TableOfContents('Sommaire', { hyperlink: true, headingStyleRange: '1-2' }));
C.push(P('__Le sommaire se met à jour dans Word : clic droit > Mettre à jour les champs.__', { run: { size: 16, color: '777777' } }));

// ================= INTRODUCTION =================
C.push(H1('Introduction générale'));
C.push(P('Disway, premier distributeur de matériel informatique et télécom au Maroc, a franchi en 2025 la barre des 2 milliards de dirhams de chiffre d’affaires. Pourtant, sa croissance repose désormais presque entièrement sur l’international : l’activité au Maroc a reculé de 1,4 % en 2025 puis de 7 % au premier semestre 2026. Son principal concurrent coté, Disty Technologies, progresse au contraire de 16,5 % en 2025 et de 21 % au premier semestre 2026. Les dirigeants de Disway ont mandaté notre cabinet pour répondre à une question simple : **comment relancer la croissance, et faut-il passer par une croissance interne, une acquisition ou une fusion ?**'));
C.push(P('Ce rapport applique le processus de fusion-acquisition étudié en cours (programme FA S9) à ce cas réel. Nous partons de la planification stratégique du client, nous identifions et analysons les cibles, puis nous évaluons la cible retenue avec les méthodes du cours : ANCC, valeur de rendement, DCF, goodwill et multiples. Nous étudions ensuite la structuration de l’opération et la parité d’échange, la due diligence, la négociation, le cadre réglementaire et l’intégration. Le rapport se termine par une comparaison des scénarios et une recommandation chiffrée.'));
C.push(P('Notre conclusion principale va à l’encontre d’une intuition répandue. Disty est une bonne cible stratégique, mais son cours de bourse (350 DH) dépasse sa valeur intrinsèque estimée (232 DH par action en DCF). La valeur des synergies ne comble pas cet écart. Un rachat en numéraire avec prime détruirait donc de la valeur pour les actionnaires de Disway. Une **fusion-absorption rémunérée en actions**, avec une parité fixée sur les valeurs intrinsèques des deux sociétés, crée en revanche de la valeur et préserve la structure financière. C’est le scénario que nous recommandons, sous conditions.'));
C.push(H2('Convention de lecture : données réelles et hypothèses'));
C.push(P('Toutes les données présentées comme réelles proviennent de sources publiques citées : communiqués financiers, rapports AMMC, Bourse de Casablanca, presse financière. Les hypothèses sont signalées par la mention **(H)** et regroupées en annexe A. Les montants sont exprimés en millions de dirhams (MDH), sauf mention contraire. Les comptes de Disty sont des comptes sociaux ; ceux de Disway sont consolidés.'));
C.push(H2('Processus suivi'));
C.push(P('Le tableau ci-dessous montre comment chaque partie du rapport correspond aux étapes et aux méthodes du cours. Nous n’avons ajouté aucune étape.'));
C.push(T(['Étape du cours', 'Contenu dans le cours', 'Partie du rapport'], [
  ['Introduction et motivations (Obj. 1)', 'Croissance externe, synergies, panorama marocain', 'Partie 1 – Choix du cas'],
  ['1. Planification stratégique (Obj. 2)', 'Objectifs du client, options de croissance', 'Partie 2'],
  ['2. Recherche de cibles (Obj. 2)', 'Sélection, compatibilité, synergies', 'Partie 3'],
  ['Évaluation (Obj. 3 et support d’évaluation)', 'ANCC, rendement, DCF, goodwill, multiples, synthèse', 'Partie 4'],
  ['Structuration et financement (Obj. 4)', 'Numéraire, actions ou mixte, parité, comptabilisation', 'Partie 5'],
  ['3-6. Approche, due diligence, négociation, closing (Obj. 2, 5, 6)', 'LOI, NDA, due diligence, garanties, Conseil de la Concurrence', 'Partie 6'],
  ['7. Intégration (Obj. 9 et 10)', 'Plan des 100 jours, suivi des synergies, causes d’échec', 'Partie 7'],
  ['Décision', 'Comparaison des scénarios', 'Partie 8 – Recommandation'],
], [3, 3.6, 2.4], { left: [1, 2] }));

// ================= PARTIE 1 =================
C.push(H1('Partie 1 – Cadrage de la mission et choix du cas'));
C.push(H2('1.1 Cas pratiques étudiés'));
C.push(P('Avant de retenir un cas, nous avons comparé quatre situations réelles au Maroc. Nous avons privilégié les cas où le client et la cible publient des états financiers, condition indispensable pour appliquer les méthodes d’évaluation du cours sur des données vérifiables.'));
C.push(T(['Client → cible', 'Secteur', 'Données disponibles', 'Intérêt pédagogique', 'Limite principale'], [
  ['Disway → Disty Technologies', 'Distribution IT', 'Les deux sont cotées : comptes 2023-2025, S1 2026, prospectus d’IPO 2022', 'Synergies fortes, multiples, parité de fusion, contrôle des concentrations', 'Risque de concurrence (n°1 et n°2)'],
  ['Mutandis → Cartier Saada', 'Agroalimentaire', 'Les deux sont cotées', 'Diversification produits', 'Exercices décalés (avril-mars), cible familiale exportatrice à 98 %, synergies faibles'],
  ['Akdital → cliniques privées', 'Santé', 'Client coté, cibles non cotées', 'Croissance externe active', 'Cible impossible à valoriser sur données réelles ; dette nette de 4,2 Md DH'],
  ['Dari Couspate → semoulerie', 'Agroalimentaire', 'Client coté, cible non cotée', 'Intégration verticale', 'Opération déjà réalisée, montant non publié'],
], [2.2, 1.4, 2.4, 2.2, 2.4], { left: [1, 2, 3, 4] }));
C.push(SRC('Sources : communiqués financiers 2025 des sociétés (Boursenews, Medias24, AllAfrica) – voir bibliographie.'));
C.push(H2('1.2 Cas retenu et justification'));
C.push(P('Nous retenons **Disway (client) et Disty Technologies (cible)** pour quatre raisons :'));
C.push(B('**Données complètes et vérifiables** : les deux sociétés sont cotées à la Bourse de Casablanca, publient leurs comptes et ont des cours de marché. Toutes les méthodes du cours peuvent donc s’appliquer sur des chiffres réels.'));
C.push(B('**Logique stratégique claire** : les deux sociétés exercent le même métier sur le même marché. Les synergies peuvent être identifiées et chiffrées.'));
C.push(B('**Couverture complète du processus** : comme le client et la cible sont tous deux cotés, nous pouvons calculer une parité d’échange avec les mêmes méthodes, ce qu’exige le cours. Le cas mobilise aussi le contrôle des concentrations (Conseil de la Concurrence) et le droit des offres publiques (AMMC).'));
C.push(B('**Indépendance des deux sociétés** : nous n’avons trouvé aucun lien capitalistique ni commercial entre elles. Le seul lien est historique : le fondateur de Disty est passé par Distrisoft, l’une des deux sociétés à l’origine de Disway. Nous sommes donc dans le cas des « sociétés indépendantes » du cours sur le traitement comptable des fusions.'));
C.push(P('Ce cas est **hypothétique** : aucune opération entre Disway et Disty n’a été annoncée. Nous jouons le rôle du conseil de Disway qui étudie cette option parmi d’autres.'));

// ================= PARTIE 2 =================
C.push(H1('Partie 2 – Planification stratégique : le client et ses objectifs'));
C.push(H2('2.1 Présentation de Disway'));
C.push(P('Disway est née en 2010 de la fusion entre Distrisoft et Matel PC Market. Elle se présente comme le premier opérateur de la distribution en gros de matériel informatique et télécom au Maroc. Son modèle est celui d’un grossiste : elle achète auprès des constructeurs (HP, Lenovo, Dell, Microsoft, Cisco, Hisense…) et revend à un réseau d’environ 3 500 revendeurs, qui servent eux-mêmes les entreprises, les administrations et les particuliers. Le groupe compte environ 220 à 250 collaborateurs.'));
C.push(T(['Élément', 'Donnée'], [
  ['Cotation', 'Bourse de Casablanca (DWY), 1 885 762 actions de 100 DH de nominal'],
  ['Cours / capitalisation', `${f(W.price, 0)} DH (novembre 2026) / ${f(W.mcap, 0)} MDH`],
  ['Actionnariat (31/12/2025)', 'Hakam Abdellatif Finances 21,8 % ; RMA 9,9 % ; Millenium Ventures 9,6 % ; K. R. Benjelloun 7,5 % ; Groupe Azim 7,4 % ; autres blocs ; flottant ≈ 30 %'],
  ['Périmètre', 'Disway SA, Disway Logistic Services, Solarway, Disway Tunisie, Disway MEA (filiales à 100 %) ; bureaux en Côte d’Ivoire et en Mauritanie (2025)'],
  ['Positionnement 2025-2026', 'Montée vers le cloud, le réseau, le stockage et la cybersécurité (Hornetsecurity, 2026) ; expansion en Afrique'],
], [2.5, 7], { left: [1] }));
C.push(SRC('Sources : AMMC (fiche émetteur), Disway rapport financier annuel 2025, Bourse de Casablanca, Zonebourse, Medias24.'));
C.push(H2('2.2 Diagnostic financier'));
C.push(T(['MDH (consolidé)', '2023', '2024', '2025', 'Variation 2025'], [
  ['Chiffre d’affaires', f(W.ca23, 0), f(W.ca24, 0), f(W.ca25, 0), '+9,0 %'],
  ['dont Disway Maroc', 'n.d.', '1 601', '1 579', '−1,4 %'],
  ['Résultat d’exploitation', f(W.rex23, 0), f(W.rex24, 0), f(W.rex25, 0), '+4,9 %'],
  ['Marge d’exploitation', pc(W.rex23 / W.ca23), pc(W.rex24 / W.ca24), pc(W.rex25 / W.ca25), '−0,2 pt'],
  ['Résultat net part du groupe', f(W.rn23, 1), f(W.rn24, 0), f(W.rn25, 0), '+7,6 %'],
  ['Capitaux propres', 'n.d.', '675,9', '685,9', ''],
  ['Dette nette', 'n.d.', '207,5', '208,6', ''],
  ['Dividende par action (DH)', '35', '40', '44', ''],
], [3, 1.4, 1.4, 1.4, 1.6]));
C.push(SRC('Sources : Disway, rapports financiers annuels 2023 et 2025 ; Boursenews (résultats 2024 et 2025) ; Casabourse. n.d. = non disponible.'));
C.push(IMG('ca.png', 520, 223));
C.push(CAP('Figure 1 – Chiffre d’affaires de Disway et de Disty Technologies (MDH)'));
C.push(P('Quatre constats ressortent de ce diagnostic :'));
C.push(B(`**La croissance vient de l’international.** Le chiffre d’affaires consolidé progresse de 9 % en 2025 alors que l’activité au Maroc recule. Environ 24 % du chiffre d’affaires 2025 est réalisé hors du Maroc (2 076 − 1 579 = 497 MDH, avant éliminations), et environ 31 % au premier semestre 2026.`));
C.push(B(`**La rentabilité opérationnelle s’érode.** La marge d’exploitation est passée de ${pc(W.rex23 / W.ca23)} en 2023 à ${pc(W.rex25 / W.ca25)} en 2025. Le résultat net progresse surtout grâce au résultat financier et au résultat non courant.`));
C.push(B(`**La structure financière est solide.** La dette nette représente ${pc(W.nd25 / W.cp25, 0)} des capitaux propres, et les fonds propres couvrent environ 77 % des besoins de financement.`));
C.push(B(`**L’autofinancement est presque entièrement distribué.** Le dividende de 44 DH représente ${f(W.div25, 0)} MDH, soit ${pc(payoutW, 0)} du résultat net 2025. Disway peut donc difficilement financer une grosse acquisition en numéraire sans s’endetter.`));
C.push(H2('2.3 Marché et environnement concurrentiel'));
C.push(P('Le marché marocain des technologies de l’information et de la communication est estimé à 6,95 milliards de dollars en 2025 et 7,40 milliards en 2026, avec une croissance annuelle d’environ 6,4 % jusqu’en 2031 (Mordor Intelligence). Le cloud et la cybersécurité sont les segments les plus dynamiques. La stratégie nationale « Digital Morocco 2030 » vise 100 milliards de dirhams de PIB numérique, et les grands événements (CAN 2025, Coupe du monde 2030) soutiennent l’investissement en infrastructures (IDC).'));
C.push(P('La distribution de gros est concentrée. Selon le fondateur de Disty, les grands constructeurs concentrent leur distribution sur deux acteurs : Disway et Disty. Aucune part de marché officielle n’est publiée. Disway revendiquait par le passé « près de 40 % » du marché, mais ce chiffre ancien n’est pas daté et nous ne pouvons pas le vérifier. Pour 2026, le secteur doit gérer la hausse du prix des mémoires et des composants ainsi que des tensions sur le fret.'));
C.push(H2('2.4 Objectifs de développement du client'));
C.push(P('À partir du diagnostic et des orientations publiées par Disway, nous formulons cinq objectifs, validés avec le client dans le cadre de la mission. Les cibles chiffrées sont des **hypothèses de mission (H)**.'));
C.push(T(['Objectif', 'Indicateur cible (H)', 'Justification'], [
  ['O1 – Relancer la croissance au Maroc', 'CA Maroc ≥ 2,2 Md DH en 2028', 'Le marché national recule (−1,4 % en 2025, −7 % au S1 2026)'],
  ['O2 – Consolider le leadership', 'CA groupe ≈ 3 Md DH à horizon 2028-2030', 'Gagner du pouvoir de négociation face aux constructeurs'],
  ['O3 – Enrichir le portefeuille de marques', 'Nouvelles marques à valeur ajoutée (gaming, IA, impression)', 'Contrer l’érosion de la marge d’exploitation'],
  ['O4 – Préserver la solidité financière', 'Dette nette / EBITDA < 2,5x', 'Le BFR d’un distributeur est lourd et la politique de dividende généreuse'],
  ['O5 – Créer de la valeur par action', 'Opération relutive et valeur créée positive', 'Exigence des actionnaires de référence'],
], [2.8, 3, 3.6], { left: [1, 2] }));
C.push(H2('2.5 Options de croissance envisageables'));
C.push(P('Le cours distingue deux grandes voies de développement : la croissance interne, par ses propres moyens, et la croissance externe, par acquisition ou fusion. Nous retenons quatre options pour la suite de l’analyse :'));
NEWLIST(); C.push(N('**Croissance interne** : accélérer l’expansion en Afrique (Côte d’Ivoire, Mauritanie, Tunisie) et sur les nouveaux segments (cloud, cybersécurité) avec les ressources propres de Disway.'));
C.push(N('**Acquisition en numéraire** d’un concurrent : achat du bloc de contrôle puis offre publique sur le solde.'));
C.push(N('**Fusion-absorption** d’un concurrent, rémunérée en actions Disway.'));
C.push(N('**Offre mixte** : une partie en numéraire et une partie en actions.'));
C.push(P(`Pour comparer ces options, il faut un ordre de grandeur. Un distributeur immobilise environ ${pc(R.interne.ce_ratio_disway, 0)} de son chiffre d’affaires en capitaux employés : c’est le ratio de Disway en 2025, (685,9 + 208,6) / 2 076. Atteindre par croissance interne un chiffre d’affaires supplémentaire équivalent à celui de Disty (${f(D.ca25, 0)} MDH) demanderait donc environ **${f(R.interne.besoin, 0)} MDH de capitaux** et prendrait **${f(R.interne.annees_9pct, 1)} ans à 9 % de croissance par an**, ou **${f(R.interne.annees_5pct, 1)} ans à 5 %**. Le taux de 9 % est la croissance réelle de Disway en 2025 (2 076 / 1 905) ; le taux de 5 % est une hypothèse prudente, proche de sa croissance annuelle moyenne de 2023 à 2025 (≈ 5,4 %, soit (2 076 / 1 869,6)^(1/2) − 1). Pendant ce temps, Disty resterait un concurrent. Cet ordre de grandeur justifie d’étudier sérieusement la croissance externe, sans écarter la croissance interne.`));

// ================= PARTIE 3 =================
C.push(H1('Partie 3 – Recherche et analyse des cibles'));
C.push(H2('3.1 Critères de sélection'));
C.push(P('Nous avons filtré les cibles possibles selon cinq critères tirés des objectifs du client : (1) contribution à la croissance au Maroc (O1) ; (2) complémentarité de marques et de clients (O3) ; (3) taille compatible avec la capacité financière de Disway (O4) ; (4) disponibilité de l’information, nécessaire à une évaluation fiable ; (5) risque d’exécution et risque réglementaire acceptables.'));
C.push(H2('3.2 Des cibles potentielles à la cible retenue'));
C.push(T(['Cible potentielle', 'Logique', 'Atouts', 'Limites', 'Décision'], [
  ['Disty Technologies (DYT)', 'Horizontale : n°2 de la distribution IT', 'Croissance de 16,5 %, marques complémentaires, comptes publiés', 'Chevauchement de marques (HP, Lenovo, Microsoft), concurrence', '**Retenue**'],
  ['Microdata (MIC)', 'Verticale aval : intégrateur', 'Taille (CA 979 MDH), rentabilité', 'C’est un client des distributeurs : conflit avec le réseau de revendeurs de Disway', 'Écartée'],
  ['Distributeur IT d’Afrique de l’Ouest (non coté)', 'Géographique', 'Croissance du marché, cohérent avec la stratégie Afrique', 'Aucune donnée publique, risque de paiement et de change', 'Écartée à ce stade (relais de croissance interne)'],
  ['Éditeurs / services (S2M, M2M, Involys)', 'Diversification', 'Marges plus élevées', 'Métier différent, peu de synergies avec la distribution', 'Écartée'],
], [2.2, 2, 2.4, 2.6, 1.4], { left: [1, 2, 3] }));
C.push(SRC('Sources : communiqués annuels 2025 (Boursenews), Medias24, Challenge ; analyse du cabinet.'));
C.push(H2('3.3 Présentation de la cible : Disty Technologies'));
C.push(P(`Disty Technologies est un distributeur IT B2B à valeur ajoutée fondé par Younès El Himdy. Elle est introduite en bourse depuis juillet 2022 (marché alternatif, 284 DH par action, 171,7 MDH levés, souscription 1,34 fois). Elle distribue HP Inc., HPE/Aruba, Lenovo, Microsoft, Asus, Acer, Canon, NVIDIA, Eaton et Bitdefender à plus de 1 500 revendeurs, avec environ 70 collaborateurs. Son fondateur détient 29,8 % du capital, Ahmed Reda Chami 2,7 %, et le flottant 67,5 %.`));
C.push(T(['MDH (comptes sociaux)', '2023', '2024', '2025', 'S1 2026'], [
  ['Chiffre d’affaires', f(D.ca23, 1), f(D.ca24, 1), f(D.ca25, 1) + ' (+16,5 %)', '335,0 (+21 %)'],
  ['EBITDA', f(D.ebitda23, 1), '≈32,1', f(D.ebitda25, 1) + ' (+18,7 %)', '26,4'],
  ['Marge d’EBITDA', pc(D.ebitda23 / D.ca23), '≈5,9 %', pc(D.ebitda25 / D.ca25), '7,8 %'],
  ['Résultat d’exploitation', '29,2', f(D.rex24, 1), '≈' + f(D.rex25, 1), '24,8'],
  ['Résultat net', f(D.rn23, 1), f(D.rn24, 1), f(D.rn25, 1) + ' (+33,6 %)', '16,1'],
  ['Capitaux propres', 'n.d.', '175,6', f(D.cp25, 1), 'n.d.'],
  ['Endettement net', f(D.nd23, 1), f(D.nd24, 1), f(D.nd25, 1), f(D.nd_s1_26, 1)],
  ['Dividende par action (DH)', '15', '16,5', '19,5', ''],
], [3, 1.5, 1.5, 1.8, 1.6]));
C.push(SRC('Sources : Disty, communiqués annuels 2023-2025 et S1 2026 ; AMMC RFA 2024 ; Casabourse ; Infomédiaire. ≈ = valeur déduite par le cabinet (EBITDA 2024 et résultat d’exploitation 2025 à partir des taux de variation publiés).'));
C.push(P(`Disty a désormais une meilleure dynamique que Disway : sa croissance est plus forte, sa rentabilité des capitaux propres atteint ${pc(D.rn25 / D.cp25)} contre ${pc(W.rn25 / W.cp25)} pour Disway, et son endettement net a baissé de 139,5 à 86,4 MDH entre 2023 et 2025. Son point faible est le besoin en fonds de roulement : la dette nette a bondi à 153,6 MDH en juin 2026 à cause d’achats anticipés de stocks, avant la hausse des prix des composants.`));
C.push(H2('3.4 Analyse de compatibilité'));
C.push(T(['Dimension', 'Disway', 'Disty', 'Compatibilité'], [
  ['Métier', 'Grossiste IT et télécom', 'Grossiste IT à valeur ajoutée', 'Identique : forte'],
  ['Marques', 'HP, Lenovo, Dell, Microsoft, Cisco, Hisense', 'HP, HPE/Aruba, Lenovo, Microsoft, Asus, Acer, Canon, NVIDIA', 'Complémentaires pour Asus, Acer, Canon, NVIDIA et Aruba ; chevauchement pour HP, Lenovo et Microsoft'],
  ['Clients', '≈ 3 500 revendeurs', '> 1 500 revendeurs', 'Fort recouvrement probable : risque de cannibalisation'],
  ['Géographie', 'Maroc, Tunisie, Afrique de l’Ouest', 'Maroc uniquement (Afrique annoncée)', 'Disway apporte le réseau africain'],
  ['Taille', `CA ${f(W.ca25, 0)} MDH, ≈ 230 salariés`, `CA ${f(D.ca25, 0)} MDH, ≈ 70 salariés`, 'Rapport de 1 à 3 : intégration gérable'],
  ['Culture', 'Groupe structuré, actionnariat institutionnel', 'PME agile, pilotée par son fondateur', 'À gérer : risque de départ des talents'],
  ['Structure financière', 'DN/CP 30 %', 'DN/CP 47 %', 'Compatible'],
], [1.6, 2.4, 2.6, 2.8], { left: [1, 2, 3] }));
C.push(H2('3.5 Synergies identifiées et chiffrées'));
C.push(P('Le cours distingue les synergies de coûts et les synergies de revenus. Nous les classons en quatre familles et nous les chiffrons prudemment, car la surestimation des synergies figure parmi les premières causes d’échec des fusions (Objectif 10).'));
C.push(T(['Famille', 'Source de la synergie', 'Hypothèse (H)', 'Montant en régime de croisière (MDH/an)'], [
  ['Commerciales', 'Vente des marques Disty (Asus, Acer, Canon, NVIDIA) via le réseau africain de Disway', '+15 MDH de CA à 6 % de marge', '+' + f(synRun.revenus, 1)],
  ['Commerciales (dyssynergies)', 'Constructeurs ou revendeurs qui veulent garder deux distributeurs', '−3 % du CA de Disty', f(synRun.dyssyn, 1)],
  ['Opérationnelles', 'Meilleures conditions d’achat grâce aux volumes cumulés', '+0,3 pt de marge sur le CA de Disty', '+' + f(synRun.achats, 1)],
  ['Opérationnelles', 'Logistique mutualisée (Disway Logistic Services)', 'Économie forfaitaire', '+' + f(synRun.logistique, 1)],
  ['Organisationnelles', 'Fonctions support : une seule cotation, un audit, un ERP, une direction financière', 'Économie forfaitaire', '+' + f(synRun.structure, 1)],
  ['**Total sur l’EBITDA**', '', '', '**+' + f(syn.run_rate_ebitda, 1) + '**'],
  ['Financières', 'Financement du BFR au taux grandes entreprises (4,31 % contre 5,10 % pour les TPME, BAM T3 2026)', 'Écart de 0,79 pt sur 120 MDH de dette moyenne', '+' + f(synRun.financieres, 2)],
  ['Financières (ponctuelle)', 'Optimisation du BFR de Disty (stocks, délais fournisseurs)', '−2 points de BFR/CA en 2028', '+' + f(syn.rows[2].bfr, 1) + ' de trésorerie (une fois)'],
  ['Coûts d’intégration', 'Systèmes, juridique, communication, départs', '6 MDH en 2027, 3 MDH en 2028', '−9,0 (une fois)'],
], [1.8, 3.6, 2.4, 2], { left: [1, 2], boldRows: [5] }));
C.push(P(`En régime de croisière, les synergies représentent environ ${f(syn.run_rate_ebitda, 1)} MDH d’EBITDA, soit à peine 0,2 % du chiffre d’affaires combiné. Ce chiffrage volontairement prudent tient compte d’une réalité du métier : les constructeurs ne veulent pas dépendre d’un seul distributeur. Après impôt, actualisation au CMPC et valeur terminale, **la valeur des synergies est estimée à ${f(syn.total, 1)} MDH**, soit ${f(syn.par_action, 0)} DH par action Disty (calcul détaillé en partie 4.8).`));

// ================= PARTIE 4 =================
C.push(H1('Partie 4 – Évaluation de la cible'));
C.push(P('Nous suivons l’ordre du support de cours : approche patrimoniale (ANCC), approche par la rentabilité, DCF, goodwill, puis multiples. Nous terminons par la synthèse et le choix de la méthode. La date d’évaluation est novembre 2026 ; la base est constituée des comptes 2025, après versement du dividende 2025 (19,5 DH par action, détaché le 26/06/2026), afin de rester comparable au cours de bourse actuel.'));
C.push(H2('4.1 Paramètres communs : coût des capitaux propres et CMPC'));
C.push(T(['Paramètre', 'Valeur', 'Source ou justification'], [
  ['Taux sans risque (BDT 10 ans)', '3,71 %', 'Marché secondaire, Le Seco, 23/11/2026'],
  ['Prime de risque du marché marocain', '6,7 %', 'Attijari Global Research (oct. 2025) ; BMCE Capital : 6,5 %'],
  ['Bêta désendetté du secteur', '0,64', 'Damodaran, « Retail (Distributors) », global, janv. 2026'],
  ['Gearing (dette nette / capitalisation)', f(wacc.de, 3), `${f(D.nd25, 1)} / ${f(D.mcap, 1)}`],
  ['Bêta réendetté', f(wacc.beta_l, 3), '0,64 × [1 + (1 − 20 %) × 0,247]'],
  ['Prime de taille et de liquidité (H)', '2,0 %', 'Petite capitalisation, marché alternatif'],
  ['**Coût des capitaux propres (Ke)**', '**' + pc(wacc.ke, 2) + '**', '3,71 % + 0,767 × 6,7 % + 2 %'],
  ['Coût de la dette avant impôt', '5,10 %', 'Taux débiteur TPME, BAM T3 2026'],
  ['Taux d’IS 2026', '20 %', 'Bénéfice < 100 MDH (LF 2023, taux cible 2026)'],
  ['Pondérations E / D', pc(wacc.we) + ' / ' + pc(wacc.wd), 'Capitalisation et dette nette'],
  ['**CMPC (WACC)**', '**' + pc(wacc.wacc, 2) + '**', `${pc(wacc.we)} × ${pc(wacc.ke, 2)} + ${pc(wacc.wd)} × ${pc(wacc.kd_net, 2)}`],
  ['Croissance à l’infini (g)', '2,0 %', 'Inflation (0,7-1,5 %) + croissance réelle prudente ; fourchette du cours (1,5-2 %)'],
], [3.2, 1.5, 4.8], { left: [2], boldRows: [6, 10] }));
C.push(H2('4.2 Approche patrimoniale : ANCC'));
C.push(P('Selon le cours, ANCC = capitaux propres après affectation − actifs fictifs ± plus ou moins-values latentes.'));
C.push(T(['Élément (MDH)', 'Montant', 'Commentaire'], [
  ['Capitaux propres au 31/12/2025', f(D.cp25, 1), 'Publiés'],
  ['− Dividende 2025 versé en 2026', '−' + f(D.div25, 2), '19,5 DH × 998 110 actions'],
  ['= Capitaux propres après affectation', f(R.ancc.cp_apres, 2), ''],
  ['− Actifs fictifs', '0,0', 'Immobilisations totales ≈ 4,3 MDH, sans non-valeurs significatives (H)'],
  ['− Moins-value latente sur créances clients (H)', '−' + f(R.ancc.moins_value, 2), '2 % de 192 MDH de créances (prudence, à confirmer en due diligence)'],
  ['**= ANCC**', '**' + f(R.ancc.ancc, 1) + '**', ''],
  ['VMC (DH / action)', f(R.ancc.vmc, 1), 'ANC / 998 110'],
  ['**VMI (DH / action)**', '**' + f(R.ancc.vmi, 1) + '**', 'ANCC / 998 110'],
], [3.6, 1.6, 4.4], { left: [2], boldRows: [5, 7] }));
C.push(P(`**Lecture :** l’ANCC (162 DH) est très inférieur au cours (350 DH). C’est normal pour un distributeur : sa valeur réside dans ses contrats constructeurs, son réseau de revendeurs et son savoir-faire, qui ne figurent pas au bilan. Comme le souligne le cours, l’ANCC ignore les incorporels non acquis et les capacités bénéficiaires futures. Il constitue ici une **valeur plancher**.`));
C.push(H2('4.3 Approche par la rentabilité : valeur de rendement'));
C.push(P(`Le cours donne VR = bénéfice net courant / taux de capitalisation. Aucun élément non courant significatif n’est publié pour 2025 ; nous retenons donc le résultat net de ${f(D.rn25, 1)} MDH comme bénéfice normatif (H). Le taux de capitalisation est le coût des capitaux propres (${pc(wacc.ke, 2)}).`));
C.push(FORM(`VR = ${f(D.rn25, 1)} / ${f(wacc.ke * 100, 2)} % = ${f(R.vr.vr, 1)} MDH, soit ${f(R.vr.par_action, 0)} DH par action`));
C.push(T(['Taux de capitalisation', '10 %', '12 %', '14 %'], [['Valeur de rendement (MDH)', f(R.vr.sens['10%'], 1), f(R.vr.sens['12%'], 1), f(R.vr.sens['14%'], 1)], ['Par action (DH)', f(R.vr.sens['10%'] / D.shares * 1e6, 0), f(R.vr.sens['12%'] / D.shares * 1e6, 0), f(R.vr.sens['14%'] / D.shares * 1e6, 0)]], [3, 2, 2, 2]));
C.push(P('**Limite dans notre cas :** cette méthode suppose un bénéfice constant à l’infini. Or Disty est en croissance et cette croissance consomme du BFR. La méthode ne voit donc ni le potentiel de croissance, ni le besoin de cash qui l’accompagne.'));
C.push(H2('4.4 Approche par actualisation des flux (DCF)'));
C.push(H3('a) Business plan 2026-2030 (horizon explicite de 5 ans)'));
C.push(P(`Nous construisons le business plan de Disty sur son périmètre actuel, hors synergies, à partir des réalisations publiées. Les hypothèses (H) sont les suivantes :`));
C.push(B('**Croissance du CA :** +12 % en 2026, puis 8 %, 7 %, 6 % et 5 %. Le chiffre de 2026 est plus prudent que le +21 % du premier semestre, gonflé par des achats anticipés ; la convergence vers 5 % reflète la croissance du marché TIC (≈ 6 %).'));
C.push(B(`**Marge d’EBITDA :** 6,0 %, proche du niveau de 2025 (${pc(D.ebitda25 / D.ca25)}). Nous ne retenons pas le 7,8 % du S1 2026, qui provient d’un effet de stock ponctuel.`));
C.push(B('**Dotations et investissements :** 0,35 % et 0,45 % du CA. Le modèle est très peu capitalistique (4,3 MDH d’immobilisations).'));
C.push(B(`**BFR :** ${pc(dcf.bfr_pct)} du CA, soit (capitaux propres + dette nette − immobilisations) / CA en 2025. Chaque dirham de croissance mobilise donc environ 42 centimes de BFR.`));
C.push(B('**IS :** 20 %.'));
const dr = dcf.rows;
C.push(T(['MDH', ...dr.map(r => String(r.annee))], [
  ['Chiffre d’affaires', ...dr.map(r => f(r.ca, 1))],
  ['EBITDA (6 %)', ...dr.map(r => f(r.ebitda, 1))],
  ['− Dotations aux amortissements', ...dr.map(r => f(r.da, 1))],
  ['= EBIT', ...dr.map(r => f(r.ebit, 1))],
  ['EBIT × (1 − 20 %)', ...dr.map(r => f(r.nopat, 1))],
  ['+ Dotations aux amortissements', ...dr.map(r => f(r.da, 1))],
  ['− Investissements (CapEx)', ...dr.map(r => f(-r.capex, 1))],
  ['− Variation du BFR', ...dr.map(r => f(-r.dbfr, 1))],
  ['**= Free cash-flow (FCF)**', ...dr.map(r => '**' + f(r.fcf, 1) + '**')],
  ['Facteur d’actualisation (9,50 %)', ...dr.map(r => f(r.df, 4))],
  ['FCF actualisé', ...dr.map(r => f(r.pv, 1))],
], [3.2, 1.2, 1.2, 1.2, 1.2, 1.2], { boldRows: [8] }));
C.push(SRC('Formule du cours : FCF = EBIT × (1 − t) + dotations − CapEx − ΔBFR.'));
C.push(IMG('fcf.png', 500, 229));
C.push(CAP('Figure 2 – Résultat d’exploitation après impôt et free cash-flow de Disty (MDH)'));
C.push(P('Ce graphique montre le cœur économique du métier de distributeur : la croissance absorbe l’essentiel du résultat. En 2026, le FCF est presque nul malgré 32 MDH de résultat d’exploitation après impôt.'));
C.push(H3('b) Valeur terminale et valeur d’entreprise'));
C.push(P(`Pour la valeur terminale, nous utilisons un flux normatif 2030 cohérent avec une croissance de 2 % : les investissements sont égaux aux dotations et le BFR ne croît plus qu’au rythme de g. Ce flux s’élève à ${f(dcf.fcf_norm, 1)} MDH, contre ${f(dr[4].fcf, 1)} MDH pour le FCF 2030, qui supporte encore une croissance de 5 %.`));
C.push(FORM(`VT2030 = ${f(dcf.fcf_norm, 1)} × 1,02 / (9,50 % − 2 %) = ${f(dcf.vt, 1)} MDH ; actualisée : ${f(dcf.vt, 1)} × ${f(dr[4].df, 4)} = ${f(dcf.pv_vt, 1)} MDH`));
C.push(T(['Élément (MDH)', 'Montant'], [
  ['Somme des FCF actualisés 2026-2030', f(dcf.sum_pv, 1)],
  ['Valeur terminale actualisée', f(dcf.pv_vt, 1)],
  ['**= Valeur d’entreprise (VE)**', '**' + f(dcf.ev, 1) + '**'],
  ['− Dette nette au 31/12/2025', '−' + f(D.nd25, 1)],
  ['− Dividende 2025 versé en 2026', '−' + f(D.div25, 1)],
  ['**= Valeur des fonds propres**', '**' + f(dcf.equity, 1) + '**'],
  ['**Valeur par action (DH)**', '**' + f(dcf.par_action, 1) + '**'],
], [6, 3], { boldRows: [2, 5, 6] }));
C.push(P(`La valeur terminale pèse ${pc(dcf.pv_vt / dcf.ev, 0)} de la valeur d’entreprise, ce qui est classique pour un DCF et rend le résultat sensible au CMPC et à g.`));
C.push(H3('c) Analyse de sensibilité'));
const sk = Object.keys(R.dcf_sens);
C.push(T(['CMPC \\ g', '1,5 %', '2,0 %', '2,5 %'], sk.map(w => [w.replace('.', ','), ...['1.5%', '2.0%', '2.5%'].map(g => f(R.dcf_sens[w][g], 0) + ' DH')]), [3, 2, 2, 2]));
C.push(T(['Scénario', 'Hypothèses', 'Valeur par action'], [
  ['Prudent', 'Croissance 8 → 3 %, marge EBITDA 5,5 %', f(R.dcf_scen.prudent, 0) + ' DH'],
  ['Central', 'Croissance 12 → 5 %, marge 6,0 %', f(R.dcf_scen.central, 0) + ' DH'],
  ['Optimiste', 'Croissance 15 → 6 %, marge 6,5 %', f(R.dcf_scen.optimiste, 0) + ' DH'],
  ['Sensibilité au BFR', 'BFR à 35 % / 42 % / 45 % du CA', `${f(R.dcf_bfr_sens['35%'], 0)} / ${f(dcf.par_action, 0)} / ${f(R.dcf_bfr_sens['45%'], 0)} DH`],
], [2, 4.5, 2.5], { left: [1] }));
C.push(P(`Même dans le scénario optimiste (${f(R.dcf_scen.optimiste, 0)} DH), la valeur DCF reste inférieure au cours de 350 DH. Même avec un CMPC abaissé à 8,5 % et une croissance à l’infini de 2,5 %, elle n’atteint que ${f(R.dcf_sens[Object.keys(R.dcf_sens)[0]]['2.5%'], 0)} DH.`));
C.push(H2('4.5 Méthode du goodwill (approche mixte)'));
C.push(P('Le cours donne V = A + (1/r) × (B − iA), où A = ANCC, B = bénéfice de référence, i = taux sans risque et r = taux de capitalisation du superprofit.'));
C.push(T(['Étape', 'Calcul', 'Résultat (MDH)'], [
  ['Rendement normal de l’actif (iA)', `3,71 % × ${f(gw.A, 1)}`, f(gw.iA, 1)],
  ['Superprofit (B − iA)', `${f(gw.B, 1)} − ${f(gw.iA, 1)}`, f(gw.superprofit, 1)],
  ['Goodwill – variante A : rente sur 5 ans à 15 % (H)', `${f(gw.superprofit, 1)} × ${f(gw.ann5, 3)}`, f(gw.gw_5, 1)],
  ['Goodwill – variante B : rente perpétuelle à 15 %', `${f(gw.superprofit, 1)} / 0,15`, f(gw.gw_perp, 1)],
  ['**Valeur – variante A**', `${f(gw.A, 1)} + ${f(gw.gw_5, 1)}`, `**${f(gw.v_5, 1)} (${f(gw.pa_5, 0)} DH/action)**`],
  ['**Valeur – variante B**', `${f(gw.A, 1)} + ${f(gw.gw_perp, 1)}`, `**${f(gw.v_perp, 1)} (${f(gw.pa_perp, 0)} DH/action)**`],
], [4, 3, 2.6], { boldRows: [4, 5] }));
C.push(P('Le taux r de 15 % reprend celui de l’application Innova du cours : un superprofit est moins certain qu’un placement sans risque. **Limite :** le résultat dépend fortement de deux paramètres arbitraires, r et la durée de la rente, qui font varier la valeur de 229 à 295 DH.'));
C.push(H2('4.6 Méthode comparative (multiples)'));
C.push(P('Nous appliquons la démarche du cours en cinq étapes, avec le multiple VE/EBITDA, que le cours présente comme le plus utilisé et neutre fiscalement et financièrement.'));
C.push(P('**Étape 1 – Panel.** La Bourse de Casablanca ne compte qu’un seul distributeur IT comparable à Disty : Disway. Microdata est un intégrateur ; HPS, S2M et M2M sont des éditeurs, avec des multiples de logiciel (VE/EBITDA de HPS ≈ 17,7x). Nous complétons donc le panel avec les grands distributeurs IT cotés à l’international, comme le cours le permet (critère géographique « Europe, monde »).'));
C.push(T(['Société', 'Zone', 'VE/EBITDA', 'Date / source'], [
  ...mu.panel.map(([n, v]) => [n, n.includes('MA') ? 'Maroc' : (n.includes('US') ? 'États-Unis' : 'Europe'), f(v, 1) + 'x', n.includes('Disway') ? 'Stockanalysis, avril 2026' : 'Multiples.vc, Roic.ai, Seeking Alpha, Stockanalysis (2026)']),
  ['**Premier quartile**', '', '**' + f(mu.q1, 2) + 'x**', ''], ['**Médiane**', '', '**' + f(mu.med, 2) + 'x**', ''], ['**Troisième quartile**', '', '**' + f(mu.q3, 2) + 'x**', ''],
], [3, 1.5, 1.5, 3.6], { left: [3], boldRows: [6, 7, 8] }));
C.push(P('**Étapes 2 et 3 – Multiple de référence.** Nous retenons la médiane (9,4x), moins sensible que la moyenne aux valeurs extrêmes, et nous encadrons le résultat par les quartiles.'));
C.push(P('**Étapes 4 et 5 – Application à la cible et passage aux fonds propres.**'));
const mr = mu.res;
C.push(T(['Multiple retenu', 'VE (MDH)', 'Fonds propres (MDH)', 'Valeur par action'], Object.entries(mr).map(([k, v]) => [`${f(v.m, 2)}x (${k})`, f(v.ev, 1), f(v.eq, 1), f(v.pa, 0) + ' DH']), [3, 2, 2.2, 2]));
C.push(SRC(`VE = multiple × EBITDA 2025 (${f(D.ebitda25, 1)} MDH) ; fonds propres = VE − dette nette (${f(D.nd25, 1)}) − dividende 2025 (${f(D.div25, 1)}).`));
C.push(P(`**Contrôle de cohérence.** Au cours actuel, Disty se paie ${f(evMktDisty, 1)}x son EBITDA et ${f(peDisty, 1)}x son bénéfice. Disway se paie ${f(peDisway, 1)}x son bénéfice. Les distributeurs internationaux se paient environ 9,4x l’EBITDA. Le marché marocain valorise donc ses distributeurs IT avec une prime nette sur les références internationales. Un PER médian élargi (16,0x, panel Maroc et international) donnerait ${f(mu.pe_pa, 0)} DH, mais le PER dépend de la structure financière et fiscale, ce qui le rend moins pertinent ici que le VE/EBITDA.`));
C.push(H2('4.7 Synthèse des méthodes et choix de la méthode'));
C.push(T(['Méthode', 'Valeur par action', 'Pertinence pour notre cas'], [
  ['ANCC', f(R.synthese.ANCC, 0) + ' DH', 'Faible : modèle sans actifs, les incorporels sont ignorés. Plancher.'],
  ['Valeur de rendement', f(R.synthese['Valeur de rendement'], 0) + ' DH', 'Moyenne : ignore la croissance et le BFR.'],
  ['**DCF (central)**', '**' + f(R.synthese['DCF (central)'], 0) + ' DH**', '**Forte : intègre la croissance, le BFR et le risque, et permet de chiffrer les synergies.**'],
  ['Goodwill', `${f(gw.pa_5, 0)}–${f(gw.pa_perp, 0)} DH`, 'Moyenne : dépend de paramètres arbitraires (r, durée).'],
  ['Multiples VE/EBITDA', f(R.synthese['Multiples EV/EBITDA (médiane)'], 0) + ' DH', 'Forte en complément : test de cohérence, mais le panel est hétérogène.'],
  ['Cours de bourse', '350 DH', 'Référence de marché incontournable (prix minimum d’une offre publique).'],
], [2.6, 2, 5], { left: [2], boldRows: [2] }));
C.push(IMG('football.png', 560, 252));
C.push(CAP('Figure 3 – Fourchettes de valeur de Disty selon les méthodes du cours (DH par action)'));
C.push(BOX('Méthode retenue : le DCF, complété par les multiples', [
  '**Pourquoi le DCF.** (1) Disway vise une prise de contrôle : la logique de l’acquéreur majoritaire porte sur les flux futurs, pas sur les dividendes ni sur le bilan. (2) La valeur de Disty dépend de deux variables que seul le DCF modélise : la croissance et le BFR qu’elle consomme. (3) Le DCF est la seule méthode qui permet d’ajouter de façon cohérente la valeur des synergies. (4) Les données de prévision existent : réalisations 2023-2025, S1 2026 et business plan du prospectus d’IPO.',
  '**Pourquoi les autres méthodes ne sont pas retenues comme méthode principale.** L’ANCC ignore l’essentiel de la valeur d’un distributeur. La valeur de rendement suppose un bénéfice constant, ce qui est faux pour une société en croissance. Le goodwill dépend de deux paramètres arbitraires. Les multiples reposent sur un panel imparfait : un seul comparable marocain, les autres sont des géants internationaux.',
  `**Pourquoi la méthode retenue n’est pas la plus favorable.** Le DCF donne une valeur (${f(dcf.par_action, 0)} DH) inférieure aux multiples (${f(mr['médian'].pa, 0)} DH) et au cours (350 DH). Nous la retenons pour sa pertinence, pas pour son résultat. Le cours prévient : « si le DCF donne une valeur très éloignée des multiples, il faut comprendre pourquoi ». L’écart vient ici de la prime de valorisation du marché marocain par rapport aux distributeurs internationaux, pas d’une erreur de méthode.`,
  `**Fourchette retenue (valeur intrinsèque, hors synergies) :** ${f(R.dcf_scen.prudent, 0)} à ${f(R.dcf_scen.optimiste, 0)} DH, valeur centrale ${f(dcf.par_action, 0)} DH, soit ${f(dcf.equity, 0)} MDH pour 100 % du capital.`]));
C.push(H2('4.8 Valeur des synergies et fourchette de prix'));
const sr = syn.rows;
C.push(T(['MDH', ...sr.map(r => String(r.annee))], [
  ['Synergies d’EBITDA (montée en charge 0 / 50 / 100 %)', ...sr.map(r => f(r.ebitda, 2))],
  ['Synergies financières', ...sr.map(r => f(r.financieres, 2))],
  ['Coûts d’intégration', ...sr.map(r => f(r.integration, 1))],
  ['Libération de BFR (après impôt, une fois)', ...sr.map(r => f(r.bfr, 1))],
  ['**Flux net après IS**', ...sr.map(r => '**' + f(r.flux, 2) + '**')],
  ['Flux actualisé (9,50 %)', ...sr.map(r => f(r.pv, 2))],
], [3.6, 1.2, 1.2, 1.2, 1.2, 1.2], { boldRows: [4] }));
C.push(P(`Valeur des synergies = ${f(syn.pv_explicite, 1)} MDH (flux 2026-2030) + ${f(syn.pv_vt, 1)} MDH (valeur terminale des ${f(syn.run_rate_net, 2)} MDH annuels nets d’impôt, croissance de 2 %) = **${f(syn.total, 1)} MDH**. L’opération étant conditionnée par l’accord du Conseil de la Concurrence, nous retenons un closing mi-2027 : les synergies démarrent donc en 2027 à 50 %.`));
C.push(T(['Repère de prix (100 % de Disty)', 'MDH', 'DH / action'], [
  ['Valeur plancher (ANCC)', f(R.ancc.ancc, 1), f(R.ancc.vmi, 0)],
  ['Valeur intrinsèque autonome (DCF central)', f(prix.v0, 1), f(dcf.par_action, 0)],
  ['**Prix maximum justifiable : DCF + 100 % des synergies**', '**' + f(prix.plafond, 1) + '**', '**' + f(prix.plafond_pa, 0) + '**'],
  ['Capitalisation boursière actuelle', f(D.mcap, 1), '350'],
  ['Offre publique en numéraire réaliste (prime de 14 %)', f(prix.offre_total, 1), '400'],
], [5.5, 2, 2], { boldRows: [2] }));
C.push(BOX('Constat clé de l’évaluation', [
  `Le prix maximum que Disway peut payer sans détruire de valeur (${f(prix.plafond_pa, 0)} DH) est **inférieur au cours de bourse de Disty (350 DH)**. Une offre en numéraire devrait pourtant comporter une prime sur le cours pour réussir. À 400 DH (prime de ${pc(prix.prime_cours, 0)}, comparable aux 20 % de l’OPA Sanlam), Disway paierait ${f(prix.offre_total, 0)} MDH un actif qui vaut ${f(prix.plafond, 0)} MDH pour elle, synergies comprises. **Elle détruirait ainsi ${f(-crC.gain, 0)} MDH de valeur.**`,
  'Cette conclusion découle directement de notre choix de méthode. Elle oriente la partie 5 : si l’opération se fait, elle doit être payée dans une « monnaie » valorisée par le même marché, c’est-à-dire en actions Disway.']));

// ================= PARTIE 5 =================
C.push(H1('Partie 5 – Structuration de l’opération et financement'));
C.push(H2('5.1 Scénarios de structuration'));
C.push(T(['Scénario', 'Structure juridique', 'Rémunération', 'Points clés'], [
  ['S1 – Croissance interne', 'Filiales, bureaux, nouveaux contrats constructeurs', 'Autofinancement et dette', 'Pas de prime à payer, mais lent ; Disty reste concurrente'],
  ['S2 – Acquisition en numéraire', 'Achat du bloc El Himdy (29,8 %), puis OPA (dépôt obligatoire au-delà de 40 % des droits de vote, loi 26-03)', `400 DH × 998 110 = ${f(prix.offre_total, 0)} MDH`, 'Financement par dette bancaire (taux grandes entreprises 4,31 %)'],
  ['S3 – Fusion-absorption', 'Disty absorbée par Disway (AGE des deux sociétés, commissaire à la fusion, visa AMMC)', 'Actions Disway nouvelles selon la parité', 'Aucune sortie de trésorerie ; les actionnaires de Disty deviennent actionnaires de Disway'],
  ['S4 – Offre mixte', 'OPA et OPE combinées', '50 % en numéraire, 50 % en actions', 'Compromis entre dilution et endettement'],
], [2, 3.2, 2.4, 2.8], { left: [1, 2, 3] }));
C.push(H2('5.2 Impact financier et création de valeur'));
C.push(P('Le tableau compare l’effet de chaque mode de paiement sur une base 2025 pro forma, synergies en régime de croisière comprises. La dette d’acquisition est rémunérée à 4,31 % avant impôt. L’EBITDA de Disway n’étant pas publié, nous utilisons l’estimation du consensus (121,3 MDH, Zonebourse) (H).'));
C.push(T(['Indicateur', 'S2 Numéraire', 'S4 Mixte 50/50', 'S3 Échange d’actions'], [
  ['Dette d’acquisition (MDH)', f(finC.dette_acq, 0), f(finM.dette_acq, 0), '0'],
  ['Actions Disway nouvelles', '0', f(finM.actions_nouvelles, 0), f(finE.actions_nouvelles, 0)],
  ['Dilution des actionnaires actuels', '0 %', pc(finM.dilution), pc(finE.dilution)],
  ['BPA pro forma (DH, base 45,07)', f(finC.bpa, 2), f(finM.bpa, 2), f(finE.bpa, 2)],
  ['Relution du BPA', '+' + pc(finC.relution), '+' + pc(finM.relution), '+' + pc(finE.relution)],
  ['Dette nette pro forma / EBITDA', f(finC.levier, 1) + 'x', f(finM.levier, 1) + 'x', f(finE.levier, 1) + 'x'],
  ['**Valeur créée pour les actionnaires de Disway (MDH)**', '**' + f(crC.gain, 0) + '**', '**' + f(crM.gain, 0) + '**', '**+' + f(crE.gain, 0) + '**'],
], [3.6, 2, 2, 2], { boldRows: [6] }));
C.push(IMG('creation.png', 470, 202));
C.push(CAP('Figure 4 – Valeur créée ou détruite pour les actionnaires de Disway selon le mode de paiement'));
C.push(P('**Pourquoi le scénario le plus relutif n’est pas le meilleur.** Le paiement en numéraire augmente le BPA de 20 % parce que la dette coûte 3,4 % après impôt alors que Disty rapporte 6,5 % de son prix en bénéfice. Mais cette relution comptable masque trois problèmes :'));
C.push(B('Disway paierait 103 MDH de plus que la valeur qu’elle reçoit, synergies comprises.'));
C.push(B(`Le levier monterait à ${f(finC.levier, 1)}x l’EBITDA, au-delà de l’objectif O4 (2,5x), dans un métier où le BFR fluctue fortement (la dette nette de Disty a gagné 67 MDH en six mois en 2026).`));
C.push(B('La politique de dividende (98 % de distribution) serait compromise.'));
C.push(P(`Dans l’échange d’actions, la prime de marché de Disty est payée avec des actions Disway que le même marché valorise aussi au-dessus de leur valeur intrinsèque (${f(W.price, 0)} DH de cours contre ${f(dv.dcf_pa, 0)} DH en DCF). Si la parité est fixée sur les valeurs intrinsèques, ces deux primes se neutralisent. Les actionnaires de Disway conservent alors ${pc(crE.part)} d’un ensemble qui vaut davantage grâce aux synergies : ${pc(crE.part)} × (${f(crE.avant, 0)} + ${f(prix.v0, 0)} + ${f(syn.total, 0)}) = ${f(crE.apres, 0)} MDH, contre ${f(crE.avant, 0)} MDH aujourd’hui.`));
C.push(H2('5.3 Calcul de la parité d’échange'));
C.push(P('Le cours impose de déterminer les valeurs unitaires des deux sociétés **à la même date et selon les mêmes méthodes**. Nous avons donc valorisé Disway avec la même démarche (annexe B) : DCF avec un CMPC de ' + pc(dv.wacc, 2) + ' et une prime de taille réduite à 1 %, car Disway est plus grande et plus liquide.'));
const pk = Object.entries(par.criteres);
C.push(T(['Critère', 'Disty (DH/action)', 'Disway (DH/action)', 'Rapport Disty / Disway'], pk.map(([k, v]) => [k, f(v[0], 1), f(v[1], 1), f(v[2], 3)]), [3.5, 2, 2, 2]));
C.push(SRC('Les valeurs par action de Disway proviennent de l’annexe B (DCF, rendement, multiples) et des comptes 2025 (ANCC, BPA). Cours de novembre 2026.'));
C.push(P('Les rapports vont de 0,467 (cours) à 0,576 (BPA). Nous retenons le rapport issu du **DCF**, méthode retenue en partie 4, appliquée de façon identique aux deux sociétés :'));
C.push(FORM(`Rapport d’échange = ${f(par.vu_ab, 2)} / ${f(par.vu_abs, 2)} = ${f(par.exact, 4)} ≈ 10/19`));
C.push(P('**Parité retenue : 10 actions Disway nouvelles pour 19 actions Disty.**'));
C.push(T(['Étape (cours « parité d’échange »)', 'Calcul', 'Résultat'], [
  ['1. Valeur unitaire de chaque société', 'Disty : DCF / 998 110 ; Disway : DCF / 1 885 762', `${f(par.vu_ab, 2)} DH ; ${f(par.vu_abs, 2)} DH`],
  ['2. Rapport d’échange simplifié', `${f(par.exact, 4)} ≈ 10/19 = 0,5263`, '10 Disway pour 19 Disty'],
  ['3. Nombre d’actions à créer', '998 110 × 10/19', `${f(par.n_new, 0)} actions`],
  ['4. Vérification de l’égalité des valeurs', `998 110 × ${f(par.vu_ab, 2)} contre ${f(par.n_new, 0)} × ${f(par.vu_abs, 2)}`, `${f(par.apport, 2)} MDH contre ${f(par.n_new * par.vu_abs / 1e6, 2)} MDH`],
  ['5. Rompus', `La parité arrondie donne ${f(-par.rompus, 0)} actions de plus que l’idéal (${f(par.n_new_exact, 0)})`, `Excédent de ${f(-par.soulte * 1000, 0)} kDH imputé sur la prime de fusion (cas b du cours) ; rompus d’actionnaires vendus sur le marché (mécanisme Sanlam)`],
], [2.8, 3.6, 3.2], { left: [1, 2] }));
C.push(T(['Élément (MDH)', 'Montant'], [
  ['Valeur de l’apport de Disty', f(par.apport, 2)],
  ['Augmentation de capital de Disway (525 321 × 100 DH)', f(par.aug_cap, 2)],
  ['**Prime de fusion (apport − augmentation de capital)**', '**' + f(par.prime_fusion, 2) + '**'],
], [6, 3], { boldRows: [2] }));
C.push(P(`**Contrôle d’équité (analyse de contribution).** Les actionnaires de Disty recevront ${pc(par.dilution)} du capital de la nouvelle Disway. Ce pourcentage se situe dans la fourchette de leur contribution à l’ensemble : 19,8 % de la capitalisation, 21,1 % de l’ANCC, 23,4 % du résultat net, 23,5 % du chiffre d’affaires et 23,9 % de l’EBITDA. Exprimée en valeur boursière, la parité représente ${f(par.equiv_marche, 1)} DH par action Disty, soit une prime de ${pc(par.prime_marche)} sur le cours. L’offre est donc attractive pour les actionnaires de Disty sans être payée au-dessus de la valeur intrinsèque par ceux de Disway.`));
C.push(IMG('contrib.png', 500, 229));
C.push(CAP('Figure 5 – Poids de Disty dans l’ensemble combiné selon les critères, et part reçue avec la parité 10/19'));
C.push(P(`**Effet sur l’actionnariat.** Hakam Abdellatif Finances passerait d’environ 21,8 % à ${pc(hakamPost)}. Younès El Himdy recevrait environ ${f(0.2979 * par.n_new, 0)} actions Disway, soit ${pc(par.elhimdy_post)}. Il deviendrait ainsi un actionnaire significatif, intéressé à la réussite de l’ensemble. Aucun seuil d’offre publique obligatoire (40 %) ne serait franchi.`));
C.push(H2('5.4 Traitement comptable de la fusion'));
C.push(P('Les deux sociétés sont indépendantes : c’est le cas 1.1 du cours sur le traitement comptable des fusions. Le bilan détaillé de Disty n’étant pas publié poste par poste, les écritures sont présentées sous forme agrégée (MDH).'));
C.push(P('**Chez l’absorbée (Disty) :**'));
C.push(T(['Compte', 'Débit', 'Crédit'], [
  ['34 Société Disway (associé, opérations de fusion)', f(par.apport, 2), ''],
  ['Comptes de passif repris (dettes)', 'valeurs comptables', ''],
  ['Comptes d’actif apportés (stocks, créances, trésorerie, immobilisations)', '', 'valeurs comptables'],
  ['11 Résultat de fusion (apport − actif net comptable après affectation de 165,54)', '', f(par.apport - R.ancc.cp_apres, 2)],
  ['25 Titres Disway reçus / 34 Société Disway', f(par.apport, 2), f(par.apport, 2)],
  ['Capital, réserves, résultat de fusion / 446 Actionnaires', f(par.apport, 2), f(par.apport, 2)],
  ['446 Actionnaires / 25 Titres Disway (remise des titres)', f(par.apport, 2), f(par.apport, 2)],
], [6, 1.6, 1.6]));
C.push(P('**Chez l’absorbante (Disway) :**'));
C.push(T(['Compte', 'Débit', 'Crédit'], [
  ['Actif net réel reçu (actifs − passifs repris, à leur valeur d’apport = ANCC)', f(R.ancc.ancc, 2), ''],
  ['22 Fonds commercial (écart entre valeur d’apport et ANCC)', f(par.apport - R.ancc.ancc, 2), ''],
  ['446 Société Disty, compte d’apport', '', f(par.apport, 2)],
  ['446 Société Disty, compte d’apport', f(par.apport, 2), ''],
  ['11 Capital social', '', f(par.aug_cap, 2)],
  ['11 Prime de fusion', '', f(par.prime_fusion, 2)],
], [6, 1.6, 1.6]));
C.push(P('Conformément aux règles du cours, les éléments amortissables sont inscrits chez Disway à leur valeur d’apport. Le fonds commercial, non amortissable, devra faire l’objet d’un test de dépréciation.'));

// ================= PARTIE 6 =================
C.push(H1('Partie 6 – Approche, due diligence, négociation et closing'));
C.push(H2('6.1 Approche de la cible'));
C.push(P('Disty est contrôlée de fait par son fondateur (29,8 %), mais 67,5 % de son capital est flottant. Une offre hostile est techniquement possible, mais nous la déconseillons. La valeur de Disty repose sur son fondateur, ses équipes et ses relations avec les constructeurs, qui pourraient disparaître dans un rapport de force. Nous recommandons une **approche amicale** en trois temps :'));
NEWLIST(); C.push(N('Premier contact confidentiel entre les présidents de Disway et de Disty, avec le cabinet comme conseil.'));
C.push(N('Signature d’un **accord de confidentialité (NDA)** couvrant l’accès aux données, l’interdiction d’utiliser les informations à des fins commerciales (les sociétés sont concurrentes) et un engagement de non-sollicitation des salariés. Un dispositif de « clean team » est nécessaire : les prix et marges par constructeur ne doivent être vus que par des conseils externes, pour respecter le droit de la concurrence.'));
C.push(N('Signature d’une **lettre d’intention (LOI)** non engageante sur le prix, mais engageante sur la confidentialité et l’exclusivité (3 mois). Elle fixe la parité indicative (10 pour 19), la gouvernance cible et les conditions suspensives.'));
C.push(H2('6.2 Due diligence'));
C.push(T(['Volet', 'Points spécifiques à vérifier', 'Impact possible sur la parité ou les conditions'], [
  ['Financière', 'Stocks du S1 2026 (achats anticipés, risque de dépréciation des mémoires et composants) ; ancienneté des créances clients (192 MDH, soit ≈ 110 jours de CA) ; saisonnalité du BFR ; marges par constructeur', 'Ajustement de l’ANCC et du BFR normatif ; révision de la parité'],
  ['Juridique', 'Clauses de changement de contrôle dans les contrats de distribution (HP, Lenovo, Microsoft, NVIDIA…) ; exclusivités ; litiges', 'Condition suspensive : accord des constructeurs clés'],
  ['Fiscale', 'Exercices non prescrits, contrôles en cours, régime fiscal de la fusion (neutralité selon le CGI)', 'Garantie spécifique, provision'],
  ['Sociale', 'Rémunérations et contrats des dirigeants clés, clauses de non-concurrence, climat social', 'Plan de rétention des talents'],
], [1.4, 4.6, 3.2], { left: [1, 2] }));
C.push(H2('6.3 Négociation et garanties'));
C.push(P('Dans une fusion entre sociétés cotées, il n’y a pas de vendeur unique capable de consentir une garantie d’actif et de passif : les actionnaires de Disty sont dispersés. Les protections doivent donc être construites autrement :'));
C.push(B('**Protocole d’accord avec Younès El Himdy :** engagement de voter la fusion en AGE, non-concurrence de 3 ans, maintien à la tête de l’activité Disty (directeur général délégué) et conservation des actions Disway reçues pendant 12 à 24 mois (lock-up).'));
C.push(B('**Clause d’ajustement de parité** si la due diligence révèle un passif latent supérieur à un seuil fixé (par exemple 5 MDH).'));
C.push(B('**Clause de changement défavorable significatif (MAC)** jusqu’aux AGE : perte d’un contrat constructeur majeur, dégradation de la dette nette au-delà d’un plafond.'));
C.push(B('Un complément de prix (earn-out) est peu adapté à une fusion entre sociétés cotées. On peut le remplacer par un plan d’actions de performance pour l’équipe de Disty, indexé sur les synergies réalisées.'));
C.push(H2('6.4 Cadre réglementaire et conditions suspensives'));
C.push(P(`**Contrôle des concentrations (loi 104-12 modifiée par la loi 40-21, décret 2-23-273).** L’opération doit être notifiée : le chiffre d’affaires cumulé au Maroc (≈ ${f(caMarocCombine, 0)} MDH) dépasse le seuil de 400 MDH, et chaque partie dépasse 50 MDH au Maroc. Le chiffre d’affaires mondial cumulé (${f(W.ca25 + D.ca25, 0)} MDH) dépasse aussi le seuil de 1,2 Md DH. C’est **le principal risque de l’opération** : Disway et Disty sont présentées comme les deux principaux distributeurs du pays, et leur part cumulée pourrait dépasser 40 % du marché de la distribution de gros. Un examen approfondi est donc probable : 60 jours en phase I, puis 90 jours en phase II. Il pourrait déboucher sur des engagements, par exemple le maintien de deux réseaux commerciaux distincts, des conditions non discriminatoires pour les revendeurs ou la cession d’une marque.`));
C.push(T(['Condition suspensive', 'Autorité ou organe', 'Commentaire'], [
  ['Autorisation de la concentration', 'Conseil de la Concurrence', 'Phase I de 60 jours, phase II probable de 90 jours'],
  ['Visa du document d’information et de la note relative à l’émission d’actions', 'AMMC', 'Opération sur sociétés cotées'],
  ['Rapport du commissaire à la fusion sur la parité', 'Tribunal de commerce / commissaire', 'Valide le caractère équitable de la parité 10/19'],
  ['Approbation en AGE (majorité des 2/3)', 'Actionnaires de Disway et de Disty', 'Engagement de vote d’El Himdy ; soutien des actionnaires de référence de Disway'],
  ['Accord des constructeurs clés (changement de contrôle)', 'HP, Lenovo, Microsoft…', 'Condition commerciale déterminante'],
  ['Absence de changement défavorable significatif', '—', 'Clause MAC'],
], [3.6, 2.6, 3.4], { left: [1, 2] }));
C.push(H2('6.5 Calendrier indicatif'));
C.push(T(['Période', 'Étape du processus'], [
  ['Décembre 2026 – janvier 2027', 'Approche, NDA, LOI et exclusivité'],
  ['Février – mars 2027', 'Due diligences ; négociation du traité de fusion et du protocole El Himdy'],
  ['Mars 2027', 'Notification au Conseil de la Concurrence ; nomination du commissaire à la fusion'],
  ['Avril – juillet 2027', 'Examen par le Conseil (phases I et II), visa AMMC'],
  ['Juillet – août 2027', 'AGE des deux sociétés, closing, cotation des actions nouvelles'],
  ['Septembre – décembre 2027', 'Plan d’intégration des 100 jours'],
], [3, 6.5], { left: [1] }));

// ================= PARTIE 7 =================
C.push(H1('Partie 7 – Intégration post-fusion et pilotage des synergies'));
C.push(H2('7.1 Principe d’intégration'));
C.push(P('Le plan d’intégration doit concilier deux exigences : réaliser les synergies de coûts et ne pas provoquer les dyssynergies commerciales. Nous recommandons une **intégration différenciée** : back-office intégré, front-office distinct. Disty garde sa marque, ses équipes commerciales et son interlocution avec les constructeurs, en tant que division autonome. La logistique, les systèmes d’information, la trésorerie, la comptabilité et les achats non stratégiques sont mutualisés. Cette organisation répond aussi aux préoccupations probables du Conseil de la Concurrence.'));
C.push(H2('7.2 Plan des 100 premiers jours'));
C.push(T(['Horizon', 'Actions', 'Responsable'], [
  ['Jour 1', 'Annonce aux salariés, aux constructeurs et aux revendeurs ; gouvernance (El Himdy au comité de direction) ; rétention des 15 personnes clés', 'Président, DRH'],
  ['Jours 1-30', 'Rencontre de chaque constructeur, maintien des conditions commerciales ; « quick wins » (assurances, audit, frais bancaires)', 'Direction commerciale, DAF'],
  ['Jours 30-60', 'Plan logistique commun (entrepôts, transport) ; consolidation de la trésorerie et des lignes de crédit au taux Disway', 'Directeur des opérations, DAF'],
  ['Jours 60-100', 'Feuille de route ERP unique ; plan d’entrée des marques Disty en Tunisie, en Côte d’Ivoire et en Mauritanie ; harmonisation des politiques de crédit client', 'DSI, directeur international'],
], [1.4, 6, 2], { left: [1, 2] }));
C.push(H2('7.3 Suivi des synergies'));
C.push(T(['Indicateur', 'Cible 2028 (H)', 'Fréquence'], [
  ['Synergies d’EBITDA réalisées', f(sr[2].ebitda, 1) + ' MDH', 'Trimestrielle'],
  ['BFR de Disty / CA', '≤ 39,8 % (−2 pts)', 'Mensuelle'],
  ['CA de Disty conservé (dyssynergies)', '≥ 97 % du plan autonome', 'Mensuelle'],
  ['CA des marques Disty en Afrique', '15 MDH', 'Trimestrielle'],
  ['Départs de collaborateurs clés', '0', 'Mensuelle'],
  ['Dette nette / EBITDA du groupe', '< 2,5x', 'Semestrielle'],
], [4.5, 3, 2]));
C.push(H2('7.4 Risques d’échec et parades'));
C.push(P('Le cours rappelle qu’environ 70 % des fusions-acquisitions échouent, principalement à cause de la culture, de la surestimation des synergies et d’une intégration ratée. Appliqués à notre cas :'));
C.push(T(['Risque', 'Probabilité', 'Parade'], [
  ['Refus ou engagements lourds du Conseil de la Concurrence', 'Élevée', 'Pré-notification informelle, engagements proposés d’emblée (réseaux distincts)'],
  ['Perte d’un constructeur qui refuse d’avoir un seul distributeur', 'Moyenne', 'Accord préalable des constructeurs (condition suspensive) ; deux contrats distincts'],
  ['Départ du fondateur et des commerciaux de Disty', 'Moyenne', 'Lock-up, rôle opérationnel, actions de performance'],
  ['Choc culturel (PME agile contre groupe structuré)', 'Moyenne', 'Front-office autonome, intégration limitée au back-office'],
  ['Synergies surestimées', 'Faible', 'Chiffrage prudent (0,2 % du CA) ; la valeur créée reste positive sans les synergies de revenus'],
], [3.6, 1.4, 4.6], { left: [2] }));

// ================= PARTIE 8 =================
C.push(H1('Partie 8 – Comparaison des scénarios et recommandation finale'));
C.push(H2('8.1 Matrice de décision'));
C.push(P('Nous notons chaque scénario de 1 (défavorable) à 5 (favorable) sur cinq critères pondérés, issus des objectifs du client. Les notes reprennent les résultats chiffrés des parties précédentes.'));
const SC = [['Création de valeur (O5)', 0.30, [3, 1, 2, 4]], ['Rapidité d’atteinte des objectifs (O1, O2)', 0.20, [1, 5, 4, 4]], ['Solidité financière (O4)', 0.20, [4, 1, 3, 5]], ['Risque d’exécution et d’intégration', 0.15, [3, 3, 3, 3]], ['Risque réglementaire', 0.15, [5, 2, 2, 2]]];
const tot = [0, 1, 2, 3].map(j => SC.reduce((a, r) => a + r[1] * r[2][j], 0));
C.push(T(['Critère', 'Poids', 'S1 Interne', 'S2 Numéraire', 'S4 Mixte', 'S3 Fusion'], [
  ...SC.map(r => [r[0], pc(r[1], 0), ...r[2].map(String)]),
  ['**Score pondéré**', '100 %', ...tot.map(t => '**' + f(t, 2) + '**')],
], [3.6, 1, 1.3, 1.3, 1.3, 1.3], { boldRows: [5] }));
C.push(P(`**Justification des notes clés.** S2 obtient 1 en création de valeur (−${f(-crC.gain, 0)} MDH) et 1 en solidité financière (${f(finC.levier, 1)}x l’EBITDA). S3 obtient 4 en création de valeur (+${f(crE.gain, 0)} MDH) et 5 en solidité financière (${f(finE.levier, 1)}x). S1 n’entraîne aucune destruction de valeur, mais ne répond pas à l’objectif de relance au Maroc avant ${f(R.interne.annees_9pct, 0)} à ${f(R.interne.annees_5pct, 0)} ans. Le risque réglementaire est identique pour S2, S3 et S4, car il dépend du rapprochement lui-même, pas de son mode de paiement.`));
C.push(H2('8.2 Recommandation'));
C.push(BOX('Recommandation du cabinet', [
  '**1. Engager une fusion-absorption de Disty Technologies par Disway, rémunérée exclusivement en actions, avec une parité de 10 actions Disway pour 19 actions Disty.** Disway émettrait 525 321 actions nouvelles. Les actionnaires de Disty recevraient 21,8 % du capital, dans la fourchette de leur contribution (19,8 % à 23,9 %), et une prime implicite de 12,8 % sur le cours.',
  `**2. Renoncer à une acquisition en numéraire.** Au-dessus de ${f(prix.plafond_pa, 0)} DH par action, elle détruit de la valeur, et le marché n’acceptera pas un prix inférieur au cours de 350 DH.`,
  '**3. Poursuivre en parallèle la croissance interne en Afrique.** Elle n’entre pas en concurrence avec la fusion : elle la complète, car les marques de Disty y trouveront un débouché.',
  '**4. Conditionner l’opération** à l’autorisation du Conseil de la Concurrence (avec engagements de réseaux distincts), à l’accord des constructeurs clés et au protocole conclu avec le fondateur de Disty. Si le Conseil exige la cession d’une marque majeure, il faut réévaluer les synergies et, au besoin, renoncer.',
  '**Indicateurs de succès à 24 mois :** synergies d’EBITDA ≥ 5 MDH/an, CA de Disty conservé ≥ 97 %, dette nette / EBITDA < 2,5x, BPA pro forma ≥ 48 DH.']));
C.push(H2('8.3 Prochaines actions'));
NEWLIST(); C.push(N('Présenter cette recommandation au directoire et au conseil de surveillance de Disway, puis obtenir un mandat de négociation (décembre 2026).'));
C.push(N('Consulter un avocat en concurrence pour évaluer les parts de marché réelles et préparer la pré-notification. **Point d’arrêt :** si la part cumulée estimée dépasse nettement 50 %, il faut revoir le projet.'));
C.push(N('Approcher Younès El Himdy, puis signer le NDA (clean team) et la LOI.'));
C.push(N('Lancer les due diligences, en priorité sur les stocks, les créances et les contrats constructeurs, puis recalculer la parité.'));
C.push(N('Préparer le traité de fusion et désigner le commissaire à la fusion.'));

// ================= CONCLUSION =================
C.push(H1('Conclusion générale'));
C.push(P('Cette étude a appliqué le processus de fusion-acquisition du cours à un cas réel marocain : planification stratégique, recherche et analyse de cibles, évaluation, structuration, due diligence, négociation, cadre réglementaire et intégration. Elle aboutit à une conclusion nuancée. Disty Technologies est la cible la plus pertinente pour relancer la croissance de Disway au Maroc : même métier, marques complémentaires, croissance plus forte et équipes reconnues. Mais une bonne cible ne fait pas automatiquement une bonne opération.'));
C.push(P('L’évaluation montre que le marché valorise Disty au-dessus de sa valeur intrinsèque, ce qui rend toute acquisition en numéraire destructrice de valeur. Le mode de paiement devient donc la décision centrale. En payant en actions, avec une parité fixée selon les mêmes méthodes pour les deux sociétés, comme l’exige le cours, Disway capte la croissance de Disty et les synergies. Elle préserve en même temps sa structure financière et crée environ 50 MDH de valeur pour ses actionnaires.'));
C.push(P('Les limites de l’étude doivent être rappelées. Plusieurs données n’ont pas pu être vérifiées dans les documents originaux : EBITDA de Disway, détail du bilan de Disty, parts de marché. Les hypothèses du business plan et des synergies restent celles d’un conseil extérieur sans accès aux données internes. Le risque de concurrence est réel et pourrait, à lui seul, remettre en cause l’opération. La due diligence et la pré-notification au Conseil de la Concurrence constituent donc les deux points de passage obligés avant tout engagement définitif.'));

// ================= SOURCES =================
C.push(H1('Sources et bibliographie'));
C.push(H3('Supports de cours'));
['Ibrahimi M., Fusions et acquisitions – programme ENCG Casablanca, option CAC, S9.', 'Ibrahimi M., Évaluation des entreprises lors des opérations de fusions et acquisitions (support de cours).', 'Ibrahimi M., La parité d’échange lors des opérations de fusions/acquisitions.', 'Ibrahimi M., Traitement comptable des fusions.'].forEach(s => C.push(B(s)));
C.push(H3('Disway'));
['Disway, Rapport financier annuel 2023 et 2025 (ammc.ma, disway.com).', 'Boursenews, « Disway : résultats annuels 2024 » (07/03/2025) et « Bourse : Disway, résultats annuels 2025 » (06/03/2026) – boursenews.ma.', 'Boursenews, « Disway : croissance 2025, tensions fret et composants IT » ; « Disway : ambitions Afrique 2025 ».', 'Financial Afrik, « Disway franchit le cap des 200 millions de dollars de chiffre d’affaires en 2025 » (09/02/2026).', 'Infomédiaire, « Disway accélère en 2025 : chiffre d’affaires à 2,076 MMDH ».', 'AMMC, fiche émetteur Disway (actionnariat au 31/12/2025) ; Bourse de Casablanca, fiche DWY ; Casabourse ; Zonebourse (cours, consensus).', 'Medias24, « Disway devient distributeur officiel de Hornetsecurity by Proofpoint en Afrique francophone » (20/02/2026).'].forEach(s => C.push(B(s)));
C.push(H3('Disty Technologies'));
['Disty Technologies, communiqués financiers annuels 2023, 2024, 2025 et semestriels S1 2025, S1 2026 (boursenews.ma/uploads/communiques).', 'AMMC, Prospectus d’introduction en bourse de Disty Technologies (2022) ; RFA 2024 ; RFS S1 2026 ; fiche émetteur (actionnariat).', 'Medias24, « IPO : ce qu’il faut savoir sur Disty Technologies » (29/06/2022) ; « Bourse : l’opération a été souscrite 1,34 fois » (20/07/2022) ; entretien avec Y. El Himdy (20/05/2026).', 'Boursenews, « Disty Technologies : bénéfices en croissance, dividende augmenté » ; Infomédiaire, « Disty Technologies S1 2026 : dette et stocks ».', 'Casabourse et Zonebourse, fiches DYT (EBITDA, créances, PER) ; Challenge, « Disty maintient sa croissance ».'].forEach(s => C.push(B(s)));
C.push(H3('Marché, paramètres financiers et réglementation'));
['Le Seco, « Obligations : le Trésor ralentit ses levées, les taux poursuivent leur détente » (23/11/2026) – taux BDT 10 ans.', 'Medias24, « Les investisseurs institutionnels dictent la hausse de la prime de risque » (27/10/2025) – prime AGR 6,7 % ; « La prime de risque baisse à 6,5 % » (BMCE Capital, 28/02/2025).', 'Damodaran A., Betas by Sector (Global) et Country Risk Premiums, janvier 2026 – pages.stern.nyu.edu/~adamodar.', 'Bank Al-Maghrib, communiqué du Conseil du 22/09/2026 ; enquête sur les taux débiteurs T3 2026.', 'PwC Tax Summaries, Morocco – Corporate income tax (taux d’IS 2026).', 'Multiples.vc, Roic.ai, Seeking Alpha, Stockanalysis – multiples de TD SYNNEX, Arrow, Ingram Micro, ALSO, Esprinet (2026).', 'Conseil de la Concurrence, loi 104-12 modifiée par la loi 40-21 ; décret 2-23-273 ; lignes directrices relatives au contrôle des concentrations (2024) ; communiqué de janvier 2026.', 'Loi 26-03 relative aux offres publiques sur le marché boursier, modifiée par les lois 46-06 et 19-14 (seuil de 40 %) ; CMS, Guide des offres publiques – Maroc.', 'Mordor Intelligence, Morocco ICT Market (2025-2031) ; IDC, Morocco enterprise infrastructure market ; Hespress, « Digital Morocco 2030 ».'].forEach(s => C.push(B(s)));
C.push(P('__Remarque : les sites ammc.ma et boursenews.ma n’étant pas accessibles depuis notre environnement de travail, plusieurs chiffres ont été relevés dans les extraits publiés et la presse financière. Ils doivent être contrôlés dans les documents originaux avant toute utilisation externe.__', { run: { size: 18 } }));

// ================= ANNEXES =================
C.push(H1('Annexes'));
C.push(H2('Annexe A – Tableau des hypothèses (H)'));
C.push(T(['Hypothèse', 'Valeur', 'Justification'], [
  ['Croissance du CA de Disty 2026-2030', '12 / 8 / 7 / 6 / 5 %', 'S1 2026 +21 % (effet stock), marché TIC ≈ +6 %'],
  ['Marge d’EBITDA de Disty', '6,0 %', '5,97 % en 2025'],
  ['BFR / CA de Disty', pc(dcf.bfr_pct), '(CP + DN − immobilisations) / CA 2025'],
  ['Dotations / CapEx', '0,35 % / 0,45 % du CA', 'Modèle sans actifs (≈ 4,3 MDH d’immobilisations)'],
  ['Prime de taille et de liquidité', '2 % (Disty), 1 % (Disway)', 'Petites capitalisations, marché étroit'],
  ['Croissance à l’infini', '2 %', 'Fourchette du cours (1,5-2 %)'],
  ['Moins-value sur créances', '2 % des créances', 'Prudence, à valider en due diligence'],
  ['Taux du goodwill r ; durée de la rente', '15 % ; 5 ans ou perpétuelle', 'Application Innova du cours'],
  ['Synergies d’EBITDA en régime de croisière', f(syn.run_rate_ebitda, 1) + ' MDH', 'Voir partie 3.5'],
  ['Closing et montée en charge des synergies', 'Mi-2027 ; 50 % en 2027, 100 % ensuite', 'Délais du Conseil de la Concurrence'],
  ['EBITDA 2025 de Disway', '121,3 MDH', 'Estimation du consensus (Zonebourse), non publiée'],
  ['Business plan de Disway', 'Croissance 9 → 4 % ; marge EBITDA 5,8 % ; BFR 38 % du CA', 'Réalisations 2025, 9M 2026 (+10 %)'],
  ['Prix d’une offre en numéraire', '400 DH (+14 %)', 'Primes observées au Maroc (OPA Sanlam : +20 %)'],
], [3.4, 2.6, 3.6], { left: [1, 2] }));
C.push(H2('Annexe B – Valorisation de Disway par les mêmes méthodes'));
C.push(T(['Paramètre / résultat', 'Valeur'], [
  ['Bêta réendetté (DN/capitalisation 0,148)', f(dv.beta, 3)],
  ['Ke = 3,71 % + β × 6,7 % + 1 %', pc(dv.ke, 2)],
  ['CMPC (dette à 4,31 % avant IS)', pc(dv.wacc, 2)],
  ['Somme des FCF actualisés 2026-2030 (MDH)', f(dv.sum_pv, 1)],
  ['Valeur terminale actualisée (MDH)', f(dv.pv_vt, 1)],
  ['Valeur d’entreprise (MDH)', f(dv.ev, 1)],
  ['Fonds propres (− DN 208,6 − dividende 83,0) (MDH)', f(dv.equity, 1)],
  ['**DCF par action (DH)**', '**' + f(dv.dcf_pa, 1) + '**'],
  ['Valeur de rendement par action (DH)', f(dv.vr_pa, 1)],
  ['Multiples (9,4x l’EBITDA estimé) par action (DH)', f(dv.mult_pa, 1)],
  ['ANCC par action (DH)', f(dv.ancc_pa, 1)],
  ['Cours de bourse (DH)', f(W.price, 0)],
], [6, 3], { boldRows: [7] }));
C.push(P(`Comme pour Disty, le cours de Disway (${f(W.price, 0)} DH) dépasse sa valeur DCF (${f(dv.dcf_pa, 0)} DH) : le marché marocain applique aux deux distributeurs une prime comparable. Cela confirme que la parité fondée sur les valeurs intrinsèques est équitable pour les deux groupes d’actionnaires.`));
C.push(H2('Annexe C – Reproductibilité des calculs'));
C.push(P('Tous les calculs de ce rapport sont produits par le script model/model.py, qui contient les données sourcées et les hypothèses. Les résultats sont enregistrés dans model/results.json. Toute modification d’hypothèse peut ainsi être répercutée de façon cohérente dans le rapport et dans la présentation.'));

// ---------- Document ----------
const doc = new Document({
  creator: 'Cabinet de conseil – équipe projet', title: 'Étude stratégique Disway – Disty Technologies',
  styles: {
    default: { document: { run: { font: 'Calibri', size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Calibri', size: 32, bold: true, color: NAVY }, paragraph: { spacing: { before: 240, after: 200 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Calibri', size: 26, bold: true, color: TEAL }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Calibri', size: 23, bold: true, color: NAVY }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ]
  },
  numbering: { config: [
    { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }, { level: 1, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1000, hanging: 270 } } } }] },
    { reference: 'num', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] },
  ] },
  features: { updateFields: true },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } }, titlePage: true },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Étude stratégique Disway – Disty Technologies', size: 16, color: '888888' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '666666' })] })] }) },
    children: C
  }]
});
Packer.toBuffer(doc).then(buf => { const out = path.join(__dirname, '..', 'Rapport_Etude_Disway_Disty.docx'); fs.writeFileSync(out, buf); console.log('written', out); });
