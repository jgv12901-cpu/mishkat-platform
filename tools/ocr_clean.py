import json,re,glob,os,sys
def clean(t):
    out=[]
    for ln in t.split('\n'):
        s=ln.strip()
        if len(s)<4: continue
        ar=len(re.findall(r'[\u0621-\u064A]',s))
        if ar < max(3, len(s)*0.4): continue
        out.append(s)
    return '\n'.join(out)
def build(n):
    pages=sorted(glob.glob('/tmp/ocr-%s/p-*.txt'%n))
    texts=[clean(open(f,encoding='utf-8',errors='replace').read()) for f in pages]
    texts=[t for t in texts if t]
    chunks=[]; cur=''
    for p in texts:
        if len(cur)+len(p)>12000 and cur: chunks.append(cur); cur=p
        else: cur=(cur+'\n\n'+p).strip()
    if cur: chunks.append(cur)
    os.makedirs('public/texts/%s'%n,exist_ok=True)
    for f in glob.glob('public/texts/%s/*.json'%n):
        if int(os.path.basename(f)[:-5])>=len(chunks): os.remove(f)
    for i,c in enumerate(chunks):
        json.dump({'i':i,'t':c},open('public/texts/%s/%d.json'%(n,i),'w',encoding='utf-8'),ensure_ascii=False)
    meta=json.load(open('public/texts/%s.json'%n,encoding='utf-8'))
    meta['chunks']=len(chunks); meta['ocr']=True
    json.dump(meta,open('public/texts/%s.json'%n,'w',encoding='utf-8'),ensure_ascii=False)
    return len(chunks), sum(len(c) for c in chunks)
if __name__=='__main__':
    for n in sys.argv[1:]:
        print(n, build(n))
