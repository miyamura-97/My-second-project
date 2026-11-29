"""Modèle de calcul – Étude Disway / Disty Technologies.
Toutes les données réelles sont sourcées dans sources.md ; les hypothèses sont marquées H_.
Montants en MDH sauf mention contraire."""
import json, statistics
from fractions import Fraction

R = {}
# ---------------- Données réelles Disty Technologies (2025, comptes sociaux) ----------------
D = dict(ca23=540.8, ca24=547.8, ca25=638.3, ebitda23=30.8, ebitda25=38.1, rex24=29.7,
         rn23=18.8, rn24=19.4, rn25=25.9, cp25=185.0, nd23=139.5, nd24=95.4, nd25=86.4, nd_s1_26=153.6,
         creances25=192.0, immo25=4.3, shares=998_110, price=350.0, dps25=19.5, ipo_price=284.0)
D['rex25'] = round(D['rex24']*1.209, 1)            # +20,9 % publié -> 35,9 (déduit)
D['da25'] = round(D['ebitda25']-D['rex25'], 1)     # dotations déduites
D['div25'] = D['dps25']*D['shares']/1e6            # 19,46 MDH versés en 2026
D['mcap'] = D['price']*D['shares']/1e6
# ---------------- Données réelles Disway (2025, consolidé) ----------------
W = dict(ca23=1869.6, ca24=1905, ca25=2076, rex23=126, rex24=103, rex25=108, rn23=65.5, rn24=79, rn25=85,
         cp25=685.85, nd25=208.6, shares=1_885_762, price=750.0, dps25=44.0)
W['div25'] = W['dps25']*W['shares']/1e6
W['mcap'] = W['price']*W['shares']/1e6
# ---------------- Paramètres de marché ----------------
M = dict(rf=0.0371, erp=0.067, beta_u=0.64, tax=0.20, H_size=0.02, kd=0.0510, g=0.02)

# ===== 1. ANCC (approche patrimoniale) =====
cp_apres_aff = D['cp25'] - D['div25']
H_actif_fictif = 0.0                     # immobilisations quasi nulles (≈4,3 MDH)
H_prov_creances = 0.02*D['creances25']   # hypothèse prudente : 2 % des créances
ancc = cp_apres_aff - H_actif_fictif - H_prov_creances
R['ancc'] = dict(cp=D['cp25'], div=D['div25'], cp_apres=cp_apres_aff, actif_fictif=H_actif_fictif,
                 moins_value=H_prov_creances, ancc=ancc, vmc=cp_apres_aff/D['shares']*1e6, vmi=ancc/D['shares']*1e6)

# ===== Coût des capitaux propres et CMPC =====
de = D['nd25']/D['mcap']
beta_l = M['beta_u']*(1+(1-M['tax'])*de)
ke = M['rf'] + beta_l*M['erp'] + M['H_size']
we = D['mcap']/(D['mcap']+D['nd25']); wd = 1-we
kd_net = M['kd']*(1-M['tax'])
wacc = we*ke + wd*kd_net
R['wacc'] = dict(de=de, beta_l=beta_l, ke=ke, we=we, wd=wd, kd_net=kd_net, wacc=wacc)

# ===== 2. Valeur de rendement =====
rn_norm = D['rn25']                       # aucun élément non courant publié (H)
vr = rn_norm/ke
R['vr'] = dict(rn=rn_norm, taux=ke, vr=vr, par_action=vr/D['shares']*1e6,
               sens={f"{t:.0%}": rn_norm/t for t in (0.10, 0.12, 0.14)})

# ===== 3. DCF =====
years = [2026, 2027, 2028, 2029, 2030]
H_growth = [0.12, 0.08, 0.07, 0.06, 0.05]
H_margin = 0.060
H_da_pct = 0.0035; H_capex_pct = 0.0045
bfr_pct = (D['cp25'] + D['nd25'] - D['immo25'])/D['ca25']   # BFR implicite / CA
def dcf(wacc, g, growth=H_growth, margin=H_margin, bfr=bfr_pct, syn=None):
    ca_prev = D['ca25']; bfr_prev = bfr*ca_prev; rows=[]; pv=0
    for i,(y,gr) in enumerate(zip(years, growth)):
        ca = ca_prev*(1+gr); ebitda = margin*ca; da = H_da_pct*ca; ebit = ebitda-da
        nopat = ebit*(1-M['tax']); capex = H_capex_pct*ca; bfr_y = bfr*ca; dbfr = bfr_y-bfr_prev
        fcf = nopat + da - capex - dbfr; df = (1+wacc)**-(i+1); pv += fcf*df
        rows.append(dict(annee=y, ca=ca, ebitda=ebitda, da=da, ebit=ebit, nopat=nopat, capex=capex, dbfr=dbfr, fcf=fcf, df=df, pv=fcf*df))
        ca_prev, bfr_prev = ca, bfr_y
    last = rows[-1]
    fcf_norm = last['nopat'] - bfr*last['ca']*g          # capex = D&A ; BFR croît au rythme g
    vt = fcf_norm*(1+g)/(wacc-g); pv_vt = vt*rows[-1]['df']
    ev = pv + pv_vt
    eq = ev - D['nd25'] - D['div25']
    return dict(rows=rows, sum_pv=pv, fcf_norm=fcf_norm, vt=vt, pv_vt=pv_vt, ev=ev, equity=eq, par_action=eq/D['shares']*1e6)
