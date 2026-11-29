"""Post-traitement : transitions en fondu + apparitions échelonnées (objets nommés aK_n)."""
import re, sys, zipfile, shutil, os
src = sys.argv[1]; tmp = src + '.tmp'
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED)
def timing(groups, sp_text_ids):
    cid = [3]
    def nid(): cid[0] += 1; return cid[0]
    pars = []
    for k in sorted(groups):
        effs = []
        for j, spid in enumerate(groups[k]):
            effs.append(f'<p:par><p:cTn id="{nid()}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="{"afterEffect" if j == 0 else "withEffect"}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                        f'<p:set><p:cBhvr><p:cTn id="{nid()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
                        f'<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{nid()}" dur="450"/><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>')
        delay = 0 if not pars else 150
        pars.append(f'<p:par><p:cTn id="{nid()}" fill="hold"><p:stCondLst><p:cond delay="{delay}"/></p:stCondLst><p:childTnLst>{"".join(effs)}</p:childTnLst></p:cTn></p:par>')
    # chaîne séquentielle : chaque groupe démarre après le précédent (imbrication par délais cumulés)
    seq = []
    t = 0
    for k, p in enumerate(pars):
        p = re.sub(r'<p:cond delay="\d+"/>', f'<p:cond delay="{t}"/>', p, count=1); seq.append(p); t += 380
    bld = ''.join(f'<p:bldP spid="{i}" grpId="0" animBg="1"/>' for i in sp_text_ids)
    return ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
            '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
            '<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>'
            + ''.join(seq) +
            '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn>'
            '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
            '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
            '</p:childTnLst></p:cTn></p:par></p:tnLst>' + (f'<p:bldLst>{bld}</p:bldLst>' if bld else '') + '</p:timing>')
n_anim = 0
for it in zin.infolist():
    data = zin.read(it.filename)
    if re.match(r'ppt/slides/slide\d+\.xml$', it.filename):
        x = data.decode('utf8')
        groups = {}; sp_text = []
        for m in re.finditer(r'<p:cNvPr id="(\d+)" name="a(\d+)_\d+"', x):
            groups.setdefault(int(m.group(2)), []).append(m.group(1))
        for m in re.finditer(r'<p:sp>\s*<p:nvSpPr>\s*<p:cNvPr id="(\d+)" name="a\d+_\d+".*?</p:sp>', x, re.S):
            if '<a:t>' in m.group(0): sp_text.append(m.group(1))
        tr = '<p:transition spd="med"><p:fade/></p:transition>'
        x = x.replace('</p:sld>', tr + (timing(groups, sp_text) if groups else '') + '</p:sld>')
        n_anim += sum(len(v) for v in groups.values())
        data = x.encode('utf8')
    zout.writestr(it, data)
zout.close(); shutil.move(tmp, src); print('objets animés :', n_anim)
