"""Local edge-case regression tests for the recommendation rules, not real-client tests."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, os
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+(root/'style.css').read_text()+'</style>')
for name in ['sample-email.js','tips-kb.js','app.js','enhancements.js']:
    raw=base64.b64encode((root/name).read_bytes()).decode()
    html=html.replace('<script src="'+name+'"></script>', '<script>{const s=document.createElement("script");s.textContent=new TextDecoder().decode(Uint8Array.from(atob("'+raw+'"),c=>c.charCodeAt(0)));document.head.append(s);}</script>')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox']);page=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce');page.set_content(html)
    results=[]
    def check(name, expr, arg=None):
        assert page.evaluate(expr,arg), name
        results.append(name); print('PASS', name)
    check('client-added and general class selectors retained', '''()=>{let a=analyze('<style>.ExternalClass{width:100%}.ReadMsgBody{width:100%}.unknown{color:red}.es-legacy-test{color:blue}</style><p>Hello</p>');return a.suggestions.find(x=>x.id==='css').changes.length===1&&a.cssReview.length===1}''')
    check('encoded class in hidden conditional protects CSS', '''()=>!analyze('<style>.es-legacy-x{color:red}</style><!--[if mso]><p class=&#101;s-legacy-x>Text</p><![endif]-->').suggestions.some(x=>x.id==='css')''')
    check('external CSS import disables class and inline edits', '''()=>!analyze('<style>@import "https://example.com/a.css";.es-legacy-x{color:red}</style><p style="color:red;color:red;">Hi</p>').suggestions.some(x=>['css','duplicate-inline'].includes(x.id))''')
    check('Mailchimp mc:edit protects template', '''()=>analyze('<p mc:edit="intro" style="color:red;color:red;">Hello</p><!-- Documentation note -->').suggestions.length===0''')
    check('duplicate inline exact edit and protected signature', '''()=>{let s='<p style="color:red;color:red;color:blue;">Hello</p>';let a=analyze(s),x=a.suggestions.find(x=>x.id==='duplicate-inline'),n=edits(s,x.changes);return x.weight===10&&n.includes('color:red;color:blue;')&&protectedSignature(s)===protectedSignature(n)}''')
    check('preserve CSS fallbacks, MSO and style selectors', '''()=>['<p style="color:red;color:blue;">Hi</p>','<p style="mso-hide:all;color:red;color:red;">Hi</p>','<style>[style*="red"]{color:blue}</style><p style="color:red;color:red;">Hi</p>'].every(s=>!analyze(s).suggestions.some(x=>x.id==='duplicate-inline'))''')
    check('preserve conditional, SSI, and unknown template comment', '''()=>{let s='<!-- Plain documentation --> <!--#include file="x" --> <!--[if mso]><b>CTA</b><![endif]--> <!-- Template editable slot --><p>Text</p>';let a=analyze(s),x=a.suggestions.find(x=>x.id==='prose-comments');return x.changes.length===1&&edits(s,x.changes).includes('<!--#include')&&edits(s,x.changes).includes('[if mso]')}''')
    check('opaque unsubscribe URL protected by visible label', '''()=>{load('<a href="https://example.com/abc">Unsubscribe</a><a href="https://example.com/abc">Manage account</a>','test');switchTab('links');return $('panel').innerText.includes('protected') }''')
    check('HTML / Outlook fallback treated as intentional', '''()=>{let a=analyze('<a href="https://example.com/x">Buy</a><!--[if mso]><v:roundrect href="https://example.com/x">Buy</v:roundrect><![endif]-->');return linkContext(a,a.links[0]).fallback}''')
    check('cross-block CTA repetition not presented as deletion', '''()=>{load('<section><a href="https://example.com/x">Buy</a></section><section><a href="https://example.com/x">Buy again</a></section>','test');switchTab('links');return $('panel').innerText.includes('different blocks')}''')
    check('link grouping decodes ampersand entities', '''()=>analyze('<a href="https://example.com/?a=1&amp;b=2">A</a><a href="https://example.com/?a=1&#38;b=2">B</a>').links[0].items.length===2''')
    check('shared class overhead produces negative estimate for short repetitions', '''()=>{load('<p style="color:red;">A</p><p style="color:red;">B</p>','test');let x=repeats(analysis)[0];return sharedStyleEstimate(analysis,x).net<0}''')
    check('shared class net positive for long repeated properties', '''()=>{load(Array.from({length:30},()=>'<p style="font-family:Arial,Helvetica,sans-serif;">A</p>').join(''),'test');let x=repeats(analysis)[0];return sharedStyleEstimate(analysis,x).net>0}''')
    check('below target no compression plan', '''()=>reviewPlan(analysis,current).items.length===0''')
    check('sample target plan is exact and does not auto-apply', '''()=>{load(window.EMAIL_UNCLIP_SAMPLE,'sample');let p=reviewPlan(analysis,current);return p.projected<=TARGET&&p.projected===bytes(edits(current,p.items.flatMap(x=>x.changes)))&&selected.size===0&&current===original}''')
    page.click('#selectPlan'); assert page.evaluate('selected.size>0&&current===original'); page.click('#apply');assert page.evaluate('bytes(current)<=TARGET&&protectedSignature(current)===protectedSignature(original)');print('PASS plan click and guarded apply')
    b.close()