base = dcf(wacc, M['g'])
R['dcf'] = base; R['dcf']['bfr_pct']=bfr_pct
R['dcf_sens'] = {f"{w:.1%}": {f"{g:.1%}": dcf(w, g)['par_action'] for g in (0.015, 0.02, 0.025)} for w in (wacc-0.01, wacc, wacc+0.01)}
R['dcf_scen'] = {
  'prudent': dcf(wacc, M['g'], growth=[0.08,0.06,0.05,0.04,0.03], margin=0.055)['par_action'],
  'central': base['par_action'],
  'optimiste': dcf(wacc, M['g'], growth=[0.15,0.10,0.08,0.07,0.06], margin=0.065)['par_action']}

# ===== 4. Goodwill (méthode mixte) =====
i = M['rf']; r_gw = 0.15
A = ancc; B = rn_norm; sp = B - i*A
gw_perp = sp/r_gw
ann5 = (1-(1+r_gw)**-5)/r_gw
gw_5 = sp*ann5
R['goodwill'] = dict(A=A, B=B, i=i, iA=i*A, superprofit=sp, r=r_gw, gw_perp=gw_perp, v_perp=A+gw_perp,
                     gw_5=gw_5, v_5=A+gw_5, ann5=ann5,
                     pa_perp=(A+gw_perp)/D['shares']*1e6, pa_5=(A+gw_5)/D['shares']*1e6)

# ===== 5. Multiples EV/EBITDA =====
panel = [("Ingram Micro (US)",5.9),("TD SYNNEX (US)",9.0),("Esprinet (IT)",9.3),("Arrow Electronics (US)",9.5),
         ("ALSO Holding (CH)",10.1),("Disway (MA)",13.8)]
vals = sorted(v for _,v in panel)
def pct(p):
    k=(len(vals)-1)*p; f=int(k); c=min(f+1,len(vals)-1); return vals[f]+(vals[c]-vals[f])*(k-f)
q1, med, q3 = pct(0.25), statistics.median(vals), pct(0.75)
mult = {}
for lab,m in (("prudent (Q1)",q1),("médian",med),("optimiste (Q3)",q3)):
    ev = m*D['ebitda25']; eq = ev - D['nd25'] - D['div25']
    mult[lab] = dict(m=m, ev=ev, eq=eq, pa=eq/D['shares']*1e6)
pe_panel = [("TD SYNNEX",12.1),("Arrow",13.5),("Esprinet",14.4),("Ingram Micro",16.0),("Disway",17.2),("Microdata",22.9),("ALSO",26.6)]
pe_med = statistics.median(v for _,v in pe_panel)
R['multiples'] = dict(panel=panel, q1=q1, med=med, q3=q3, res=mult, pe_panel=pe_panel, pe_med=pe_med,
                      pe_val=pe_med*D['rn25'], pe_pa=pe_med*D['rn25']/D['shares']*1e6)

# ===== Synthèse des valeurs (par action DH) =====
R['synthese'] = {
  'ANCC': R['ancc']['vmi'], 'Valeur de rendement': R['vr']['par_action'],
  'DCF (central)': base['par_action'], 'Goodwill (rente 5 ans)': R['goodwill']['pa_5'],
  'Goodwill (perpétuel)': R['goodwill']['pa_perp'], 'Multiples EV/EBITDA (médiane)': mult['médian']['pa'],
  'Cours de bourse (nov. 2026)': D['price']}

# ===== 6. Synergies =====
ca_base = {r['annee']: r['ca'] for r in base['rows']}
H_syn = dict(achats_pct=0.003, logistique=1.5, structure=2.0, ca_afrique=15.0, marge=H_margin, dyssyn_pct=0.03,
             fin_spread=0.0510-0.0431, dette_moy=120.0, bfr_gain_pct=0.02, cout_integ={2027:6.0, 2028:3.0}, phase={2026:0,2027:0.5,2028:1,2029:1,2030:1})
