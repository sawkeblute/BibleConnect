"""Import public-domain BSB text and ASV USFX into the reader's JSON format.
Usage: python3 scripts/import-translations.py /path/bsb.txt /path/eng-asv_usfx.zip
Sources: https://bereanbible.com/bsb.txt
         https://ebible.org/Scriptures/eng-asv_usfx.zip
Footnotes, cross-references and XML word metadata are excluded from verse text.
"""
import sys, json, re, zipfile, hashlib
from pathlib import Path
from xml.etree import ElementTree as ET
root = Path(__file__).resolve().parents[1]
base = {p.stem: json.loads(p.read_text()) for p in (root/'public/data/webp').glob('*.json')}
names = {b['book']: bid for bid,b in base.items()}
names.update({'Psalm':'PSA', 'Song of Solomon':'SNG', 'Song of Songs':'SNG'})
def fresh():
    return {bid: {'bookId':bid, 'book':b['book'], 'chapters':{}} for bid,b in base.items()}
def save(version, books, source):
    count=0
    for bid,b in books.items():
        assert set(b['chapters']) == set(base[bid]['chapters']), (version,bid,'chapters')
        for ch,vs in b['chapters'].items():
            assert vs and all(v['text'] for v in vs), (version,bid,ch,'empty')
            assert len({v['number'] for v in vs}) == len(vs), (version,bid,ch,'duplicate')
            count += len(vs)
    dest=root/'public/data'/version;dest.mkdir(exist_ok=True)
    for bid,b in books.items():
        (dest/f'{bid}.json').write_text(json.dumps(b,ensure_ascii=False,separators=(',',':'))+'\n')
    print(version, len(books), 'books;', count, 'verses; source SHA256',hashlib.sha256(Path(source).read_bytes()).hexdigest())
bsb=fresh()
for line in Path(sys.argv[1]).read_text(encoding='utf-8-sig').splitlines():
    m=re.match(r'^(.+) (\d+):(\d+)\t(.*)$',line)
    if not m: continue
    name,ch,num,text=m.groups();bid=names[name]
    if not text.strip(): continue # Omitted verse numbers in the publisher's text stay omitted.
    bsb[bid]['chapters'].setdefault(ch,[]).append({'type':'verse','number':num,'text':text.strip()})
save('bsb',bsb,sys.argv[1])
asv=fresh()
xml=ET.fromstring(zipfile.ZipFile(sys.argv[2]).read('eng-asv_usfx.xml'))
for book in xml.findall('book'):
    bid=book.get('id')
    if bid not in asv: continue
    state={'chapter':None,'verse':None,'parts':[]}
    def flush():
        if state['verse'] is not None:
            text=re.sub(r'\s+',' ',''.join(state['parts'])).strip()
            if text: asv[bid]['chapters'].setdefault(state['chapter'],[]).append({'type':'verse','number':state['verse'],'text':text})
        state['verse']=None;state['parts']=[]
    def walk(el):
        tag=el.tag
        if tag in {'f','x','fe','fig','id','h','toc','s','r','d','cl','cp','rem'}: return
        if tag=='c': flush();state['chapter']=el.get('id')
        elif tag=='v': flush();state['verse']=el.get('id')
        elif tag=='ve': flush()
        if state['verse'] is not None and el.text: state['parts'].append(el.text)
        for child in el:
            walk(child)
            if state['verse'] is not None and child.tail: state['parts'].append(child.tail)
    walk(book);flush()
save('asv',asv,sys.argv[2])
