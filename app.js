'use strict';
const $=id=>document.getElementById(id), enc=new TextEncoder(), bytes=s=>enc.encode(s).length, fmt=n=>n>=1024?(n/1024).toFixed(2)+' KiB':n+' B', LIMIT=102*1024,TARGET=85*1024;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const voids=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const templateRisk=s=>/\{\{|\{%|<%|<#|\*\||%%|\$\{|\[%|\bmc:(?:edit|repeatable|variant|hideable)\b|\bpardot-region\b|\bth:[\w-]+\s*=/i.test(s);
let original='',current='',filename='',history=[],tab='optimize',selected=new Set(),analysis=null,loaded=false,showOriginal=false,selectedNode=null;
function tokenize(s){const out=[];let i=0;while(i<s.length){let start=i,kind='text',name='',closing=false;if(s.startsWith('<!--',i)){let end=s.indexOf('-->',i+4);i=end<0?s.length:end+3;kind='comment';}else if(s[i]==='<'&&/^<\/?[a-zA-Z]|^<!|^<\?/.test(s.slice(i,i+4))){let q='';i++;while(i<s.length){const c=s[i++];if(q){if(c===q)q='';}else if(c==='"'||c==="'")q=c;else if(c==='>')break;}kind='tag';const m=s.slice(start,i).match(/^<(\/?)([\w:-]+)/);if(m){name=m[2].toLowerCase();closing=!!m[1];}}else{i++;while(i<s.length&&s[i]!=='<')i++;}out.push({start,end:i,kind,name,closing,raw:s.slice(start,i)});if(kind==='tag'&&!closing&&/^(style|script|textarea|title)$/.test(name)){const re=new RegExp('</'+name+'\\s*>','ig');re.lastIndex=i;const m=re.exec(s);let e=m?m.index:s.length;if(e>i)out.push({start:i,end:e,kind:name==='style'?'css':'raw',name,raw:s.slice(i,e)});i=e;}}return out;}
function attrs(t){if(!t.name||t.closing)return [];let prefix=t.raw.match(/^<\s*[\w:-]+/);if(!prefix)return [];let i=prefix[0].length,res=[];while(i<t.raw.length){let st=i;while(/\s/.test(t.raw[i]||'')&&i<t.raw.length)i++;let m=t.raw.slice(i).match(/^([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/);if(!m)break;const v=m[2]??m[3]??m[4]??'';i+=m[0].length;res.push({name:m[1].toLowerCase(),value:v,start:t.start+st,end:t.start+i,raw:t.raw.slice(st,i)});}return res;}
function declarations(s){let out=[],st=0,q='',depth=0;for(let i=0;i<=s.length;i++){const c=s[i];if(q){if(c==='\\')i++;else if(c===q)q='';}else if(c==='"'||c==="'")q=c;else if(c==='(')depth++;else if(c===')')depth=Math.max(0,depth-1);else if((c===';'||i===s.length)&&depth===0){const raw=s.slice(st,i+(c===';'?1:0)),m=raw.match(/^\s*([\w-]+)\s*:/);if(m)out.push({name:m[1].toLowerCase(),raw});st=i+1;}}return out;}
function cssRules(t){const s=t.raw,out=[];let start=0,depth=0,q='',comment=false,open=-1;for(let i=0;i<s.length;i++){const c=s[i],n=s[i+1];if(comment){if(c==='*'&&n==='/'){comment=false;i++;}continue;}if(q){if(c==='\\')i++;else if(c===q)q='';continue;}if(c==='/'&&n==='*'){comment=true;i++;continue;}if(c==='"'||c==="'"){q=c;continue;}if(c==='{'){if(depth++===0)open=i;}else if(c==='}'&&depth>0){if(--depth===0){out.push({selector:s.slice(start,open).trim(),start:t.start+start,end:t.start+i+1,body:s.slice(open+1,i)});start=i+1;}}else if(c===';'&&depth===0)start=i+1;}return out;}
function edits(s,changes){let result=s,last=s.length;for(const x of [...changes].sort((a,b)=>b.start-a.start)){if(x.end>last)throw Error('Overlapping changes');result=result.slice(0,x.start)+(x.replacement||'')+result.slice(x.end);last=x.start;}return result;}
// Conservative exact duplicate inline declarations. Never rewrite a value, shorthand, or fallback.
function duplicateStyleValue(value){
 if(!value||/[&\\{}<>"']|\/\*|\b(?:mso-|var\(|url\()/i.test(value))return value;
 const chunks=value.match(/[^;]*;|[^;]+$/g)||[];let last=null,out='';
 for(const c of chunks){const key=c.trim();const simple=/^(?:color|background-color|font-family|font-size|font-weight|line-height|text-align|text-decoration|border-radius|padding(?:-top|-bottom|-left|-right)?|margin(?:-top|-bottom|-left|-right)?|width|height|max-width|border(?:-top|-bottom|-left|-right)?):\s*[-#\w.,% /]+;$/i.test(key);if(!simple||key!==last)out+=c;last=simple?key:null;}
 return out;
}
function duplicateStyleEdits(tokens){const result=[];for(const t of tokens){const list=attrs(t);if(list.filter(a=>a.name==='style').length!==1)continue;for(const a of list){if(a.name!=='style')continue;const m=a.raw.match(/^(\s*style\s*=\s*)(["'])([\s\S]*)\2$/i);if(!m)continue;const next=duplicateStyleValue(m[3]);if(next!==m[3])result.push({start:a.start,end:a.end,replacement:m[1]+m[2]+next+m[2]});}}return result;}
// Comments can carry ESP/SSI instructions. Only conventional, closed prose comments
// are eligible for explicit final-export review; unknown directives remain untouched.
function commentClass(t){const c=t.raw;if(!c.endsWith('-->')||/\[if|\[endif|<!\[|<!--[^]*<!--|--!>|merge|personaliz|dynamic|\binclude\b|\bslot\b|\beditable\b|\bmc:|\bamp-|\bmailchimp\b|\bstart:|\bend:|^<!--\s*[#@!?$%{<\/]/i.test(c)||templateRisk(c))return '';
 if(/Stripo-export-audit-log|EXPORTED TEMPLATE MODULE|ESP Builder Spacer Block/i.test(c))return 'audit';
 const body=c.slice(4,-3).trim();if(/template/i.test(body))return '';return /^[A-Za-z][\s\S]*$/.test(body)&&!/[<>]/.test(body)?'prose':'';
}
function linkKey(value){return value.replace(/&(?:amp|#(?:38|x26));/gi,'&');}
function linkContext(a,x){
 const ids=x.items.map(i=>i.id);const nearby=id=>{let out=[],n=a.nodes[id];for(let j=0;j<4&&n?.parent!==null&&n?.parent!==undefined;j++){n=a.nodes[n.parent];if(!n)break;if(/^(td|div|table|section|article)$/.test(n.name))out.push(n.id);}return out;};
 const nested=ids.some(id=>{let n=a.nodes[id];while(n?.parent!==null&&n?.parent!==undefined){n=a.nodes[n.parent];if(n?.name==='a')return true;}return false;});
 const same=ids.length>1&&nearby(ids[0]).some(n=>ids.slice(1).every(id=>nearby(id).includes(n)));
 const fallback=a.tokens.some(t=>t.kind==='comment'&&/\[if/i.test(t.raw)&&[...t.raw.matchAll(/\bhref\s*=\s*(["'])(.*?)\1/gi)].some(m=>linkKey(m[2])===x.name));
 return {nested,same,fallback};
}
function analyze(s){const tokens=tokenize(s),cats=new Map(),props=new Map(),links=new Map(),nodes=[],stack=[],suggestions=[],comments=[],proseComments=[],metadata=[],cssUnused=[], cssReview=[];const add=(map,key,n,example)=>{let v=map.get(key)||{name:key,weight:0,count:0,example};v.weight+=n;v.count++;map.set(key,v);};const cat=(key,v)=>add(cats,key,bytes(v));const allClasses=new Set();for(const t of tokens){for(const a of attrs(t))if(a.name==='class')a.value.split(/\s+/).forEach(c=>allClasses.add(c));}
const dynamic=templateRisk(s), uncertainClasses=tokens.some(t=>attrs(t).some(a=>a.name==='class'&&a.value.includes('&')))||/\bclass\s*=\s*(?:"[^"]*&|'[^']*&|[^\s>]*&)/i.test(s), externalCss=/@import\b/i.test(s)||tokens.some(t=>t.name==='link'&&!t.closing&&attrs(t).some(a=>a.name==='rel'&&/stylesheet/i.test(a.value))), scriptPresent=/<script\b/i.test(s), cssText=tokens.filter(t=>t.kind==='css').map(t=>t.raw).join('\n');
for(const t of tokens){if(t.kind==='comment'){let conditional=/^<!--\s*\[|\[endif\]|<!\[endif|\[if\b/i.test(t.raw);cat(conditional?'Conditional compatibility markup':'Comments',t.raw);if(!conditional&&!dynamic){const c=commentClass(t);if(c==='audit')comments.push(t);if(c==='prose')proseComments.push(t);}continue;}
if(t.kind==='css'){cat('Stylesheet CSS',t.raw);if(!dynamic&&!uncertainClasses&&!scriptPresent&&!externalCss&&!/\[if\b/i.test(s.replace(/<!--\[if[^]*?<!\[endif\]-->/gi,''))){for(const rule of cssRules(t)){const sels=rule.selector.split(',').map(x=>x.trim());if(sels.length&&sels.every(x=>/^\.[\w-]+(?:\s+\.[\w-]+)*$/.test(x))&&sels.every(x=>[...x.matchAll(/\.([\w-]+)/g)].some(m=>!allClasses.has(m[1])&&!new RegExp('(?:class\\s*=)[^>]*\\b'+m[1].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(s)))){if(sels.every(x=>[...x.matchAll(/\.([\w-]+)/g)].some(m=>/^(?:es-legacy-|esd-|hs-cos-wrapper-widget-|km-unused-)/i.test(m[1])&&!allClasses.has(m[1]))))cssUnused.push(rule);else if(!sels.some(x=>/externalclass|readmsgbody|yshortcuts|gmail|apple|outlook|mso|moz|yahoo/i.test(x)))cssReview.push(rule);}}}continue;}
if(t.kind!=='tag'){cat(t.kind==='raw'?'Other raw content':/^\s*$/.test(t.raw)?'Formatting whitespace':'Text & mixed whitespace',t.raw);continue;}
if(t.closing){let at=stack.map(x=>x.name).lastIndexOf(t.name);if(at>=0){for(let j=at+1;j<stack.length;j++){stack[j].end=t.start;stack[j].inferred=true;}stack[at].end=t.end;stack.length=at;}cat('Structure & other attributes',t.raw);continue;}
let aList=attrs(t),pos=t.start;for(const a of aList){cat('Structure & other attributes',s.slice(pos,a.start));pos=a.end;let key='Structure & other attributes';if(a.name==='style'){key='Inline styling';for(const p of declarations(a.value))add(props,p.name,bytes(p.raw),p.raw);}else if(a.name==='href')key='Link attributes';else if(a.name==='src'&&/^data:image\//i.test(a.value))key='Embedded image attributes';else if(a.name==='src'&&t.name==='img')key='Hosted image attributes';else if(/^(esd-|data-hs-)|^data-testid$|^data-mce-/.test(a.name)){key='Builder metadata';if(!dynamic&&!cssText.toLowerCase().includes(a.name)&&!cssText.includes('\\')&&!scriptPresent&&!externalCss&& !tokens.some(t=>t.kind==='comment'&&/\[if/i.test(t.raw)&&t.raw.toLowerCase().includes(a.name)))metadata.push(a);}cat(key,a.raw);}
cat('Structure & other attributes',s.slice(pos,t.end));if(!t.name)continue;
const node={id:nodes.length,name:t.name,start:t.start,tagEnd:t.end,end:t.end,attrs:aList,parent:stack.at(-1)?.id??null};nodes.push(node);if(!voids.has(t.name)&&!t.raw.endsWith('/>'))stack.push(node);
const href=aList.find(x=>x.name==='href');if(t.name==='a'&&href&&href.value){let k=linkKey(href.value);let v=links.get(k)||{name:k,weight:0,items:[]};v.weight+=bytes(href.raw);v.items.push({id:node.id,weight:bytes(href.raw)});links.set(k,v);}}
const decodeLabel=s=>String(s||'').replace(/&(?:rarr|larr|amp|nbsp|rsquo|lsquo|ldquo|rdquo|ndash|mdash|quot|#39);/gi,m=>({'&rarr;':'→','&larr;':'←','&amp;':'&','&nbsp;':' ','&rsquo;':"'",'&lsquo;':"'",'&ldquo;':'"','&rdquo;':'"','&ndash;':'-','&mdash;':'-','&quot;':'"','&#39;':"'"}[m.toLowerCase()]||m));
for(const n of stack){n.end=s.length;n.inferred=true;}for(const n of nodes){n.weight=bytes(s.slice(n.start,n.end));const text=decodeLabel(s.slice(n.tagEnd,n.end).replace(/<!--[^]*?-->/g,'').replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();n.label=(n.name==='img'?decodeLabel(n.attrs.find(a=>a.name==='alt')?.value):text.slice(0,54))||n.name;n.kind=n.name==='a'?(n.attrs.find(a=>a.name==='style')?.value.match(/background|padding/i)?'Button / CTA':'Link'):n.name==='img'?'Image':/^(p|h[1-6]|span)$/.test(n.name)?'Text':/^(table|td|div|section)$/.test(n.name)?'Container':n.name;}
const push=(id,title,description,risk,changes)=>{if(changes.length){const weight=changes.reduce((sum,c)=>sum+bytes(s.slice(c.start,c.end))-bytes(c.replacement||''),0);if(weight>0)suggestions.push({id,title,description,risk,changes,weight});}};
push('css','Review unused builder stylesheet rules','Recognizable builder-generated class selectors with at least one class absent from the source. Keep if your ESP injects classes or content at send time. Responsive and complex rules are not removed.','Compatibility review',cssUnused);
push('comments','Remove recognized builder audit comments','Removes recognized export notes only. Keeps conditional Outlook comments and unrecognized comments. Check your ESP does not use these markers.','Low expected visual impact',comments);
push('prose-comments','Review documentation comments in final export','Conventional prose comments only. Review the listed source before removing: ESP or build workflows may still depend on them. Conditional, template-like and unknown directive comments are retained.','Final-export review',proseComments);
push('metadata','Remove candidate builder metadata','Editor attributes with no matching name in stylesheet CSS. Check your ESP and send-time processing before applying.','ESP review',metadata);
if(!dynamic&&!scriptPresent&&!externalCss&&!/\[\s*style\b/i.test(s)&&!cssText.includes('\\'))push('duplicate-inline','Remove identical adjacent inline declarations','Only byte-identical adjacent declarations from a restricted property set. Different values, fallback declarations, MSO, URLs and complex CSS are retained.','Low expected visual impact',duplicateStyleEdits(tokens));
const sorted=m=>[...m.values()].filter(x=>x.weight>0).sort((a,b)=>b.weight-a.weight);return {total:bytes(s),tokens,cats:sorted(cats),props:sorted(props),links:[...links.values()].sort((a,b)=>b.weight-a.weight),nodes,cssReview,suggestions:suggestions.sort((a,b)=>b.weight-a.weight),dynamic,uncertainClasses,externalCss,scriptPresent};}
function protectedSignature(source){const result=[];let text='';const flush=()=>{if(text){result.push(['text',text]);text='';}};for(const t of tokenize(source)){
 if(t.kind==='css')continue;
 if(t.kind==='comment'&&commentClass(t))continue;
 if(t.kind==='text'||t.kind==='raw'){text+=t.raw;continue;}
 flush();if(t.kind==='tag'&&!t.closing&&t.name)result.push([t.name,attrs(t).filter(a=>!(/^(esd-|data-hs-)|^data-testid$|^data-mce-/.test(a.name))).map(a=>[a.name,a.name==='style'?duplicateStyleValue(a.value):a.value])]);else result.push(t.raw);
}flush();return JSON.stringify(result);}
function row(name,weight,total,extra='',action=''){return `<div class="item"><div class="row"><span class="name">${esc(name)}</span><span class="value">${fmt(weight)}</span>${action}</div><div class="bar"><div style="width:${total?Math.min(100,weight/total*100):0}%"></div></div>${extra}</div>`;}
// A review plan aims for the working target, not maximum compression.
// First use low expected visual-impact edits; if more is needed, choose the fewest
// remaining high-impact review groups. Never apply or select automatically.
function reviewPlan(a,source){if(a.total<=TARGET)return {items:[],projected:a.total};let items=[],left=a.total;const take=x=>{items.push(x);left-=x.weight;};const low=a.suggestions.filter(x=>x.risk==='Low expected visual impact');for(const x of low){if(left<=TARGET)break;take(x);}const rest=a.suggestions.filter(x=>!items.includes(x));while(left>TARGET&&rest.length){const enough=rest.filter(x=>x.weight>=left-TARGET).sort((a,b)=>a.weight-b.weight);const x=enough[0]||rest.sort((a,b)=>b.weight-a.weight)[0];take(x);rest.splice(rest.indexOf(x),1);}return {items,projected:bytes(edits(source,items.flatMap(x=>x.changes)))};}
function render(){const a=analysis;if(!a)return;const total=a.total,orig=bytes(original);$('filename').textContent=filename;$('weight').textContent=fmt(total);$('original').textContent=fmt(orig);$('saved').textContent=fmt(orig-total);$('target').textContent=total>TARGET?fmt(total-TARGET)+' to go':'Reached';$('status').textContent=total>LIMIT?fmt(total-LIMIT)+' above clipping reference':fmt(LIMIT-total)+' below clipping reference · verify a real test send';const scale=Math.max(total,LIMIT);$('fill').style.width=total/scale*100+'%';$('fill').style.background=total>LIMIT?'#ad343e':'#7052a3';$('limitMark').style.left=LIMIT/scale*100+'%';$('bear').src='assets/bear-'+(total>LIMIT?'worried':'thumbsup')+'.webp';$('adviceTitle').textContent=a.suggestions.length&&total>TARGET?'Start with '+a.suggestions[0].title.toLowerCase():total<=LIMIT?'Below the clipping reference':'Review content weight';$('advice').textContent=a.suggestions.length&&total>TARGET?'Up to '+fmt(a.suggestions[0].weight)+' in the largest candidate. Review before applying; visible content is not deleted.':total<=TARGET?'You have reached the 85 KiB working target. Further changes are optional; prioritize compatibility and content.':'Review styling and links manually. Do not remove essential content just to hit a size target.';
$('download').disabled=false;$('undo').disabled=!history.length;$('reset').disabled=!history.length;$('apply').disabled=!selected.size;
let html='';if(tab==='optimize'){html='<h2>Recommended changes</h2><p class="muted">Measured source edits ranked by savings. No changes until you select and apply. These are candidates, not guarantees of email-client compatibility.</p>';const plan=reviewPlan(a,current);if(plan.items.length)html+=`<div class="notice"><b>Suggested review plan · ${fmt(plan.projected)}</b><p class="muted">${plan.items.map(x=>esc(x.title)).join(' + ')}. ${plan.projected>TARGET?'These candidates do not reach the 85 KiB working target.':'Stops once the 85 KiB working target is reached.'} Review each group before applying.</p><button id="selectPlan">Select plan for review</button></div>`;if(a.uncertainClasses||a.externalCss||a.scriptPresent)html+='<p class="risk">Encoded classes, external CSS or scripts detected. Unused CSS edits are withheld when analysis is uncertain.</p>';if(a.dynamic)html+='<p class="risk">Template syntax detected. CSS and metadata automation is disabled.</p>';for(const x of a.suggestions){html+=`<div class="item"><div class="row"><label class="name"><input type="checkbox" data-select="${x.id}" ${selected.has(x.id)?'checked':''}> ${esc(x.title)}</label><span class="value green">−${fmt(x.weight)}</span></div><p class="risk">${esc(x.risk)} · ${x.changes.length} candidate ranges</p><p class="muted">${esc(x.description)}</p><details><summary>Inspect candidate source (${x.changes.length})</summary>${x.changes.slice(0,20).map(c=>`<div class="item"><code>${esc(current.slice(c.start,Math.min(c.end,c.start+450)))}</code><p class="muted">${fmt(bytes(current.slice(c.start,c.end))-bytes(c.replacement||''))} reduction</p></div>`).join('')}${x.changes.length>20?'<p class="muted">First 20 candidates shown. Full group applies together.</p>':''}</details></div>`;}if(!a.suggestions.length)html+='<p>No conservative source-edit candidates found.</p>';const chosen=a.suggestions.filter(x=>selected.has(x.id)).flatMap(x=>x.changes);let projected=total;try{projected=bytes(edits(current,chosen));}catch{}html+=`<div class="item"><div class="row"><b>Projected size after selected changes</b><strong>${fmt(projected)}</strong></div><p class="muted">Exact size of the selected source edits combined.</p></div><div class="section-label">Manual review · never auto-deleted</div>`;const repeated=a.links.filter(x=>x.items.length>1);html+=`<div class="item"><b>${repeated.length} repeated destination group${repeated.length===1?'':'s'}</b><p class="muted">Review image, title and CTA links. Preserve tracking and click targets unless intentionally changing behavior.</p><button data-go="links">Inspect links</button></div><div class="item"><b>Images, layout, and design styling</b><p class="muted">Keep your CTA, text, legal footer, unsubscribe, image sources, and Outlook fallbacks. Consider hosting embedded images or simplifying repeated styles manually.</p><button data-go="styles">Inspect styling</button></div>`;
}else if(tab==='weight'){html='<h2>Where every byte goes</h2><p class="muted">Exclusive UTF-8 source categories. Values add up to the exact loaded HTML size.</p>';for(const x of a.cats)html+=row(x.name,x.weight,total,`<p class="muted">${(100*x.weight/total).toFixed(1)}% of current HTML</p>`);html+=`<p class="muted">Accounted for: ${fmt(a.cats.reduce((n,x)=>n+x.weight,0))} / ${fmt(total)}</p>`;
}else if(tab==='styles'){html='<h2>Styling cost</h2><p class="muted">Inline declarations only. Per-property bytes exclude style attribute wrappers. Repetition is not necessarily waste.</p>';for(const x of a.props)html+=row(x.name,x.weight,a.props[0]?.weight,`<p class="muted">${x.count} declarations · ${(x.weight/x.count).toFixed(1)} B average</p><details><summary>Example declaration</summary><code>${esc(x.example)}</code></details>`);html+='<div class="section-label">Reference: individual design choices</div>';for(const s of ['border-radius:8px;','border:1px solid #228b22;','font-family:Arial,Helvetica,sans-serif;','padding:12px 24px;','Shop now','<a href="https://example.com/shop">Shop now</a>','<img src="https://example.com/logo.png" alt="Logo" width="120">','<a href="https://example.com/shop" style="background:#228b22;color:white;padding:12px 24px;border-radius:8px;">Shop now</a>'])html+=row(s,bytes(s),120);html+='<p class="muted">These examples are exact UTF-8 lengths, not universal costs. Compatibility wrappers can cost more.</p>';
}else if(tab==='links'){html='<h2>Link repetition</h2><p class="muted">Grouped by literal destination (ampersand entities normalized). Repeated destinations across sections and client fallbacks may be intentional. Weight includes href attribute markup, not the rest of the clickable element. No links are automatically removed.</p>';for(const x of a.links){const context=linkContext(a,x);const protectedLink=context.fallback||/unsubscribe|opt.?out|preference|manage.subscription/i.test(x.name)||x.items.some(i=>/unsubscribe|opt.?out|preference|manage.subscription/i.test(a.nodes[i.id]?.label||''));html+=`<div class="item"><div class="row"><b>${x.items.length} occurrence${x.items.length===1?'':'s'}${protectedLink?' · protected':''}</b><span class="value">${fmt(x.weight)}</span></div><p class="muted" style="overflow-wrap:anywhere">${esc(x.name)}</p>${x.items.length>1?`<p class="risk">Repeated href markup: ${fmt(x.weight-x.items[0].weight)} beyond one occurrence. ${protectedLink?'Protected destination or compatibility fallback; keep.':context.nested?'Possible nested anchors: inspect the structure, not just the URL.':context.same?'Nearby clickable targets: review whether image, heading and CTA all need links.':'Repeated across different blocks: likely intentional; retain by default.'} Not a guaranteed saving.</p>`:''}${context.fallback?'<p class="muted">Also found in an Outlook conditional branch; fallback bytes are not included in this visible-anchor group.</p>':''}${x.items.map((it,i)=>`<div class="row"><span>${esc(a.nodes[it.id]?.label||'Link '+(i+1))}</span><button data-node="${it.id}">${fmt(it.weight)} · Locate</button></div>`).join('')}</div>`;}if(!a.links.length)html+='<p>No anchor links found.</p>';
}else{html='<h2>Elements by size</h2><p class="muted">Inclusive source sizes; parent and child sizes overlap. Select an element to locate it in the current preview.</p>';let nodes=a.nodes.filter(n=>['Container','Button / CTA','Link','Text','Image'].includes(n.kind)).sort((x,y)=>y.weight-x.weight);if(selectedNode!==null&&a.nodes[selectedNode]){let n=a.nodes[selectedNode];html+=`<div class="item"><b>Selected: ${esc(n.kind)} · ${esc(n.label)}</b><p>${fmt(n.weight)} total source weight</p>${n.attrs.map(x=>`<div class="row"><span>${esc(x.name)}</span><span>${fmt(bytes(x.raw))}</span></div>`).join('')}<details open><summary>Inline properties</summary>${declarations(n.attrs.find(x=>x.name==='style')?.value||'').map(x=>`<div class="row"><code>${esc(x.raw)}</code><span>${fmt(bytes(x.raw))}</span></div>`).join('')}</details></div>`;}if(typeof hierarchyHTML==='function')html+=hierarchyHTML(a);else for(const n of nodes.slice(0,150))html+=row(n.kind+' · '+n.label,n.weight,total,`<p class="muted">${n.name} · ${(n.weight/total*100).toFixed(1)}% of HTML</p>`,`<button data-node="${n.id}">Locate</button>`);if(typeof hierarchyHTML!=='function'&&nodes.length>150)html+='<p class="muted">Showing 150 heaviest elements.</p>';}
if(typeof extraPanelHTML==='function')html=extraPanelHTML(tab,a,html);$('panel').innerHTML=html;}
  function processMsoConditionalsForOutlook(html) {
    let out = html || "";
    // 1. Hide non-MSO blocks without ever crossing </head> or <body (protects against unclosed <head> conditionals)
    out = out.replace(
      /<!--\[if\s+!mso[^\]]*\]>(?:<!--\s*-->|<!-->)?(?:(?!(?:<\/head>|<body\b))[\s\S])*?(?:<!--)?<!\[endif\]-->/gi,
      ""
    );
    // 2. Unwrap positive Outlook MSO conditional blocks (MSO 9+ / Outlook 2007-2021)
    out = out.replace(
      /<!--\[if\s+(?!.*!mso)(?!.*\blte?\s+mso\s+[0-8]\b)[^\]]*\bmso\b[^\]]*\]>([\s\S]*?)<!\[endif\]-->/gi,
      "$1"
    );
    // 3. Strip Office XML settings blocks (<xml><o:OfficeDocumentSettings>...</xml>) so DPI numbers do not render as text
    out = out.replace(/<xml\b[\s\S]*?<\/xml>/gi, "");
    return out;
  }

  function parseHtmlAttrs(attrStr) {
    const attrs = {};
    const re = /([a-zA-Z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
    let m;
    while ((m = re.exec(attrStr || "")) !== null) {
      attrs[m[1].toLowerCase()] = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] || "";
    }
    return attrs;
  }

  function transpileVmlForOutlook(html) {
    return (html || "").replace(
      /<v:(roundrect|rect)\b([^>]*)>([\s\S]*?)<\/v:\1>/gi,
      (_, shape, attrStr, inner) => {
        const attrs = parseHtmlAttrs(attrStr);
        const st = attrs.style || "";
        const wMatch = st.match(/(?:^|;)\s*width\s*:\s*([^;]+)/i);
        const hMatch = st.match(/(?:^|;)\s*height\s*:\s*([^;]+)/i);
        const widthVal = wMatch ? wMatch[1].trim() : "auto";
        const heightVal = hMatch ? hMatch[1].trim() : "42px";
        const heightPx = parseFloat(heightVal) || 42;

        // Check inner <v:fill> / <v:stroke> overrides
        const fillTag = inner.match(/<v:fill\b([^>]*)\/?>/i);
        const fillAttrs = fillTag ? parseHtmlAttrs(fillTag[1]) : {};
        const strokeTag = inner.match(/<v:stroke\b([^>]*)\/?>/i);
        const strokeAttrs = strokeTag ? parseHtmlAttrs(strokeTag[1]) : {};

        const isFilled = (attrs.filled || "").toLowerCase() !== "f" && (attrs.filled || "").toLowerCase() !== "false";
        const isStroked = (attrs.stroked || "").toLowerCase() !== "f" && (attrs.stroked || "").toLowerCase() !== "false";

        const bg = isFilled ? fillAttrs.color || attrs.fillcolor || "#228B22" : "transparent";
        const strokeCol = strokeAttrs.color || attrs.strokecolor || "";
        const borderCss = isStroked && strokeCol ? "1px solid " + strokeCol : "none";

        let radiusPx = 0;
        if (shape.toLowerCase() === "roundrect") {
          const arcRaw = attrs.arcsize || "12%";
          const arcNum = parseFloat(arcRaw);
          if (!isNaN(arcNum)) {
            radiusPx = arcRaw.includes("%") ? Math.round((arcNum / 100) * heightPx) : Math.round(arcNum * heightPx);
          } else {
            radiusPx = 6;
          }
        }

        const cleanedInner = inner
          .replace(/<w:anchorlock\b[^>]*\/?>/gi, "")
          .replace(/<\/w:anchorlock>/gi, "")
          .replace(/<v:fill\b[^>]*\/?>/gi, "")
          .replace(/<v:stroke\b[^>]*\/?>/gi, "")
          .replace(/<\/?v:textbox\b[^>]*>/gi, "")
          .trim();

        const contentHtml = attrs.href
          ? `<a href="${esc(attrs.href)}" data-eu-vml="1" style="display:block;width:100%;text-decoration:none;color:inherit;">${cleanedInner}</a>`
          : cleanedInner;

        return (
          `<table role="presentation" cellpadding="0" cellspacing="0" border="0" data-eu-vml="1" ` +
          `style="display:inline-table;border-collapse:separate;width:${esc(widthVal)};margin:0;">` +
          `<tr><td align="center" valign="middle" data-eu-vml="1" ` +
          `style="height:${esc(heightVal)};width:${esc(widthVal)};background-color:${esc(bg)};border:${esc(borderCss)};border-radius:${radiusPx}px;padding:0 12px;">` +
          `${contentHtml}</td></tr></table>`
        );
      }
    );
  }

  function stripOutlookUnsupportedCssAtRules(cssText) {
    const out = [];
    let i = 0;
    const len = (cssText || "").length;
    while (i < len) {
      if (cssText[i] === "@") {
        const rest = cssText.slice(i);
        const isDroppedAt = /^@(media|supports|font-face|keyframes|-webkit-keyframes|import)\b/i.test(rest);
        if (isDroppedAt) {
          const braceIdx = cssText.indexOf("{", i);
          const semiIdx = cssText.indexOf(";", i);
          if (semiIdx !== -1 && (braceIdx === -1 || semiIdx < braceIdx)) {
            i = semiIdx + 1;
            continue;
          }
          if (braceIdx !== -1) {
            let depth = 1;
            let j = braceIdx + 1;
            while (j < len && depth > 0) {
              if (cssText[j] === "{") depth++;
              else if (cssText[j] === "}") depth--;
              j++;
            }
            i = j;
            continue;
          }
        }
      }
      out.push(cssText[i]);
      i++;
    }
    return out.join("");
  }


let clientMode='browser';
function clientSimulate(html, source, clipped){
 if(clientMode==='browser')return html;
 const blocked=(kind)=>`<span style="display:inline-block;padding:6px;border:1px dashed #ad343e;color:#ad343e;font:12px Arial">[${kind} may not display]</span>`;
 if(clientMode==='gmail'){
   const styleWeight=tokenize(source).filter(t=>t.kind==='css').reduce((n,t)=>n+bytes(t.raw),0);
   if(styleWeight>16*1024)html=html.replace(/<style\b[^>]*>[\s\S]*?(?:<\/style\s*>|$)/gi,'');
 }else{
   html=transpileVmlForOutlook(processMsoConditionalsForOutlook(html));
   html=html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi,(_,a,css)=>`<style${a}>${stripOutlookUnsupportedCssAtRules(css)}</style>`);
   html+='<style>*:not([data-eu-vml="1"]){border-radius:0!important;box-shadow:none!important;text-shadow:none!important;transform:none!important;filter:none!important;}a:not([data-eu-vml="1"]){padding:0!important;}table:not([data-eu-vml="1"]),td:not([data-eu-vml="1"]),div,p{background-image:none!important;}img:not([width]){max-width:none!important;outline:2px dashed #b88727!important;}[style*="display:flex"],[style*="display: flex"],[style*="display:grid"],[style*="display: grid"]{display:block!important;}</style>';
 }
 html=html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg\s*>/gi,()=>blocked('Inline SVG'));
 html=html.replace(/<img\b[^>]*\bsrc\s*=\s*(?:"data:image\/[^\"]*"|'data:image\/[^']*'|data:image\/[^\s>]+)[^>]*>/gi,()=>blocked('Embedded image'));
 if(clipped)html+='</style></script></textarea></title></table></table></table></table><div style="clear:both;padding:16px;margin:16px;background:#f4f4f4;border-top:1px solid #ccc;font:14px Arial;color:#ad343e">[Message clipped] · approximate 102 KB source cutoff</div>';
 return html;
}
function clientSource(source,a){if(clientMode!=='gmail'||bytes(source)<=LIMIT)return {source,a,clipped:false};const prefix=new TextDecoder('utf-8').decode(enc.encode(source).slice(0,LIMIT)).replace(/\uFFFD$/,'');let end=prefix.length;const boundary=a.tokens.find(t=>t.start<end&&t.end>end);if(boundary&&boundary.kind!=='text')end=boundary.start;return {source:source.slice(0,end),a:{...a,tokens:a.tokens.filter(t=>t.end<=end),nodes:a.nodes.filter(n=>n.tagEnd<=end)},clipped:true};}

function preview(){if(!loaded)return;const full=showOriginal?original:current,fullAnalysis=showOriginal?analyze(original):analysis,{source,a,clipped}=clientSource(full,fullAnalysis);let changes=[];for(const t of a.tokens){if(t.kind==='tag'&&!t.closing&&(/^(base|script|iframe|object|embed|form)$/.test(t.name)||t.name==='meta'&&/http-equiv\s*=\s*["']?refresh/i.test(t.raw)))changes.push({start:t.start,end:t.end,replacement:''});}for(const n of a.nodes){if(/^(base|script|iframe|object|embed|form|meta|html|head|body|style|title|link)$/.test(n.name))continue;const end=n.tagEnd-(source[n.tagEnd-2]==='/'?2:1);if(source[n.tagEnd-1]==='>')changes.push({start:end,end,replacement:` data-unclip-node="${n.id}"`});}let clean=clientSimulate(edits(source,changes),full,clipped);clean=edits(clean,tokenize(clean).filter(t=>t.kind==='tag'&&!t.closing&&(/^(base|script|iframe|object|embed|form)$/.test(t.name)||t.name==='meta'&&attrs(t).some(x=>x.name==='http-equiv'))).map(t=>({start:t.start,end:t.end,replacement:''})));const neutralize=[];const stripRemoteCss=v=>v.replace(/@import\s+(?:url\([^)]*\)|"[^"]*"|'[^']*')[^;]*;?/gi,'').replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi,(m,a,b,c)=>/^data:image\//i.test((a??b??c??'').trim())?m:'url("data:,")').replace(/(?:-webkit-)?image-set\([^;{}]*\)/gi,'none');for(const t of tokenize(clean)){if(t.kind==='css'&&!$('remote').checked){let v=stripRemoteCss(t.raw);if(v!==t.raw)neutralize.push({...t,replacement:v});}if(t.kind!=='tag'||t.closing)continue;for(const x of attrs(t)){if(x.name==='style'&&!$('remote').checked){const v=stripRemoteCss(x.value);if(v!==x.value)neutralize.push({...x,replacement:' style="'+esc(v)+'"'});continue;}if((!$('remote').checked&&((['src','background','poster'].includes(x.name)&&!/^data:image\//i.test(x.value))||x.name==='srcset'))||x.name==='ping'||x.name==='download'||x.name==='target'||x.name.startsWith('on')||x.name==='data-unclip-selected'||(x.name==='href'&&/^(?:a|area)$/.test(t.name))||(! $('remote').checked&&x.name==='href'&&!x.value.startsWith('#'))||x.name==='xlink:href'){neutralize.push({...x,replacement:x.name==='href'&&/^(?:a|area)$/.test(t.name)?' href="#"':''});}}if(t.name==='link')neutralize.push({start:t.start,end:t.end,replacement:''});}/* Skip attribute edits contained in removed link tags. */clean=edits(clean,neutralize.filter(x=>!neutralize.some(y=>y!==x&&y.replacement===''&&y.start<=x.start&&y.end>=x.end&&y.end-y.start>x.end-x.start)));const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data: ${$('remote').checked?'https: http:':''}; font-src data:; form-action 'none'; base-uri 'none'; frame-src 'none'; object-src 'none'">`;const doctype=clean.match(/^\s*<!doctype[^>]*>/i),head=tokenize(clean).find(t=>t.name==='head'&&!t.closing);let at=head?head.end:doctype?doctype[0].length:0;$('frame').srcdoc=clean.slice(0,at)+csp+clean.slice(at);$('welcome').hidden=true;const privacy=$('remote').checked?'remote images enabled':'remote images blocked';$('previewNote').textContent=(clientMode==='gmail'?'Gmail simulation · '+(clipped?'clipping near 102 KB · ':'below clipping reference · '):clientMode==='outlook'?'Classic Windows Outlook simulation · approximate Word-engine limitations · ':'Browser preview · ')+privacy+' · links disabled in preview';}
function load(s,name){if(!s.trim()){toast('No HTML to analyze.');return;}if(bytes(s)>5*1024*1024){toast('Review build supports HTML up to 5 MB.');return;}if(typeof resetEnhancements==='function')resetEnhancements();original=current=s;filename=name;history=[];selected.clear();selectedNode=null;loaded=true;showOriginal=false;tab='optimize';update();}
function update(){if(typeof invalidateEnhancements==='function')invalidateEnhancements();analysis=analyze(current);selected.clear();selectedNode=null;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));$('before').classList.toggle('active',showOriginal);$('after').classList.toggle('active',!showOriginal);render();preview();}
function toast(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').style.display='none',3000);}
function locate(id){selectedNode=id;if(showOriginal){showOriginal=false;$('before').classList.remove('active');$('after').classList.add('active');preview();return;}const mark=()=>{const doc=$('frame').contentDocument;doc.querySelectorAll('[data-unclip-selected]').forEach(x=>{x.style.outline=x.dataset.unclipOldOutline||'';x.removeAttribute('data-unclip-selected');});const e=doc.querySelector(`[data-unclip-node="${id}"]`);if(e){e.dataset.unclipOldOutline=e.style.outline;e.style.outline='3px solid #7956b0';e.setAttribute('data-unclip-selected','1');e.scrollIntoView({block:'center'});}};try{mark();}catch{} }
$('frame').addEventListener('load',()=>{let doc=$('frame').contentDocument;if(!doc)return;doc.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(showOriginal)return;const n=e.target.closest('[data-unclip-node]');if(n){tab='elements';document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));locate(Number(n.dataset.unclipNode));render();$('panel').scrollTop=0;}},true);doc.addEventListener('submit',e=>e.preventDefault(),true);if(selectedNode!==null)locate(selectedNode);});
function switchTab(t){tab=t;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));if(loaded)render();$('panel').scrollTop=0;}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));$('panel').addEventListener('change',e=>{if(e.target.dataset.select){if(e.target.checked)selected.add(e.target.dataset.select);else selected.delete(e.target.dataset.select);render();}});$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='selectPlan'){selected=new Set(reviewPlan(analysis,current).items.map(x=>x.id));render();return;}if(b.dataset.go)switchTab(b.dataset.go);if(b.dataset.node!==undefined){locate(Number(b.dataset.node));if(tab==='elements'){render();$('panel').scrollTop=0;}}});
$('apply').onclick=()=>{const changes=analysis.suggestions.filter(x=>selected.has(x.id)).flatMap(x=>x.changes);if(!changes.length)return;try{const next=edits(current,changes);if(next===current)return;if(protectedSignature(current)!==protectedSignature(next))throw Error('Edit blocked: protected text, markup, attributes or conditional content changed.');history.push(current);current=next;showOriginal=false;update();if(typeof celebrate==='function')celebrate();toast('Selected source edits applied. Compare and test before sending.');}catch(e){toast(e.message);}};
$('undo').onclick=()=>{if(history.length){current=history.pop();showOriginal=false;update();}};$('reset').onclick=()=>{current=original;history=[];showOriginal=false;update();};$('sample').onclick=()=>load(window.EMAIL_UNCLIP_SAMPLE,'Sola Ritual · sample HTML');$('paste').onclick=()=>{$('htmlInput').value='';$('dialog').showModal();};$('importPaste').onclick=e=>{e.preventDefault();const s=$('htmlInput').value;if(s.trim()){$('dialog').close();load(s,'Pasted HTML');}};async function readFile(file){if(!file)return;if(file.size>5*1024*1024){toast('File exceeds 5 MB.');return;}const buffer=await file.arrayBuffer();try{const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(buffer);load(text,file.name);}catch{toast('This build requires UTF-8 HTML. Re-export as UTF-8.');}}$('upload').onclick=()=>$('file').click();$('file').onchange=e=>{readFile(e.target.files[0]);e.target.value='';};document.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault();});document.addEventListener('drop',e=>{if(e.dataTransfer?.files.length){e.preventDefault();readFile(e.dataTransfer.files[0]);}});$('download').onclick=()=>{const url=URL.createObjectURL(new Blob([current],{type:'text/html;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='email-optimized.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};$('mobile').onclick=()=>{$('frame').style.width='min(100%,375px)';$('mobile').classList.add('active');$('desktop').classList.remove('active');};$('desktop').onclick=()=>{$('frame').style.width='min(100%,600px)';$('desktop').classList.add('active');$('mobile').classList.remove('active');};$('before').onclick=()=>{if(loaded){showOriginal=true;selectedNode=null;$('before').classList.add('active');$('after').classList.remove('active');preview();}};$('after').onclick=()=>{if(loaded){showOriginal=false;$('after').classList.add('active');$('before').classList.remove('active');preview();}};$('remote').onchange=preview;$('panel').innerHTML='<h2>Start with your own email</h2><p class="muted">Your HTML stays in this browser. Upload a UTF-8 .html file, paste source, or load the example. Remote image requests are disabled until you enable them.</p>';

document.querySelectorAll('[data-client]').forEach(b=>b.onclick=()=>{clientMode=b.dataset.client;document.querySelectorAll('[data-client]').forEach(x=>x.classList.toggle('active',x===b));preview();});
