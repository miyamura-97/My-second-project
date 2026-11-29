import json, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
R=json.load(open('results.json'))
NAVY='#14325C'; TEAL='#0F8B8D'; ORANGE='#E07A1F'; GREY='#8A94A6'; LIGHT='#DCE3EC'
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'axes.spines.top':False,'axes.spines.right':False})
D=R['D']
# 1 Football field
items=[('ANCC',R['ancc']['vmi'],R['ancc']['vmi']),
 ('Valeur de rendement (Ke 10-14 %)',R['vr']['sens']['14%']/D['shares']*1e6,R['vr']['sens']['10%']/D['shares']*1e6),
 ('DCF (prudent–optimiste)',R['dcf_scen']['prudent'],R['dcf_scen']['optimiste']),
 ('Goodwill (5 ans – perpétuel)',R['goodwill']['pa_5'],R['goodwill']['pa_perp']),
 ('Multiples EV/EBITDA (Q1–Q3)',R['multiples']['res']['prudent (Q1)']['pa'],R['multiples']['res']['optimiste (Q3)']['pa'])]
fig,ax=plt.subplots(figsize=(8,3.6))
for i,(n,lo,hi) in enumerate(items[::-1]):
    col=TEAL if 'DCF' in n else NAVY
    ax.barh(i,max(hi-lo,4),left=lo,color=col,height=0.55)
    ax.text(lo-5,i,f"{lo:.0f}–{hi:.0f}" if hi-lo>1 else f"{lo:.0f}",va='center',ha='right',fontsize=9)
ax.set_yticks(range(len(items))); ax.set_yticklabels([n for n,_,_ in items[::-1]])
ax.axvline(D['price'],color=ORANGE,ls='--',lw=1.5); ax.text(D['price']+3,len(items)-0.45,f"Cours {D['price']:.0f} DH",color=ORANGE,fontsize=9)
ax.axvline(R['prix']['plafond_pa'],color=GREY,ls=':',lw=1.5); ax.text(R['prix']['plafond_pa']-3,len(items)-0.45,f"DCF + 100 % synergies : {R['prix']['plafond_pa']:.0f} DH",color='#555',fontsize=9,ha='right')
ax.set_xlabel('DH par action Disty'); ax.set_xlim(80,420); ax.set_ylim(-0.6,len(items)-0.2)
plt.tight_layout(); plt.savefig('charts/football.png',dpi=200); plt.close()
# 2 FCF
rows=R['dcf']['rows']
fig,ax=plt.subplots(figsize=(7,3.2))
x=[r['annee'] for r in rows]
ax.bar([a-0.2 for a in x],[r['nopat'] for r in rows],0.4,color=NAVY,label='Résultat d\'exploitation net d\'IS')
ax.bar([a+0.2 for a in x],[r['fcf'] for r in rows],0.4,color=TEAL,label='Free cash-flow')
for a,r in zip(x,rows): ax.text(a+0.2,max(r['fcf'],0)+0.8,f"{r['fcf']:.1f}",ha='center',fontsize=8)
ax.set_ylabel('MDH'); ax.legend(frameon=False,fontsize=8); ax.axhline(0,color='#999',lw=0.8)
plt.tight_layout(); plt.savefig('charts/fcf.png',dpi=200); plt.close()
# 3 contributions
c=R['contrib']; ks=list(c.keys())
fig,ax=plt.subplots(figsize=(7,3.2))
cols=[ORANGE if 'Part' in k else NAVY for k in ks]
ax.bar(range(len(ks)),[c[k]*100 for k in ks],color=cols)
for i,k in enumerate(ks): ax.text(i,c[k]*100+0.4,f"{c[k]*100:.1f} %",ha='center',fontsize=8)
ax.set_xticks(range(len(ks))); ax.set_xticklabels([k.replace(' 2025','\n2025').replace(' (','\n(') for k in ks],fontsize=8)
ax.set_ylabel('Poids de Disty dans l\'ensemble (%)'); ax.set_ylim(0,28)
plt.tight_layout(); plt.savefig('charts/contrib.png',dpi=200); plt.close()
# 4 CA evolution
W=R['W']
fig,ax=plt.subplots(figsize=(7,3)); yrs=[2023,2024,2025]
ax.bar([y-0.2 for y in yrs],[W['ca23'],W['ca24'],W['ca25']],0.4,color=NAVY,label='Disway (consolidé)')
ax.bar([y+0.2 for y in yrs],[D['ca23'],D['ca24'],D['ca25']],0.4,color=TEAL,label='Disty Technologies')
for y,v in zip(yrs,[W['ca23'],W['ca24'],W['ca25']]): ax.text(y-0.2,v+20,f"{v:,.0f}".replace(',',' '),ha='center',fontsize=8)
for y,v in zip(yrs,[D['ca23'],D['ca24'],D['ca25']]): ax.text(y+0.2,v+20,f"{v:,.0f}".replace(',',' '),ha='center',fontsize=8)
ax.set_xticks(yrs); ax.set_ylabel('Chiffre d\'affaires (MDH)'); ax.legend(frameon=False,fontsize=8,loc='upper left'); ax.set_ylim(0,2600)
plt.tight_layout(); plt.savefig('charts/ca.png',dpi=200); plt.close()
# 5 value creation
cr=R['creation']; ks=list(cr.keys()); vals=[cr[k]['gain'] for k in ks]
fig,ax=plt.subplots(figsize=(6.5,2.8))
ax.bar(range(3),vals,color=[ORANGE if v<0 else TEAL for v in vals])
for i,v in enumerate(vals): ax.text(i,(v+3) if v>=0 else (v/2),f"{v:+.0f} MDH",ha='center',va='bottom' if v>=0 else 'center',fontsize=9,color='black' if v>=0 else 'white',fontweight='bold')
ax.set_xticks(range(3)); ax.set_xticklabels(['Numéraire 400 DH','Échange 10 pour 19','Mixte 50/50']); ax.set_ylim(-115,65)
ax.axhline(0,color='#999',lw=0.8); ax.set_ylabel('Valeur créée pour\nactionnaires Disway (MDH)')
plt.tight_layout(); plt.savefig('charts/creation.png',dpi=200); plt.close()
print('ok')
