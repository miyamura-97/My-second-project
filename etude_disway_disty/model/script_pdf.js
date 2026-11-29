// Version orale simple : diapositive à gauche, texte à dire à droite, questions du prof en dessous → Word → PDF
const fs = require('fs'); const path = require('path');
const NM = process.env.NODE_MODULES_DIR ? process.env.NODE_MODULES_DIR + '/' : '';
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, ShadingType, ImageRun, LevelFormat, Footer, PageNumber, PageBreak, PageOrientation } = require(NM + 'docx');
const S = require('./script.js');
const NAVY = '051B42', RED = 'C41E24', CYAN = '1AA3D6', GREY = '6B7280', LIGHT = 'F3F5F8', RED2 = 'FBE9E9';
const PW = 16838, PH = 11906, M = 850, CW = PW - 2 * M;
const dur = t => Math.max(5, Math.round(t.split(/\s+/).length / 2.45 / 5) * 5);
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const col = w => w === 'A' ? CYAN : RED;
const who = w => w === 'A' ? 'Personne A' : 'Personne B';
const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }; const NB = { top: none, bottom: none, left: none, right: none };
const run = (t, o = {}) => new TextRun({ text: t, font: 'Calibri', size: o.size || 24, bold: o.bold, italics: o.it, color: o.color || '1E1E1E' });
const P = (t, o = {}) => new Paragraph({ children: Array.isArray(t) ? t : [run(t, o)], spacing: { after: o.after ?? 100, line: o.line || 300 }, alignment: o.align || AlignmentType.LEFT });
const cell = (w, children, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: o.borders || NB, shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, margins: o.m || { top: 100, bottom: 100, left: 160, right: 160 }, children });
const thumb = n => fs.readFileSync(path.join(__dirname, 'thumbs', `s-${String(n).padStart(2, '0')}.png`));
const tot = { A: 0, B: 0 }; S.forEach(e => tot[e.who] += dur(e.text));

const C = [];
// ---------- Page de garde ----------
C.push(P('VERSION ORALE', { size: 26, bold: true, color: CYAN, after: 360 }));
C.push(P('Disway × Disty Technologies', { size: 60, bold: true, color: NAVY, after: 160, line: 240 }));
C.push(P('Ce qu’il faut dire sur chaque diapositive, en mots simples, et comment répondre si le professeur demande « pourquoi ? ».', { size: 28, color: '344054', after: 400 }));
const leg = (w, r, sec) => cell(CW / 2, [P(who(w), { size: 34, bold: true, color: col(w), after: 60 }), P(r, { size: 24, after: 40 }), P('Temps de parole ≈ ' + mmss(sec), { size: 22, color: GREY, after: 0 })], { fill: LIGHT, m: { top: 220, bottom: 220, left: 260, right: 260 } });
C.push(new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [CW / 2, CW / 2], rows: [new TableRow({ children: [leg('A', 'Diapositives 1 à 12 : le problème de Disway, le choix de Disty, les méthodes d’évaluation', tot.A), leg('B', 'Diapositives 13 à 27 : la valeur de Disty, comment payer, la parité, la mise en œuvre, la décision (28 et 29 : annexes)', tot.B)] })] }));
C.push(P('', { after: 200 }));
C.push(P('Comment utiliser ce document', { size: 28, bold: true, color: NAVY, after: 100 }));
['À l’oral, dites seulement le résultat et ce qu’il veut dire. Tout ce qu’il faut dire est écrit en grand dans « À DIRE », y compris la phrase des pages de section. Sur les diapositives chiffrées (4, 5, 6, 9, 11, 13, 15, 16, 17, 25), le calcul est affiché dans l’encadré bleu « Calcul » ; pour les autres, il est dans les réponses « Si le prof demande ».', 'Le professeur peut vous interrompre à chaque diapositive : les réponses prêtes sont dans les encadrés « Si le prof demande ».', 'Une bonne réponse a toujours la même forme : le chiffre, d’où il vient, et pourquoi nous l’avons choisi.', 'Si vous ne savez pas : « C’est une hypothèse de notre étude, elle est détaillée dans le rapport. »', 'Passage de relais à la diapositive 12 : Personne A dit « Je laisse [prénom de B] présenter le résultat. »']
  .forEach(t => C.push(new Paragraph({ numbering: { reference: 'b', level: 0 }, children: [run(t, { size: 28 })], spacing: { after: 100 } })));

