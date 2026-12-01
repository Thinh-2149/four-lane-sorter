function sorter() {
  const stages=[[[0,1],[2,3]],[[0,2],[1,3]],[[1,2]]];
  const init=(input=[12,3,9,1])=>({input:[...input],rows:[[...input]],stage:0});
  function tick(s) {
    if(s.stage===3) return;
    const row=[...s.rows[s.stage]];
    for(const [a,b] of stages[s.stage]) if(row[a]>row[b]) [row[a],row[b]]=[row[b],row[a]];
    s.rows.push(row); s.stage++;
  }
  return {init,tick,stages};
}
const m=sorter();
const repeat=(n,fn)=>{for(let i=0;i<n;i++) fn(i);};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hex=n=>n.toString(16).toUpperCase().padStart(2,'0');
const bin=(n,w)=>n.toString(2).padStart(w,'0');

function runScenario(which){let s=m.init(),pass=false,actual='';const ticks=n=>repeat(n,()=>m.tick(s));
    if(which===0) {
      const samples=[1,4,9,12];let checked=0;
      for(const a of samples) for(const b of samples) for(const c of samples) for(const d of samples) {
        if(new Set([a,b,c,d]).size!==4) continue;
        s=m.init([a,b,c,d]);ticks(3);if(equal(s.rows[3],samples)) checked++;
      }
      pass=checked===24;actual=checked+'/24 permutations sorted';
    } else {
      s=m.init(which===1?[7,2,7,2]:[15,0,15,0]);ticks(3);
      pass=equal(s.rows[3],which===1?[2,2,7,7]:[0,0,15,15]);actual='Output '+s.rows[3].join(' · ');
    }
return {s,pass,actual};}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,action,kind='',disabled=false)=>'<button data-act="'+esc(action)+'" class="'+kind+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const num=(label,key,value,min,max)=>'<label class="field">'+label+'<input type="number" data-field="'+key+'" min="'+min+'" max="'+max+'" step="1" value="'+value+'"></label>';
const select=(label,key,values,current)=>'<label class="field">'+label+'<select data-field="'+key+'">'+values.map(([v,l])=>'<option value="'+v+'" '+(String(v)===String(current)?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
const group=(...parts)=>'<div class="group">'+parts.join('')+'</div>';
const hint=t=>'<p class="hint">'+esc(t)+'</p>';
const tags=a=>'<div class="tags">'+a.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>';
const svg=(w,h,label,body,cls='svgplot')=>'<svg class="'+cls+'" role="img" aria-label="'+esc(label)+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
const line=(x,y,a,b,col='var(--accent)',sw=2,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+col+'" stroke-width="'+sw+'" '+extra+'/>';
const dot=(x,y,r,col)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
const label=(x,y,t,size=12,col='var(--dark)')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Consolas,monospace" font-size="'+size+'" fill="'+col+'">'+esc(t)+'</text>';
const pathline=(pts,color,width=3)=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" points="'+pts.join(' ')+'"/>';
const kicker=t=>`<span class="eyebrow">${esc(t)}</span>`;
const metric=(k,v)=>`<div class="metric"><small>${esc(k)}</small><output>${esc(v)}</output></div>`;
const btns=(...a)=>`<div class="buttons">${a.join('')}</div>`;
const note=t=>`<p class="note">${esc(t)}</p>`;
const fmt=(n)=>String(n).padStart(2,'0');
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const info=(tag,title,description)=>`<div class="copy">${kicker(tag)}<h1>${title}</h1>${note(description)}</div>`;
const gridLines=(w,h,nx,ny,color)=>seq(nx+1,i=>line(w*i/nx,0,w*i/nx,h,color,1))+seq(ny+1,i=>line(0,h*i/ny,w,h*i/ny,color,1));
function sortPage(s,m){
  const xs=[60,255,448,640],ys=[28,73,118,163],colors=['#9c3d05','#005ec3','#15735d','#66258d'];let art='';
  let ids=[0,1,2,3];for(let k=0;k<4;k++){
    const currentIds=ids.slice();if(k<3){if(k<s.stage)for(const [p,q] of m.stages[k])if(s.rows[k][p]>s.rows[k][q])[ids[p],ids[q]]=[ids[q],ids[p]];
      for(let l=0;l<4;l++){const end=k<s.stage?ids.indexOf(currentIds[l]):l;art+=line(xs[k]+14,ys[l],xs[k+1]-14,ys[end],k<s.stage?colors[currentIds[l]]:'#8baccf',k<s.stage?4:2);}
      if(k>=s.stage) m.stages[k].forEach(([p,q],n)=>{const x=(xs[k]+xs[k+1])/2+n*12;art+=line(x,ys[p],x,ys[q],'#315a83',2)+dot(x,ys[p],4,'#315a83')+dot(x,ys[q],4,'#315a83');});
    }
    for(let l=0;l<4;l++){art+=dot(xs[k],ys[l],16,k<=s.stage?colors[currentIds[l]]:'#fff')+label(xs[k],ys[l]+5,k<=s.stage?s.rows[k][l]:'·',16,k<=s.stage?'white':'#163c62');}
    art+=label(xs[k],201,['INPUT','S1','S2','S3'][k],15,'#173f64');
  }
  const cards=s.input.map((v,i)=>`<label draggable="true" data-lane="${i}"><i style="background:${colors[i]}"></i> Lane ${i+1}<input data-field="lane${i}" type="number" min="0" max="15" value="${v}"></label>`).join('');
  return `<div class="sort-stage"><div class="sort-heading">${info('Parallel logic','Sorting network','Edit the input lanes or drag to reorder. Step through five compare-and-exchange units.')}<div class="stage-count"><strong>${s.stage}</strong> / 3 stages</div></div><div class="sort-desk"><div class="lane-inputs">${cards}</div><div class="blueprint">${svg(700,216,'Four sorting lanes showing stage '+s.stage,art)}</div><div class="transport">${kicker('Values · '+s.rows.at(-1).join(' / '))}${btns(btn('Advance stage →','step','primary',s.stage===3),btn('Reveal all','finish','',s.stage===3))}</div></div></div>`;
}
const $=id=>document.getElementById(id);
const cases=[["All permutations","Sort 24 input orders"],["Duplicate values","Preserve two 2s and two 7s"],["Minimum and maximum","Preserve both 0s and 15s"]];
let u={s:m.init(),chosen:-1,result:'',pulses:0,word:0};


function clearResult(){u.chosen=-1;u.result='';}
function draw(){
  $('lab').innerHTML=sortPage(u.s,m,u);
  $('result').textContent=u.result;
  $('cases').innerHTML=cases.map(([name,goal],i)=>'<button class="case" data-case="'+i+'"><b>'+esc(name)+'</b><span>'+esc(goal)+'</span></button>').join('');
}
$('reset').onclick=()=>{u.s=m.init();u.pulses=0;u.word=0;clearResult();draw();};
$('cases').onclick=e=>{const b=e.target.closest('[data-case]');if(!b)return;
  const id=+b.dataset.case, r=runScenario(id);u.s=r.s;u.pulses=0;u.word=u.s.prev??0;u.chosen=id;
  u.result=(r.pass?'Passed':'Failed')+' · '+r.actual;draw();$('testpop').hidePopover();$('testmenu').focus();};
$('all').onclick=()=>{$('dlgTitle').textContent='All 10 demos';$('dlgBody').innerHTML="<nav class=\"catalog\"><a href=\"https://thinh-2149.github.io/matrix-keypad-scanner/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/matrix-keypad-scanner/preview.jpg\" alt=\"\"><span>Matrix Keypad Scanner</span></a><a href=\"https://thinh-2149.github.io/quadrature-decoder/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/quadrature-decoder/preview.jpg\" alt=\"\"><span>Quadrature Dial Decoder</span></a><a href=\"https://thinh-2149.github.io/four-lane-sorter/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/four-lane-sorter/preview.jpg\" alt=\"\"><span>Four-Lane Sorting Network</span></a><a href=\"https://thinh-2149.github.io/integer-square-root/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/integer-square-root/preview.jpg\" alt=\"\"><span>Integer Square Root</span></a><a href=\"https://thinh-2149.github.io/run-length-encoder/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/run-length-encoder/preview.jpg\" alt=\"\"><span>Run-Length Stream Encoder</span></a><a href=\"https://thinh-2149.github.io/dds-wave-generator/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/dds-wave-generator/preview.jpg\" alt=\"\"><span>Digital Waveform Synthesizer</span></a><a href=\"https://thinh-2149.github.io/sram-self-test/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/sram-self-test/preview.jpg\" alt=\"\"><span>SRAM Self-Test Controller</span></a><a href=\"https://thinh-2149.github.io/interrupt-controller/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/interrupt-controller/preview.jpg\" alt=\"\"><span>Priority Interrupt Controller</span></a><a href=\"https://thinh-2149.github.io/byte-copy-dma/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/byte-copy-dma/preview.jpg\" alt=\"\"><span>Byte-Copy DMA Engine</span></a><a href=\"https://thinh-2149.github.io/triggered-logic-analyzer/\"><img loading=\"lazy\" src=\"https://thinh-2149.github.io/triggered-logic-analyzer/preview.jpg\" alt=\"\"><span>Triggered Logic Analyzer</span></a></nav>";$('dialog').showModal();};
$('close').onclick=()=>$('dialog').close();
$('prev').onclick=()=>location.assign('https://thinh-2149.github.io/quadrature-decoder/');
$('next').onclick=()=>location.assign('https://thinh-2149.github.io/integer-square-root/');
function act(action){const s=u.s,[what,arg]=action.split(':');clearResult();
repeat(what==='finish'?3:1,()=>m.tick(s));
  draw();
}
function change(key,value){const s=u.s;clearResult();
{const input=s.input.slice();input[Number(key.slice(4))]=value;u.s=m.init(input);}
  draw();
}
$('lab').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;act(a);if(e.detail===0)$('lab').querySelector('[data-act="'+CSS.escape(a)+'"]')?.focus({preventScroll:true});};

$('lab').onchange=e=>{
  const t=e.target;if(!t.dataset.field)return;
  const v=t.tagName==='INPUT'?Math.max(+t.min,Math.min(+t.max,Math.trunc(Number(t.value)||0))):Number(t.value);
  change(t.dataset.field,v);
};

let dragged=null;
$('lab').ondragstart=e=>{const card=e.target.closest('[data-lane]');if(card){dragged=+card.dataset.lane;e.dataTransfer.setData('text/plain',String(dragged));}};
$('lab').ondragover=e=>{if(e.target.closest('[data-lane]'))e.preventDefault();};
$('lab').ondrop=e=>{
  const card=e.target.closest('[data-lane]');if(!card||dragged===null)return;e.preventDefault();
  const v=u.s.input.slice(),j=+card.dataset.lane;[v[dragged],v[j]]=[v[j],v[dragged]];
  u.s=m.init(v);clearResult(u);dragged=null;draw();
};
$('lab').ondragend=()=>{dragged=null;};

draw();
const samplePanel=document.querySelector('.record');
let recording;
function showSamples(){
    if(!recording)return;
    const first=document.querySelector('#first-cycle');
    const offset=Math.min(recording.rows.length-1,Math.max(0,Math.floor(Number(first.value)||1)-1));
    first.value=offset+1;
    const rows=recording.rows.slice(offset,offset+16);
    document.querySelector('#recorded').innerHTML='<table><thead><tr>'+recording.signals.map(s=>'<th>'+esc(s)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    document.querySelector('#trace-status').textContent=`Icarus Verilog · cycles ${offset+1}–${offset+rows.length} of ${recording.rows.length}. Port values are hexadecimal.`;
}
samplePanel.addEventListener('toggle',async()=>{
    if(!samplePanel.open || recording)return;
    try{
        const revision=document.querySelector('meta[name="revision"]').content;
        const response=await fetch('samples.json?v='+encodeURIComponent(revision));
        if(!response.ok)throw Error('HTTP '+response.status);
        const data=await response.json();
        if(data.revision!==revision || !data.rows.length)throw Error('Trace revision unavailable');
        recording=data;
        document.querySelector('#first-cycle').max=recording.rows.length;
        showSamples();
    }catch(error){document.querySelector('#trace-status').textContent='Trace unavailable. Close and reopen to retry.';}
});
document.querySelector('#first-cycle').addEventListener('change',showSamples);
