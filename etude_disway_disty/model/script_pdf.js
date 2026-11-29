// Script oral (2 intervenants) → Word → PDF
const fs = require('fs'); const path = require('path');
const NM = process.env.NODE_MODULES_DIR ? process.env.NODE_MODULES_DIR + '/' : '';
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, ShadingType, ImageRun, LevelFormat, Footer, PageNumber, PageBreak } = require(NM + 'docx');
const S = require('./script.js');
const NAVY = '051B42', BLUE = '1AA3D6', RED = 'E5383B', MUTED = '667085', LIGHT = 'F4F6FA';
const CW = 9638;
const dur = t => Math.max(5, Math.round(t.split(/\s+/).length / 2.45 / 5) * 5);
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const col = w => w === 'A' ? BLUE : RED;
const who = w => w === 'A' ? 'Personne A' : 'Personne B';
const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const NB = { top: none, bottom: none, left: none, right: none };
const P = (t, o = {}) => new Paragraph({ children: [new TextRun({ text: t, font: 'Calibri', size: o.size || 22, bold: o.bold, italics: o.it, color: o.color || '0F1B33' })], spacing: { after: o.after ?? 100, line: o.line || 276 }, alignment: o.align || AlignmentType.LEFT });
const BUL = (t, o = {}) => new Paragraph({ numbering: { reference: 'b', level: 0 }, children: [new TextRun({ text: t, font: 'Calibri', size: o.size || 19, color: o.color || '475467' })], spacing: { after: 40 } });
const tot = { A: 0, B: 0 }; S.forEach(e => tot[e.who] += dur(e.text));

const C = [];
// ----- Page de garde -----
C.push(new Paragraph({ spacing: { before: 1400, after: 120 }, children: [new TextRun({ text: 'SCRIPT ORAL', font: 'Calibri', size: 24, bold: true, color: BLUE, characterSpacing: 60 })] }));
C.push(new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: 'Disway × Disty Technologies', font: 'Calibri', size: 56, bold: true, color: NAVY })] }));
C.push(P('Croître seul, acheter ou fusionner ? – présentation à deux voix, diapositive par diapositive, avec les justifications à connaître si le jury pose la question.', { size: 26, color: '344054', after: 500 }));
const legend = (w, range, sec) => new TableCell({ width: { size: CW / 2, type: WidthType.DXA }, borders: NB, shading: { type: ShadingType.CLEAR, fill: LIGHT, color: 'auto' }, margins: { top: 200, bottom: 200, left: 240, right: 240 },
  children: [P(who(w), { size: 30, bold: true, color: col(w), after: 60 }), P(range, { size: 22, after: 40 }), P('Temps de parole ≈ ' + mmss(sec), { size: 22, color: MUTED, after: 0 })] });
C.push(new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [CW / 2, CW / 2], rows: [new TableRow({ children: [legend('A', 'Diapositives 1 à 12 : contexte, stratégie, cible, synergies, constat de valeur', tot.A), legend('B', 'Diapositives 13 à 24 : méthode, mode de paiement, parité, mise en œuvre, recommandation', tot.B)] })] }));
C.push(P('', { after: 300 }));
C.push(P('Durée totale estimée : ' + mmss(tot.A + tot.B) + ' de parole (rythme d’environ 145 mots par minute), soit un peu moins de 10 minutes avec les pauses et les animations.', { size: 22, bold: true, color: NAVY }));
C.push(P('Conseils pour l’oral', { size: 24, bold: true, color: NAVY, after: 80 }));
['Le texte est à dire avec vos mots : retenez la structure et les chiffres, ne lisez pas.', 'Laissez 1 à 2 secondes à chaque nouvelle diapositive : les éléments apparaissent seuls, en fondu.', 'Passage de relais à la diapositive 12 : Personne A termine par « Je laisse [prénom de B] vous expliquer… ».', 'Les blocs « Si on vous interroge » ne se disent pas pendant la présentation : ils servent aux questions du jury.', 'Les mêmes textes figurent dans les notes du PowerPoint (mode Présentateur).'].forEach(t => C.push(BUL(t, { size: 21, color: '344054' })));

