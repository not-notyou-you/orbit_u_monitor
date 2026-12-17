import re,sys
p='skrip_presentasi_skripsi.md'
s=open(p,encoding='utf8').read()
def wc(t):
    t=re.sub(r'\[jeda\]','',t).replace('**','')
    return len(re.findall(r'\S+',t))
W={int(n):wc(t) for n,t in re.findall(r'<!--S(\d+)-->(.*?)<!--/S\1-->',s,re.S)}
for n,w in W.items(): print(n,w)
tot=sum(W.values()); print('total',tot)
def mmss(x): x=round(x); return f"{x//60}:{x%60:02d}"
cum=0
lines=s.split('\n')
for i,l in enumerate(lines):
    m=re.match(r'^## Slide (\d+) ',l)
    if m:
        n=int(m.group(1)); d=W[n]/2
        lines[i+1]=f"Durasi: {round(d)} dtk · Kumulatif {mmss(cum)} → {mmss(cum+d)} · Kata: {W[n]}"
        cum+=d
s='\n'.join(lines)
r=(f"- Total kata skrip (tanpa penanda [jeda] dan **): **{tot}**\n"
   f"- 110 kata/menit: {mmss(tot/110*60)}\n- 120 kata/menit: {mmss(tot/120*60)}\n- 130 kata/menit: {mmss(tot/130*60)}\n"
   f"- Batas presentasi 15:00; sisa pada 120 kata/menit: {mmss(900-tot/2)} untuk jeda dan pindah slide.")
s=re.sub(r'(## Ringkasan waktu\n\n)(.*?)(\n\n## Bagian)',lambda m:m.group(1)+r+m.group(3),s,flags=re.S)
s=s.replace('{RINGKASAN}',r)
open(p,'w',encoding='utf8').write(s)