// ---------- Une page par diapositive (les pages de section sont rattachées à la diapositive suivante) ----------
let pendingDiv = null;
S.forEach((e, i) => {
  const isDiv = !!e.div;
  if (isDiv) { pendingDiv = e; return; }
  C.push(new Paragraph({ children: [new PageBreak()] }));
  const divPart = pendingDiv ? [P(`D’ABORD, DIAPO ${String(pendingDiv.n).padStart(2, '0')} (page de section) :`, { size: 22, bold: true, color: GREY, after: 40 }), P(pendingDiv.text, { size: 38, line: 400, after: 160 }), P(`PUIS, DIAPO ${String(e.n).padStart(2, '0')} :`, { size: 22, bold: true, color: GREY, after: 40 })] : [];
  pendingDiv = null;
  const sec = dur(e.text);
  C.push(new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [CW], rows: [new TableRow({ children: [cell(CW, [P([run(`DIAPO ${String(e.n).padStart(2, '0')}  ·  ${e.title}`, { size: 28, bold: true, color: 'FFFFFF' }), run(`      ${who(e.who)}  ·  ≈ ${mmss(sec)}`, { size: 24, color: 'FFFFFF' })], { after: 0 })], { fill: col(e.who), m: { top: 90, bottom: 90, left: 200, right: 200 } })] })] }));
  const left = 6400, right = CW - left;
  C.push(new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [left, right], rows: [new TableRow({ children: [
    cell(left, [new Paragraph({ children: [new ImageRun({ type: 'png', data: thumb(e.n), transformation: { width: 410, height: 231 } })] })], { m: { top: 160, bottom: 80, left: 0, right: 200 } }),
    cell(right, [P('À DIRE', { size: 24, bold: true, color: col(e.who), after: 80 }), ...divPart, P(e.text, { size: 40, line: 420, after: 0 })], { m: { top: 160, bottom: 80, left: 200, right: 100 } })] })] }));
  if (e.qa.length) {
    C.push(P('SI LE PROF DEMANDE…', { size: 26, bold: true, color: RED, after: 60 }));
    const qw = 5200, aw = CW - qw;
    const brd = { style: BorderStyle.SINGLE, size: 4, color: 'E4E7EC' }; const B4 = { top: brd, bottom: brd, left: none, right: none };
    C.push(new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: [qw, aw], rows: e.qa.map(([q, a]) => new TableRow({ children: [
      cell(qw, [P('« ' + q + ' »', { size: 30, bold: true, color: NAVY, after: 0 })], { borders: B4, fill: RED2, m: { top: 70, bottom: 70, left: 140, right: 140 } }),
      cell(aw, [P(a, { size: 30, after: 0 })], { borders: B4, m: { top: 70, bottom: 70, left: 160, right: 140 } })] })) }));
  }
});

// ---------- Questions générales de fin ----------
C.push(new Paragraph({ children: [new PageBreak()] }));
C.push(P('Questions générales possibles à la fin', { size: 34, bold: true, color: NAVY, after: 160 }));
const QG = [
 ['Pourquoi ne pas prendre simplement le cours de bourse comme valeur ?', 'Le cours dit ce que le marché paie aujourd’hui, avec une prime. Pour Disway, la vraie question est : combien vaut Disty pour nous, avec les synergies ? Réponse : 296 dirhams au maximum.'],
 ['Votre DCF n’est-il pas trop prudent ?', 'Nous avons testé : avec un taux de 8,5 %, on obtient 295 dirhams ; avec moins de stocks, 258 ; dans le meilleur scénario, 286. Toujours sous 350.'],
 ['Pourquoi les actionnaires de Disty accepteraient-ils ?', 'Ils gagnent 12,8 % par rapport au cours, leurs actions deviennent plus faciles à vendre, et le fondateur garde 6,5 % du nouveau groupe et la direction de Disty.'],
 ['Pourquoi les actionnaires de Disway accepteraient-ils 21,8 % de dilution ?', 'Parce que leur part vaut plus après : +50 millions. Et leur bénéfice par action augmente d’environ 7 %.'],
 ['Pourquoi une parité de 10 pour 19 et pas celle de la bourse (0,467) ?', 'La règle est la même méthode pour les deux sociétés. Avec la parité de bourse, les actionnaires de Disty recevraient moins que ce qu’ils apportent : ils refuseraient.'],
 ['Quelles sont les limites de votre étude ?', 'Certaines données n’ont pas pu être vérifiées dans les documents originaux, les synergies sont des hypothèses, et les parts de marché ne sont pas publiées. Le risque de concurrence reste le principal point à surveiller.'],
];
QG.forEach(([q, a]) => { C.push(P('« ' + q + ' »', { size: 30, bold: true, color: NAVY, after: 60 })); C.push(P(a, { size: 28, after: 240, line: 330 })); });

const doc = new Document({
  numbering: { config: [{ reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 340, hanging: 220 } } } }] }] },
  styles: { default: { document: { run: { font: 'Calibri', size: 24 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 750, bottom: 750, left: M, right: M } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Version orale · Disway × Disty  —  ', size: 16, color: '98A2B3' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '98A2B3' })] })] }) },
    children: C }] });
Packer.toBuffer(doc).then(b => { fs.writeFileSync(path.join(__dirname, 'script_oral.docx'), b); console.log('ok'); });