// ----- Répartition -----
C.push(new Paragraph({ children: [new PageBreak()] }));
C.push(P('Déroulé et répartition', { size: 32, bold: true, color: NAVY, after: 200 }));
const brd = { style: BorderStyle.SINGLE, size: 4, color: 'D6DDE8' }; const B4 = { top: brd, bottom: brd, left: brd, right: brd };
const cell = (t, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: B4, shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: { top: 50, bottom: 50, left: 90, right: 90 }, children: [P(t, { size: 19, bold: o.bold, color: o.color, after: 0, align: o.align })] });
const ws = [900, 5938, 1600, 1200];
let cum = 0;
C.push(new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: ws, rows: [
  new TableRow({ tableHeader: true, children: ['Diapo', 'Titre', 'Intervenant', 'Fin à'].map((h, i) => cell(h, ws[i], { fill: NAVY, color: 'FFFFFF', bold: true })) }),
  ...S.map(e => { cum += dur(e.text); return new TableRow({ children: [cell(String(e.n).padStart(2, '0'), ws[0], { align: AlignmentType.CENTER }), cell(e.title, ws[1]), cell(who(e.who), ws[2], { color: col(e.who), bold: true }), cell(mmss(cum), ws[3], { align: AlignmentType.CENTER })] }); })] }));

// ----- Diapositive par diapositive -----
S.forEach((e, i) => {
  const sec = dur(e.text);
  if (i % 2 === 0) C.push(new Paragraph({ children: [new PageBreak()] }));
  C.push(new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [CW], rows: [new TableRow({ children: [new TableCell({ width: { size: CW, type: WidthType.DXA }, borders: NB, shading: { type: ShadingType.CLEAR, fill: col(e.who), color: 'auto' }, margins: { top: 90, bottom: 90, left: 180, right: 180 },
    children: [new Paragraph({ children: [new TextRun({ text: `DIAPO ${String(e.n).padStart(2, '0')}  ·  ${e.title}`, font: 'Calibri', size: 22, bold: true, color: 'FFFFFF' }), new TextRun({ text: `     ${who(e.who)} · ${mmss(sec)}`, font: 'Calibri', size: 20, color: 'FFFFFF' })] })] })] })] }));
  const img = fs.readFileSync(path.join(__dirname, 'thumbs', `s-${String(e.n).padStart(2, '0')}.png`));
  const right = [P(e.text, { size: 22, line: 300, after: 120 })];
  if (e.justif.length) { right.push(P('Si on vous interroge', { size: 19, bold: true, color: col(e.who), after: 40 })); e.justif.forEach(j => right.push(BUL(j))); }
  C.push(new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [3300, CW - 3300], rows: [new TableRow({ children: [
    new TableCell({ width: { size: 3300, type: WidthType.DXA }, borders: NB, margins: { top: 140, right: 160 }, children: [new Paragraph({ children: [new ImageRun({ type: 'png', data: img, transformation: { width: 205, height: 115 } })] })] }),
    new TableCell({ width: { size: CW - 3300, type: WidthType.DXA }, borders: NB, margins: { top: 140 }, children: right })] })] }));
  C.push(P('', { after: 200 }));
});

