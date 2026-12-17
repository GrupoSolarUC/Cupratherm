const $=id=>document.getElementById(id), series={}, pending={}, selected=new Set(), filters={};
const names={'°C':'Temperatura','Pa':'Presión diferencial','m/s':'Velocidad','%':'Humedad relativa'};
const unit=$('unit'),slider=$('slider'),chart=$('chart');
let profile=false, timer, revision=0, runs=[], signals=[], chosen=[], maxT;
function check(parent,text,value,change){
 const label=document.createElement('label'),box=document.createElement('input');
 box.type='checkbox';box.checked=value;box.onchange=()=>change(box.checked);
 label.append(box,text);parent.append(label);
}
for(const [field,title] of Object.entries({tipo:'Configuración',temp:'Temperatura',carga:'Carga',aislamiento:'Aislamiento',flujo:'Flujo',categoria:'Categoría'})){
 const label=document.createElement('label'),s=filters[field]=document.createElement('select');
 label.append(title,s);$('filters').append(label);
 s.add(new Option('Todas',''));
 for(const v of [...new Set(catalogo.map(r=>r[field]))].sort())s.add(new Option(v,v));
 s.onchange=()=>filter(true);
}
function filter(auto){
 const visible=catalogo.filter(r=>Object.entries(filters).every(([k,s])=>!s.value||s.value===r[k]));
 for(const r of selected)if(!visible.includes(r))selected.delete(r);
 if(auto&&!selected.size&&visible.length)selected.add(visible[0]);
 $('list').replaceChildren();
 if(!visible.length)$('list').textContent='Sin coincidencias. Cambia los filtros.';
 for(const r of visible)check($('list'),r.label,selected.has(r),on=>{
 if(on)selected.add(r);else selected.delete(r);refresh(visible.length);
 });
 refresh(visible.length);
}
function load(r){
 if(series[r.id])return Promise.resolve();
 return pending[r.id]??=new Promise((ok,fail)=>{
 const script=document.createElement('script');script.src=r.id+'.js';
 script.onload=()=>series[r.id]?ok():fail();script.onerror=fail;document.head.append(script);
 }).catch(e=>{delete pending[r.id];throw e});
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='Reproducir'}
async function refresh(n){
 stop();const rev=++revision,group=[...selected];
 $('count').textContent=n+' de '+catalogo.length+' ensayos · '+group.length+(group.length===1?' seleccionado':' seleccionados');
 runs=[];Plotly.purge(chart);$('signals').replaceChildren();$('play').disabled=true;
 $('notice').textContent=group.length?'Cargando…':'Selecciona un ensayo para comenzar.';
 if(!group.length)return;
 try{await Promise.all(group.map(load))}catch{if(rev===revision)$('notice').textContent='Error de lectura. Vuelve a seleccionar el ensayo.';return}
 if(rev!==revision)return;
 runs=group;
 maxT=Math.max(...runs.map(r=>series[r.id].t.at(-1)));
 slider.max=maxT;slider.step='any';slider.value=0;$('play').disabled=false;
 const prev=unit.value;unit.replaceChildren();
 for(const [u,name] of Object.entries(names))if(runs.some(r=>Object.values(r.units).includes(u)))unit.add(new Option(name+' ('+u+')',u,false,u===prev));
 setSignals();
}
function setSignals(){
 signals=[...new Set(runs.flatMap(r=>Object.keys(r.units).filter(k=>r.units[k]===unit.value)))];
 chosen=chosen.filter(k=>signals.includes(k)); if(!chosen.length)chosen=signals.filter(k=>['T1','T4','T8'].includes(k));
 if(!chosen.length)chosen=signals.slice(0,3);
 $('signals').replaceChildren();
 for(const k of signals)check($('signals'),k,chosen.includes(k),on=>{chosen=chosen.filter(x=>x!==k);if(on)chosen.push(k);draw()});
 draw();
}
function interpolate(d,k,t){
 const i=d.t.findIndex(v=>v>=t),a=d[k];
 if(!a||i<0)return null;
 if(d.t[i]===t)return a[i];
 if(!i||a[i]==null||a[i-1]==null)return null;
 return a[i-1]+(a[i]-a[i-1])*(t-d.t[i-1])/(d.t[i]-d.t[i-1]);
}
function draw(){
 if(!runs.length)return;
 const t=+slider.value, traces=[],u=profile?'°C':unit.value;
 $('time').textContent=(t/3600).toFixed(2)+' h';
 const sensors=Array.from({length:8},(_,i)=>'T'+(i+1));
 runs.forEach((r,i)=>{
 const d=series[r.id],name=r.label.slice(0,10)+' · '+r.tipo+' · '+r.temp+' · '+r.label.split(' · ').at(-1);
 if(profile)traces.push({x:sensors,y:sensors.map(k=>interpolate(d,k,t)),name,mode:'lines+markers',marker:{size:9}});
 else for(const k of chosen)if(d[k])traces.push({x:d.t.map(x=>x/3600),y:d[k],name:runs.length>1?k+' · '+name:k,mode:'lines',line:{width:2,dash:['solid','dash','dot'][i%3]}});
 });
 $('notice').textContent=!traces.length?'Selecciona una señal.':profile&&runs.some(r=>series[r.id].t.at(-1)<t)?'Se omiten los ensayos que ya terminaron.':!profile&&runs.some(r=>chosen.some(k=>!r.units[k]))?'Algunos ensayos no registran todas las señales elegidas.':'';
 Plotly.react(chart,traces,{margin:{l:65,r:22,t:30,b:55},font:{family:'system-ui',color:'#193b62'},colorway:['#2267a2','#cd5620','#008478','#794399','#b58900','#bb3662'],showlegend:true,legend:{orientation:'h',y:-.23,maxheight:.26},hovermode:'x unified',xaxis:{title:{text:profile?'Sensor':'Tiempo transcurrido (h)'},gridcolor:'#edf1f5'},yaxis:{title:{text:names[u]+' ('+u+')'},gridcolor:'#e2e8ef'},uirevision:revision+':'+profile+u},{responsive:true,displaylogo:false,scrollZoom:false});
}
function mode(p){
 stop();profile=p;$('timeline').hidden=!p;$('signals').hidden=unit.hidden=p;
 $('curves').classList.toggle('active',!p);$('profile').classList.toggle('active',p);draw();
}
$('curves').onclick=()=>mode(false);$('profile').onclick=()=>mode(true);
unit.onchange=setSignals;slider.oninput=draw;
$('play').onclick=()=>{
 if(timer)return stop();
 if(+slider.value>=maxT)slider.value=0;
 $('play').textContent='Pausar';
 timer=setInterval(()=>{slider.value=Math.min(maxT,+slider.value+maxT/240);draw();if(+slider.value>=maxT)stop()},125);
};
$('reset').onclick=()=>{for(const s of Object.values(filters))s.value='';selected.clear();chosen=[];unit.value='°C';mode(false);filter(true)};
mode(false);filter(true);

