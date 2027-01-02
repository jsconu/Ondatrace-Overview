const $=id=>document.getElementById(id)
const names=['Combined review','PMO','Process Improvement','Customer Experience','Corporate','AI Enablement']
const slugs=['all','pmo','process','cx','corporate','ai']
let active=Math.max(0,slugs.indexOf(new URLSearchParams(location.search).get('area'))),skills=[]
const nav=document.querySelector('nav')
names.forEach((name,i)=>{
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>{
 active=i
 history.replaceState(null,'','?area='+slugs[i])
 $('search').value=''
 render()
 catalog()
 }
 nav.append(b)
})
function render(){
 [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',active===i))
 const [n,r,d]=['n','r','d'].map(k=>+($(k+'Val').value=$(k).value))
 const speed=r+($('extra').checked?4:0),cap=speed*d,gap=Math.max(0,n-cap),days=Math.ceil(n/speed),need=Math.ceil(n/d),add=need-speed
 const forecast=gap?gap+(gap===1?' account at risk':' accounts at risk'):cap===n?'On pace, with no buffer':'On pace, with room for '+(cap-n)+' more reviews'
 const fix=gap?'Secure '+add+' more reviews per day or agree on a phased launch.':'Protect the current review slots and check completions daily.'
 const pilot=$('approved').checked?'Compare assisted and manual summaries on 10 approved redacted cases. Track total review time and missed details. Stop for any critical omission.':'Use fictional cases only. Ask the data owner for permission before testing redacted records.'
 const ask=gap?'Can you confirm capacity for '+need+' reviews a day by noon? If that falls through, I’ll bring a phased plan to the customer.':'Please confirm today that we can hold '+speed+' reviews a day through Friday.'
 const customer=gap?'“We committed to '+n+' activations. We now expect '+cap+' by Friday. Could we prioritize the first '+cap+' together? We’ll update you tomorrow on the remaining '+gap+'.”':'“We expect to complete all '+n+' activations by Friday. We’ll confirm once the final checks pass.”'
 const sections=[
 ['Reconcile the dates','The promise is Friday. At '+speed+' per day, review takes '+days+' working days. '+(gap?'That’s '+(days-d)+' beyond the deadline. No new date has been approved.':'The forecast fits the commitment.')],
 ['Find the bottleneck','Review needs at least '+need+' slots per day. '+fix+(!$('extra').checked&&gap?' An extra reviewer would '+(cap+4*d>=n?'close the gap.':'still leave '+(n-cap-4*d)+' unfinished.'):'')],
 ['Review commitments',customer],
 ['Executive brief','“'+forecast+'. '+ask+'”'],
 ['Choose an AI pilot',pilot+' Count no time savings toward Friday.']
 ]
 const rows=active?[sections[active-1],[
 [],['Escalation trigger','If completed accounts fall below '+need+' on day one, recalculate the remaining pace and bring options to the sponsor.'],
 ['Test the change','Have Operations count completed, error-free reviews after one day. Check whether work simply moved to another queue.'],
 ['Before sending','The account lead should verify the forecast and approve this draft. A partial rollout needs explicit customer agreement.'],
 ['What stays out','Keep the AI idea out of the commitment. Nobody has measured its effect on turnaround.'],
 ['Decision rule','Keep human sign-off. Expand only if review time falls without more errors. Check whether a shorter checklist works as well.']
 ][active]]:[['Decision',gap?'Flag the launch today. '+fix:'Keep Friday as the target.'],sections[0],sections[1],sections[2],sections[4],sections[3],['Next checkpoint','Operations reports completed reviews tomorrow. If fewer than '+need+' clear, the launch lead reopens the plan.']]
 $('report').innerHTML='<small>'+names[active]+' · Sample output</small><h2>'+forecast+'</h2><div>'+speed+' reviews/day × '+d+' days = '+cap+' slots for '+n+' accounts</div><div class="meter"><div style="width:'+Math.min(100,cap/n*100)+'%"></div></div>'+rows.map(([label,value])=>'<div class="item"><b>'+label+'</b><span>'+value+'</span></div>').join('')
 $('status').textContent=''
 $('method').textContent='View '+(active?names[active]:'all')+' skills ↓'
}
document.querySelectorAll('aside input').forEach(el=>el.oninput=render)
$('reset').onclick=()=>{document.querySelectorAll('aside input').forEach(el=>{el.value=el.defaultValue;el.checked=false});render()}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('report').innerText);$('status').textContent='Copied'}catch{window.getSelection().selectAllChildren($('report'));$('status').textContent='Text selected. Copy manually.'}}
function catalog(){
 const q=$('search').value.trim().toLowerCase()
 const hits=skills.filter(([area,title,body])=>q?(area+' '+title+' '+body).toLowerCase().includes(q):!active||area===names[active])
 $('list').replaceChildren(hits.length+' skills'+(!q&&active?' · '+names[active]:''))
 for(const [area,title,body] of hits){
 const el=document.createElement('details'),head=document.createElement('summary'),content=document.createElement('pre')
 head.textContent=area+' · '+title
 content.textContent=body
 el.append(head,content)
 $('list').append(el)
 }
}
$('search').oninput=catalog
render()
fetch('ondatrace-all.md').then(r=>r.text()).then(raw=>{
 const parts=raw.split('\n# Decision log template')[0].split(/^## (PMO|Process Improvement|Customer Experience|Corporate|AI Enablement) \/ ([a-z-]+)$/m)
 for(let i=1;i<parts.length;i+=3)skills.push([parts[i],parts[i+1].replaceAll('-',' ').replace(/^./,c=>c.toUpperCase()).replace(/\bai\b/g,'AI'),parts[i+2].replace(/\n# (PMO|Process Improvement|Customer Experience|Corporate|AI Enablement)\s*$/,'').trim()])
 if(skills.length!==85)throw Error()
 catalog()
}).catch(()=>{$('list').textContent='The catalog could not load. Refresh to retry or use the Markdown download.'})
