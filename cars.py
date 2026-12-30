#!/usr/bin/env python3
"""assets/cars/NNN.glb dosyalarını katalogla eşleştirir, boyutu denetler, CREDITS.txt yazar."""
import json,os,sys
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'assets','cars');p=os.path.join(d,'catalog.json')
C=json.load(open(p,encoding='utf-8'));total=0
for c in C:
    f=os.path.join(d,c['id']+'.glb');c['file']=os.path.isfile(f);c['bytes']=os.path.getsize(f) if c['file'] else 0;total+=c['bytes']
json.dump(C,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
have=[c for c in C if c['file']]
open(os.path.join(d,'CREDITS.txt'),'w',encoding='utf-8').write(''.join(f"{c['id']} {c['name']} | {c['author']} | {c['license']} {c.get('licenseUrl','https://creativecommons.org/licenses/by/4.0/')} | {c['url']} | changes: {c['changes']} | verified: {c['verified']}\n" for c in have))
print(f"Dosya: {len(have)}/{len(C)}  Toplam: {total} bayt (sınır 30000000)  Onaysız: {sum(not c['verified'] for c in have)}")
print('Eksik:',' '.join(c['id'] for c in C if not c['file']))
sys.exit(total>30_000_000)