syn_rows=[]; pv_syn=0
for k,r in enumerate(base['rows']):
    y=r['annee']; ph=H_syn['phase'][y]; ca=r['ca']
    achats=H_syn['achats_pct']*ca*ph; log=H_syn['logistique']*ph; struct=H_syn['structure']*ph
    rev=H_syn['ca_afrique']*H_syn['marge']*ph; dys=-H_syn['dyssyn_pct']*ca*H_syn['marge']*ph
    fin=H_syn['fin_spread']*H_syn['dette_moy']*ph
    ebitda_syn=achats+log+struct+rev+dys
    integ=-H_syn['cout_integ'].get(y,0)
    bfr_rel = H_syn['bfr_gain_pct']*ca if y==2028 else 0.0
    flux=(ebitda_syn+fin+integ)*(1-M['tax'])+bfr_rel
    df=r['df']; pv_syn+=flux*df
    syn_rows.append(dict(annee=y, achats=achats, logistique=log, structure=struct, revenus=rev, dyssyn=dys, ebitda=ebitda_syn,
                         financieres=fin, integration=integ, bfr=bfr_rel, flux=flux, pv=flux*df))
run = syn_rows[-1]
run_rate_net = (run['ebitda']+run['financieres'])*(1-M['tax'])
vt_syn = run_rate_net*(1+M['g'])/(wacc-M['g'])*base['rows'][-1]['df']
R['synergies'] = dict(rows=syn_rows, pv_explicite=pv_syn, pv_vt=vt_syn, total=pv_syn+vt_syn,
                      run_rate_ebitda=run['ebitda'], run_rate_fin=run['financieres'], run_rate_net=run_rate_net,
                      par_action=(pv_syn+vt_syn)/D['shares']*1e6)

W['ancc_pa'] = (W['cp25']-W['div25'])/W['shares']*1e6; W['bpa']=W['rn25']/W['shares']*1e6
# ===== 11. Valorisation de Disway par les mêmes méthodes (pour la parité) =====
H_W = dict(ebitda25=121.3, growth=[0.09,0.07,0.06,0.05,0.04], margin=0.058, da_pct=0.0064, capex_pct=0.007, bfr_pct=0.38, size=0.01)
de_w = W['nd25']/W['mcap']; beta_w = M['beta_u']*(1+(1-M['tax'])*de_w)
ke_w = M['rf']+beta_w*M['erp']+H_W['size']; we_w = W['mcap']/(W['mcap']+W['nd25'])
wacc_w = we_w*ke_w+(1-we_w)*0.0431*(1-M['tax'])
ca_prev=W['ca25']; bfr_prev=H_W['bfr_pct']*ca_prev; pvw=0; rows_w=[]
for k,gr in enumerate(H_W['growth']):
    ca=ca_prev*(1+gr); ebitda=H_W['margin']*ca; da=H_W['da_pct']*ca; nopat=(ebitda-da)*(1-M['tax'])
    capex=H_W['capex_pct']*ca; b=H_W['bfr_pct']*ca; fcf=nopat+da-capex-(b-bfr_prev); df=(1+wacc_w)**-(k+1); pvw+=fcf*df
    rows_w.append(dict(annee=years[k], ca=ca, ebitda=ebitda, fcf=fcf)); ca_prev, bfr_prev = ca, b
fcfn_w = nopat - H_W['bfr_pct']*ca*M['g']
vt_w = fcfn_w*(1+M['g'])/(wacc_w-M['g']); ev_w = pvw+vt_w*df
eq_w = ev_w - W['nd25'] - W['div25']
W['dcf_pa'] = eq_w/W['shares']*1e6
W['vr_pa'] = W['rn25']/ke_w/W['shares']*1e6
W['mult_pa'] = (med*H_W['ebitda25']-W['nd25']-W['div25'])/W['shares']*1e6
R['disway_val'] = dict(H=H_W, ke=ke_w, wacc=wacc_w, beta=beta_w, sum_pv=pvw, vt=vt_w, pv_vt=vt_w*df, ev=ev_w, equity=eq_w,
                       dcf_pa=W['dcf_pa'], vr_pa=W['vr_pa'], mult_pa=W['mult_pa'], ancc_pa=W['ancc_pa'], rows=rows_w)
