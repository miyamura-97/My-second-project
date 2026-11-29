# Étude stratégique – Disway / Disty Technologies (Fusions & Acquisitions, ENCG S9)

| Fichier | Contenu |
|---|---|
| `Rapport_Etude_Disway_Disty.docx` | Rapport complet (27 p.) suivant le processus du cours |
| `Presentation_Disway_Disty.pptx` | 12 diapositives, ~9 min 30, notes orales minutées |
| `Script_oral_Disway_Disty.pdf` | Script oral à deux voix (A : diapos 1-12, B : 13-24), justifications et questions probables du jury |
| `model/script.js` | Texte du script (alimente les notes du PowerPoint et le PDF) |
| `model/model.py` | Données sourcées + hypothèses (H) + tous les calculs → `model/results.json` |
| `model/anim.py` | Ajoute transitions en fondu et apparitions échelonnées au PowerPoint |
| `model/assets/` | Logo Disway (recadré de la capture fournie) et fond « circuit » |
| `model/charts.py` | Graphiques du rapport |
| `model/report.js`, `model/deck.js` | Génération du Word et du PowerPoint (design premium, icônes) à partir de `results.json` |

Régénérer : `cd model && python3 model.py && python3 charts.py && node report.js && node deck.js && python3 anim.py ../Presentation_Disway_Disty.pptx`
(modules npm `docx`, `pptxgenjs`, `react`, `react-dom`, `react-icons`, `sharp` ; définir `NODE_MODULES_DIR` si besoin).
