"""Optional full-browser corpus test. Downloads public upstream sources, not user email.
Run from an internet-connected environment: python tests/public_templates.py
The published audit used focused source-rule checks on the six fetched source blobs;
this script extends that to the whole app using Chromium. No email is sent.
"""
from pathlib import Path
from urllib.request import urlopen
from hashlib import sha1
from playwright.sync_api import sync_playwright
import base64, os, json
root=Path(__file__).resolve().parents[1]
CASES=[
('emailmonday/Cerberus','main','cerberus-hybrid.html','a9e51c42a2a533429b7df5788813eda27fe40b74'),
('emailmonday/Cerberus','main','cerberus-responsive.html','2810f0f5ed20638c0afedde44f796f05c53eea3b'),
('emailmonday/Cerberus','main','cerberus-fluid.html','42dae51c2989d34c92f60f409b68356acbd44996'),
('mailgun/transactional-email-templates','master','templates/alert.html','7d60d1d09eefa6decb17c5aaa04f1a6eae783cab'),
('mailgun/transactional-email-templates','master','templates/billing.html','9382d3431484530eceb1594fff70d5a22999abdd'),
('mailchimp/email-blueprints','master','templates/2col-1-2-leftsidebar.html','2de26fdce555f5a02749ef1c0e06f0b04eb65fca')]
html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+(root/'style.css').read_text()+'</style>')
for name in ['sample-email.js','tips-kb.js','app.js','enhancements.js']:
    raw=base64.b64encode((root/name).read_bytes()).decode()
    html=html.replace('<script src="'+name+'"></script>', '<script>{const s=document.createElement("script");s.textContent=new TextDecoder().decode(Uint8Array.from(atob("'+raw+'"),c=>c.charCodeAt(0)));document.head.append(s);}</script>')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox']);page=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce');page.route('http**',lambda route:route.abort());page.set_content(html)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    for repo,branch,path,expected in CASES:
        url=f'https://raw.githubusercontent.com/{repo}/{branch}/{path}'
        data=urlopen(url,timeout=20).read();blob=sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()
        if blob!=expected: print('Upstream blob differs from audit:',repo,path,blob)
        s=data.decode('utf-8');page.evaluate('([s,n])=>load(s,n)',[s,path]);r=page.evaluate('''()=>{let a=analysis,n=edits(current,a.suggestions.flatMap(x=>x.changes));return {original:a.total,remaining:bytes(n),reconciled:a.cats.reduce((s,x)=>s+x.weight,0)===a.total,protected:protectedSignature(current)===protectedSignature(n),suggestions:a.suggestions.map(x=>({id:x.id,bytes:x.weight})),plan:reviewPlan(a,current).projected}}''');assert r['reconciled'] and r['protected'] and r['original']==len(data),(path,r)
        for client in ('browser','gmail','outlook'):page.click(f'[data-client={client}]');page.wait_for_timeout(100)
        print(json.dumps({'repo':repo,'path':path,'blob':blob,**r}))
    assert not errors,errors;b.close()