# ===== 7. Prix : plancher / plafond / offre =====
v0 = base['equity']; S = R['synergies']['total']
H_share_syn = 0.40
offre_total = v0 + H_share_syn*S
offre_pa_calc = offre_total/D['shares']*1e6
OFFRE_PA = 400.0   # prix retenu (arrondi négociable) – vérifié ci-dessous
R['prix'] = dict(v0=v0, S=S, plafond=v0+S, plafond_pa=(v0+S)/D['shares']*1e6, offre_calc_pa=offre_pa_calc,
                 offre_pa=OFFRE_PA, offre_total=OFFRE_PA*D['shares']/1e6, prime_cours=OFFRE_PA/D['price']-1,
                 part_syn_cedee=(OFFRE_PA*D['shares']/1e6-v0)/S, pe_implicite=OFFRE_PA/(D['rn25']/D['shares']*1e6),
                 ev_ebitda_implicite=(OFFRE_PA*D['shares']/1e6+D['nd25']+D['div25'])/D['ebitda25'])

# ===== 8. Parité d'échange (fusion-absorption Disty par Disway) =====
vu_abs = W['dcf_pa']; vu_ab = base['par_action']   # mêmes méthodes, même date (DCF)
ratio = Fraction(vu_ab/vu_abs).limit_denominator(20)
n_new_exact = D['shares']*vu_ab/vu_abs
n_new = D['shares']*ratio.numerator//ratio.denominator
apport = D['shares']*vu_ab/1e6   # valeur de l'apport = valeur retenue de Disty
aug_cap = n_new*100/1e6
prime_fusion = apport - aug_cap
rompus = n_new_exact - n_new
soulte = apport - n_new*vu_abs/1e6
crit = {'Cours de bourse': (D['price'], W['price']),
        'BPA 2025': (D['rn25']/D['shares']*1e6, W['bpa']),
        'ANCC par action': (R['ancc']['vmi'], W['ancc_pa']),
        }
R['parite'] = dict(ratio=f"{ratio.numerator}/{ratio.denominator}", ratio_val=float(ratio), exact=vu_ab/vu_abs,
                   n_new=n_new, n_new_exact=n_new_exact, apport=apport, aug_cap=aug_cap,
                   prime_fusion=prime_fusion, soulte=soulte, rompus=rompus, vu_ab=vu_ab, vu_abs=vu_abs, equiv_marche=float(ratio)*W['price'], prime_marche=float(ratio)*W['price']/D['price']-1, criteres={k:(a,b,a/b) for k,(a,b) in crit.items()},
                   dilution=n_new/(W['shares']+n_new), elhimdy_post=0.2979*n_new/(W['shares']+n_new))

# ===== 9. Scénarios de financement : relution / levier =====
H_ebitda_disway = 121.3   # estimation consensus (Zonebourse), Disway ne publie pas d'EBITDA
kd_disway = 0.0431
syn_net = R['synergies']['run_rate_net']
price_tot = R['prix']['offre_total']
def scen(cash_share):
    debt = cash_share*price_tot; new_sh = (1-cash_share)*n_new
    rn = W['rn25'] + D['rn25'] + syn_net - debt*kd_disway*(1-M['tax'])
    bpa = rn/(W['shares']+new_sh)*1e6
    nd = W['nd25'] + D['nd25'] + debt
    ebitda = H_ebitda_disway + D['ebitda25'] + R['synergies']['run_rate_ebitda']
    return dict(dette_acq=debt, actions_nouvelles=new_sh, rn=rn, bpa=bpa, relution=bpa/W['bpa']-1,
                nd=nd, levier=nd/ebitda, dilution=new_sh/(W['shares']+new_sh))
R['financement'] = {'Numéraire (bloc + OPA)': scen(1.0), 'Mixte 50/50': scen(0.5), 'Échange d\'actions (fusion)': scen(0.0)}
R['financement_hors_syn'] = (W['rn25']+D['rn25'])/(W['shares']+n_new)*1e6/W['bpa']-1

# ===== 10. Croissance interne : capitaux nécessaires pour +CA équivalent =====
ce_disway = (W['cp25']+W['nd25'])/W['ca25']
R['interne'] = dict(ce_ratio_disway=ce_disway, besoin=ce_disway*D['ca25'],
                    annees_5pct=__import__('math').log((W['ca25']+D['ca25'])/W['ca25'])/__import__('math').log(1.05),
                    annees_9pct=__import__('math').log((W['ca25']+D['ca25'])/W['ca25'])/__import__('math').log(1.09),
                    g_moy=(W['ca25']/W['ca23'])**0.5-1, g_2025=W['ca25']/W['ca24']-1)