// ----- Questions probables -----
C.push(new Paragraph({ children: [new PageBreak()] }));
C.push(P('Questions probables du jury', { size: 32, bold: true, color: NAVY, after: 200 }));
const QA = [
 ['Pourquoi ne pas simplement retenir le cours de bourse comme valeur de Disty ?', 'Le cours reflète ce que le marché est prêt à payer aujourd’hui, avec une prime propre à la Bourse de Casablanca (11,9 fois l’EBITDA contre 9,4 pour les distributeurs comparables). Pour un acquéreur, la seule question est : combien vaut Disty pour moi, synergies comprises ? La réponse est 296 DH au maximum. Le cours sert de prix plancher d’une offre, pas de valeur.'],
 ['Votre DCF n’est-il pas trop prudent ?', 'Nous avons testé les hypothèses : avec un CMPC de 8,5 %, on obtient 295 DH ; avec un BFR réduit à 35 % du CA, 258 DH ; dans le scénario optimiste, 286 DH. Dans tous les cas, la valeur reste sous 350 DH. La conclusion ne dépend donc pas d’une hypothèse isolée.'],
 ['Et si les synergies ne se réalisent pas ?', 'En actions, l’opération devient neutre : les actionnaires de Disway échangent 21,8 % du groupe contre une société de valeur équivalente. En cash, elle détruirait alors environ 167 MDH (399 MDH payés pour 232 MDH de valeur). C’est un argument de plus pour l’échange d’actions.'],
 ['Pourquoi une parité de 10 pour 19 et pas la parité boursière (0,467) ?', 'La parité doit reposer sur des valeurs déterminées avec la même méthode à la même date. Le DCF des deux sociétés donne 0,526, soit 10/19. La parité boursière donnerait moins aux actionnaires de Disty, qui refuseraient : ils recevraient moins que leur contribution au bénéfice (23,4 %).'],
 ['Pourquoi les actionnaires de Disway accepteraient-ils 21,8 % de dilution ?', 'Parce qu’ils détiennent ensuite 78,2 % d’un ensemble plus grand : la valeur de leur part augmente de 50 MDH, le bénéfice par action progresse de 6,8 % et la dette reste à 1,8 fois l’EBITDA. Hakam Abdellatif Finances, premier actionnaire, passerait de 21,8 % à environ 17,1 %.'],
 ['Pourquoi les actionnaires de Disty accepteraient-ils ?', 'Ils reçoivent une prime de 12,8 % sur le cours, deviennent actionnaires d’un titre plus liquide et accèdent au réseau africain de Disway. Le fondateur détiendrait environ 6,5 % du nouveau groupe et garderait la direction de l’activité Disty.'],
 ['Le Conseil de la Concurrence peut-il bloquer l’opération ?', 'Oui, c’est notre principal risque. Disway et Disty sont les deux premiers distributeurs du pays, mais aucune part de marché officielle n’est publiée. Nous proposons d’emblée des engagements : deux réseaux commerciaux distincts et des conditions non discriminatoires pour les revendeurs. Si la part cumulée dépasse nettement 50 %, nous recommandons de revoir le projet.'],
 ['Pourquoi ne pas lancer une offre hostile, puisque 67,5 % du capital de Disty est flottant ?', 'La valeur de Disty repose sur son fondateur, ses commerciaux et ses relations avec les constructeurs. Une offre hostile risquerait de les faire partir et de détruire ce que l’on veut acheter.'],
 ['Pourquoi une prime de taille de 2 % dans le coût des capitaux propres ?', 'Disty est une petite capitalisation (environ 350 MDH) cotée sur le marché alternatif, avec une liquidité réduite. Les investisseurs exigent un rendement plus élevé pour ce risque. Pour Disway, plus grande et plus liquide, nous avons retenu 1 %.'],
];
QA.forEach(([q, a]) => { C.push(P('Q. ' + q, { size: 22, bold: true, color: NAVY, after: 60 })); C.push(P(a, { size: 21, after: 200, line: 290 })); });

const doc = new Document({
  numbering: { config: [{ reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 300, hanging: 200 } } } }] }] },
  styles: { default: { document: { run: { font: 'Calibri', size: 22 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Script oral · Disway × Disty  —  ', size: 16, color: '98A2B3' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '98A2B3' })] })] }) },
    children: C }] });
Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(__dirname, 'script_oral.docx'), b); console.log('ok'); });
