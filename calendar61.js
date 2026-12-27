const modes61=['Turnos','Mantenimientos','Temperaturas','Todo']
let focus61='',mode61=0,weekly61=false
function reset61(){
 mode61=0;weekly61=false;focus61=today;month=today.slice(0,7)
}
function select61(d){
 focus61=d;month=d.slice(0,7);render()
}
function step61(n){
 if(weekly61)return select61(shiftDay54(focus61,7*n))
 const a=date(month+'-01')
 a.setMonth(a.getMonth()+n)
 const m=a.getFullYear()+'-'+pad(a.getMonth()+1)
 select61(m===today.slice(0,7)?today:m+'-01')
}
function agenda61(d,lab,micro){
 const list=slots50(d).filter(x=>working53(x.s))
 const item=(name,info,c,action)=>`<button class="event61 color${c}" onclick="${action}"><span>${esc(name)}</span><small>${esc(info)}</small></button>`
 const manage="manage61('"+d+"')",more="detail('"+d+"')"
 let html=''
 if(mode61===0||mode61===3){
 html+=map(list,({p,s,t})=>item(person50(p),s.name+' · '+hours50(s),t%4,manage))||item('Sin turnos','',4,manage)
 }
 if(mode61===1||mode61===3){
 for(const [title,state] of [['Laboratorio',lab(d)],['Microbiología',micro(d)]]){
 html+=item('Mant. · '+title,workLabel32(state)||'Fecha futura',state===3?1:state===5?3:4,more)
 }
 }
 if(mode61===2||mode61===3){
 const r=areaReadings(d)
 html+=map(period,(p,i)=>item('Temperaturas '+p,r[i]?r[i].who+' · '+r[i].time:d>today?'Fecha futura':'Sin registro',r[i]?1:4,more))
 }
 if(mode61===3){
 const ts=turns.filter(t=>t.day===d)
 html+=map(ts,t=>item('Entrega · '+t.shift,t.who+' · '+(t.by?'Recibió '+t.by:'Sin recepción')+(t.note||t.notes.length||t.changes.length||t.checks.includes('No cumple')?' · Novedad':''),2,more))
 html+=map(db.missed.filter(m=>m.day===d),m=>item('Sin recepción',m.who,3,more))
 }
 return `<div id="date${d}" class="group61"><button class="label61" onclick="${mode61===0?manage:more}">${cap(format(d,{weekday:'long',day:'numeric',month:'long'}))}${ic('chevron-right')}</button>${html}</div>`
}
function board61(){
 if(!focus61)reset61()
 if(!focus61.startsWith(month))focus61=month===today.slice(0,7)?today:month+'-01'
 rosterView50=mode61===0
 const start=month+'-01',a=date(start),length=new Date(a.getFullYear(),a.getMonth()+1,0).getDate()
 const base=weekly61?shiftDay54(focus61,-((date(focus61).getDay()+6)%7)):shiftDay54(start,-a.getDay())
 const dates=Array.from({length:weekly61?7:Math.ceil((length+a.getDay())/7)*7},(_,i)=>shiftDay54(base,i))
 const days=weekly61?dates:dates.filter(d=>d.startsWith(month))
 const lab=mode61%2&&monthWork32(false),micro=mode61%2&&monthWork32(true)
 const icon=(key,label,action)=>`<button title="${label}" aria-label="${label}" onclick="${action}">${ic(key)}</button>`
 const rail=map(modes61,(name,i)=>`<button aria-pressed="${mode61===i}" title="${name}" aria-label="${name}" onclick="mode61=${i};render()">${ic(['calendar-days','wrench','thermometer','layers'][i])}</button>`)
 const weekdays=weekly61?['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']:['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
 const matrix=`<div class=dates61>${map(weekdays,w=>'<b>'+w+'</b>')}${map(dates,d=>`<button ${attr63(d)} aria-pressed="${focus61===d}" class="${d===today?'now61':d.startsWith(month)?'':'off61'}" onclick="select61('${d}')">${number63(d)}</button>`)}</div>`
 const compare=weekly61&&mode61===0
 return `<div class="home61 ${weekly61?'week61':''}">
 <div class=top61><h1>${format(start,{month:'long'}).slice(0,3).toUpperCase()} <span>${month.slice(0,4)}</span></h1>
 ${icon('chevron-left','Anterior','step61(-1)')}${icon('chevron-right','Siguiente','step61(1)')}
 <div class=controls61><button onclick="select61(today)">Hoy</button>
 <select title="Cambiar vista" aria-label="Cambiar vista" onchange="weekly61=this.value==='week';render()"><option hidden disabled selected value=choose>${innerWidth>760?'Cambiar vista':weekly61?'Semana':'Mes'}</option><option value=month>Mes</option><option value=week>Semana</option></select>
 ${icon('settings','Importar cuadro de turnos','settings(true)')}${icon('plus','Programar turno',"day50('"+focus61+"')")}</div></div>
 <div class=shell61><div class=rail61>${rail}</div>
 <div class="panel61 ${compare?'compare61':''}">
 ${compare?weeklyBoard61():matrix+`<div class=feed61><div class=heading61>${modes61[mode61]}</div><div class=scroll61>${map(days,d=>agenda61(d,lab,micro))}</div></div>`}
 </div></div><div class=time61>${clockFace()}</div></div>`
}
function weeklyBoard61(){
 const tmp=document.createElement('div')
 tmp.innerHTML=schedule50()
 tmp.querySelector('.monthBar').remove()
 tmp.querySelector('.guide50').remove()
 for(const el of tmp.querySelectorAll('details')){
 const match=el.querySelector('[onclick*="'+focus61+'"]')
 if(match)el.open=true
 }
 return tmp.innerHTML
}
function position61(){
 const scroll=$('.scroll61'),target=$('#date'+focus61)
 if(scroll&&target){
 scroll.lastElementChild.style.minHeight=scroll.clientHeight+'px'
 scroll.scrollTop=target.offsetTop
 }
 if($('.compare61'))label60()
}

function manage61(d){
 focus61=d
 month=d.slice(0,7)
 day50(d)
}

// Ley 51 de 1983 y art. 6 de la Ley 2578 de 2026.
const holidays63=new Map()
function holiday63(d){
 const y=+d.slice(0,4)
 if(!holidays63.has(y)){
 const days=new Map()
 const add=(day,name,monday=false)=>{
 const weekday=new Date(day+'T12:00Z').getUTCDay()
 if(monday)day=shiftDay54(day,(8-weekday)%7)
 else if(!weekday||weekday===6)return
 days.set(day,[days.get(day),name].filter(Boolean).join(' · '))
 }
 for(const [key,name] of Object.entries({'01-01':'Año Nuevo','05-01':'Día del Trabajo','07-20':'Independencia de Colombia','08-07':'Batalla de Boyacá','12-08':'Inmaculada Concepción','12-25':'Navidad'}))add(y+'-'+key,name)
 for(const [key,name] of Object.entries({'01-06':'Reyes Magos','03-19':'San José','06-29':'San Pedro y San Pablo','08-15':'Asunción de la Virgen','10-12':'Día de la Diversidad Étnica y Cultural','11-01':'Todos los Santos','11-11':'Independencia de Cartagena'}))add(y+'-'+key,name,true)
 if(y>=2026)add(y+'-07-09','Nuestra Señora del Rosario de Chiquinquirá',true)
 // Pascua gregoriana (Meeus/Jones/Butcher).
 const f=Math.floor,a=y%19,b=f(y/100),c=y%100
 const h=(19*a+b-f(b/4)-f((b-f((b+8)/25)+1)/3)+15)%30
 const l=(32+2*(b%4)+2*f(c/4)-h-c%4)%7
 const n=h+l-7*f((a+11*h+22*l)/451)+114
 const easter=y+'-'+pad(f(n/31))+'-'+pad(n%31+1)
 for(const [offset,name] of [[-3,'Jueves Santo'],[-2,'Viernes Santo'],[43,'Ascensión del Señor'],[64,'Corpus Christi'],[71,'Sagrado Corazón']])add(shiftDay54(easter,offset),name)
 holidays63.set(y,days)
 }
 return holidays63.get(y).get(d)||''
}
function number63(d){
 const name=holiday63(d)
 return `<span class=num63>${+d.slice(-2)}${name?'<i class=dot63 aria-hidden=true></i>':''}</span>`
}
function attr63(d){
 const name=holiday63(d)
 return 'aria-label="'+format(d,{dateStyle:'full'})+(name?' · Festivo · '+name+'" title="'+name:'')+'"'
}