R['interne']['annees_moy']=__import__('math').log((W['ca25']+D['ca25'])/W['ca25'])/__import__('math').log(1+R['interne']['g_moy'])
R['parite']['criteres']['DCF (valeur intrinsèque)'] = (base['par_action'], W['dcf_pa'], base['par_action']/W['dcf_pa'])
R['parite']['criteres']['Valeur de rendement'] = (R['vr']['par_action'], W['vr_pa'], R['vr']['par_action']/W['vr_pa'])
R['parite']['criteres']['Multiples EV/EBITDA'] = (mult['médian']['pa'], W['mult_pa'], mult['médian']['pa']/W['mult_pa'])
# contributions
R['contrib'] = {'Capitalisation': D['mcap']/(D['mcap']+W['mcap']), 'Résultat net 2025': D['rn25']/(D['rn25']+W['rn25']),
                'EBITDA 2025': D['ebitda25']/(D['ebitda25']+H_W['ebitda25']), 'ANCC': ancc/(ancc+W['cp25']-W['div25']),
                'Chiffre d\'affaires 2025': D['ca25']/(D['ca25']+W['ca25']), 'DCF': base['equity']/(base['equity']+eq_w),
                'Part reçue (parité retenue)': R['parite']['dilution']}
# ===== 12. Test de création de valeur pour les actionnaires de Disway =====
Vw, Vd, S_ = eq_w, base['equity'], R['synergies']['total']
R['creation'] = {
  'Numéraire 400 DH': dict(valeur_recue=Vd+S_, prix=price_tot, gain=Vd+S_-price_tot),
  'Échange (parité retenue)': dict(part=1-R['parite']['dilution'], avant=Vw, apres=(1-R['parite']['dilution'])*(Vw+Vd+S_), gain=(1-R['parite']['dilution'])*(Vw+Vd+S_)-Vw),
  'Mixte 50/50': None}
dil_m = R['financement']['Mixte 50/50']['dilution']; cash_m = 0.5*price_tot
apres_m = (1-dil_m)*(Vw+Vd+S_-cash_m)
R['creation']['Mixte 50/50'] = dict(part=1-dil_m, avant=Vw, apres=apres_m, gain=apres_m-Vw)
R['dcf_bfr_sens'] = {f"{b:.0%}": dcf(wacc, M['g'], bfr=b)['par_action'] for b in (0.35, bfr_pct, 0.45)}
R['D']=D; R['W']=W; R['M']=M; R['H_syn']={k:(v if not isinstance(v,dict) else {str(a):b for a,b in v.items()}) for k,v in H_syn.items()}
json.dump(R, open(__file__.replace('model.py','results.json'),'w'), indent=1, ensure_ascii=False, default=float)

def p(x): return f"{x:,.1f}".replace(',', ' ')
print("ANCC", {k:round(v,2) for k,v in R['ancc'].items()})
print("WACC", {k:round(v,4) for k,v in R['wacc'].items()})
print("VR", round(vr,1), round(R['vr']['par_action'],1), {k:round(v,1) for k,v in R['vr']['sens'].items()})
for r in base['rows']: print({k:round(v,1) if k!='df' else round(v,4) for k,v in r.items()})
print("DCF", {k:round(v,1) for k,v in base.items() if k!='rows'}, "BFR%", round(bfr_pct,3))
print("sens", {w:{g:round(v) for g,v in d.items()} for w,d in R['dcf_sens'].items()})
print("scen", {k:round(v) for k,v in R['dcf_scen'].items()})
print("GW", {k:round(v,2) for k,v in R['goodwill'].items()})
print("MULT q1/med/q3", q1, med, q3, {k:{a:round(b,1) for a,b in v.items()} for k,v in mult.items()}, "PE", pe_med, round(R['multiples']['pe_pa']))
print("SYN", [ {k:round(v,2) for k,v in r.items()} for r in syn_rows])
print("SYN tot", round(pv_syn,1), round(vt_syn,1), round(S,1), "runrate", round(run['ebitda'],2), round(run_rate_net,2))
print("PRIX", {k:round(v,3) for k,v in R['prix'].items()})
print("PARITE", R['parite'])
print("FIN", {k:{a:round(b,3) for a,b in v.items()} for k,v in R['financement'].items()}, round(R['financement_hors_syn'],4))
print("INT", R['interne'])
print("DISWAY", {k:(round(v,3) if isinstance(v,float) else "") for k,v in R["disway_val"].items()})
print("CONTRIB", {k:round(v,3) for k,v in R["contrib"].items()})
print("CREA", R["creation"])
print("BFRsens", R["dcf_bfr_sens"])
print("PAR", {k:tuple(round(x,3) for x in v) for k,v in R["parite"]["criteres"].items()})
print("SYNTH", {k:round(v) for k,v in R['synthese'].items()})
