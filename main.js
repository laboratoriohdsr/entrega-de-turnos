const $=s=>document.querySelector(s),dlg=$('dialog'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),ic=x=>'<i data-lucide="'+x+'"></i>',icons=()=>lucide.createIcons(),map=(a,f)=>a.map(f).join(''),btn=(name,icon,action,cls='')=>`<button type=button class="${cls}" onclick="${action}" aria-label="${name||icon}">${ic(icon)}${name}</button>`
const now=()=>new Date((window.serverMillis?window.serverMillis():Date.now())-18000000).toISOString(),today=now().slice(0,10),date=d=>new Date(d+'T12:00:00'),format=(d,opt)=>date(d).toLocaleDateString('es-CO',opt),cap=s=>s[0].toUpperCase()+s.slice(1),pad=n=>String(n).padStart(2,'0'),stamp=()=>now().slice(0,16).replace('T',' '),round=n=>Number(n.toFixed(5))
let month=today.slice(0,7),page=preferredPage(),remote=!!window.saveRemote,old=remote?window.initial:localStorage.labturno
const db=JSON.parse(old||'null')||{days:{},turns:[],audit:[],eq:['Nevera de reactivos','Nevera de muestras','Nevera de hemocomponentes','Temperatura ambiente','Humedad relativa'].map((name,i)=>({name,min:[2,2,2,15,40][i],max:[8,8,6,25,60][i],factor:i===4?6.4:1.2,unit:i===4?'%':'°C'}))}
const eq=db.eq,days=db.days,turns=db.turns,period=['AM','PM'],criteria=['Equipos y mantenimientos al día','Controles de equipos al día','Stock de unidades de sangre actualizado','Entrega de muestras y papelería pendiente'],groups=['O+','O−','A+','A−','B+','B−','AB+','AB−']
let returnMenu=null
function persist(menu=null){
 returnMenu=menu
 if(remote)return window.saveRemote(db,today)
 if(localStorage.labturno!==old||today!==now().slice(0,10)){alert('Cambió la fecha o hay nuevos datos. Recarga para continuar.');location.reload();return}
 try{localStorage.labturno=JSON.stringify(db);remote=!!window.saveRemote,old=remote?window.initial:localStorage.labturno}catch{alert('No se pudo guardar. Almacenamiento lleno.');location.reload();return}
 window.afterSave()
}
function modal(title,body,large=false){
 if(title==='Configuración')dlg.dataset.config='1'
 else if(title!=='¿Desde cuándo aplicar el factor?'&&!dlg.open)delete dlg.dataset.config
 dlg.className=large?'large':''
 dlg.innerHTML='<div class=sticky57><div class=row><h2>'+title+'</h2>'+btn('','x','dlg.close()','compact')+'</div></div>'+body
 const header=dlg.firstElementChild
 const actions=dlg.querySelector('.actions38')
 if(actions)while(header.nextElementSibling&&actions.parentElement===dlg)header.append(header.nextElementSibling)
 header.querySelector('button').ariaLabel='Cerrar'
 updatePM57()
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0;dlg.scrollLeft=0
 watchMarkers(dlg)
 icons()
}
function scene(i){
 let c=i?['#ffd79e','#ffae61','#ff9560','#ed714b','#fffae1']:['#badfff','#86c1f7','#62a7ed','#478cde','#ffcf60']
 return `<svg class=scene viewBox="0 0 300 102" preserveAspectRatio="none"><defs><linearGradient id="g${i}"><stop stop-color="${c[0]}" stop-opacity="0"/><stop offset="1" stop-color="${c[0]}"/></linearGradient></defs><rect width="300" height="102" fill="url(#g${i})"/><circle cx="236" cy="${i?65:45}" r="32" fill="#fff" opacity=".25"/><circle cx="236" cy="${i?65:45}" r="23" fill="${c[4]}"/><path class="cloud" d="M160 37h42q-2-7-10-6q-10-15-20 0q-10-1-12 6" fill="white" opacity=".8"/><path class="cloud far" d="M258 22h33q-5-7-11-5q-11-10-16 1z" fill="white" opacity=".8"/><path fill="${c[1]}" d="M100 102Q165 40 207 62T300 48V102"/><path fill="${c[2]}" d="M120 102Q160 72 192 79T255 74T300 62V102"/><path fill="${c[3]}" d="M164 102Q195 82 224 90T300 74V102"/></svg>`
}
const dot=s=>'<i class="dot s'+s+'"></i>',status=d=>days[d]||[],legend='<div class=legend>'+map([['Completo',3],['Sin registro',0],['Solo AM',1],['Solo PM',2]],([t,n])=>'<span>'+dot(n)+t+'</span>')+'</div>'
function routines36(){
 const micro=page===4
 if(!dlg.open){rememberTurn();keepDraft()}
 const {total,filled,list,points,answered}=workTotals35(today,db.extra,micro)
 const rows=done=>map(list.filter(x=>!!x.key===done),({i,k,key,left})=>{
 const a=db.modules.assets[i],j=a.jobs[k],r=key&&effective48(db.extra,micro,key.slice(0,10))[key],current=db.extra[today+'_m'+i+'_'+k]
 return `<div class=item36><div><b>${esc(a.name)}</b><small>${esc(j.name)}</small>${left?'<small>'+left+' sin responder</small>':''}${r?'<small>'+esc(key.slice(0,10))+' · '+esc(r.who)+'</small>':''}</div>${r?'<span class=done>'+(r.auto48?'⊘ Fuera de servicio':'✓ Completa')+'</span>':btn(current?'Completar · '+left:'Registrar','check',"logWork("+i+","+k+",'',true)",'primary')}</div>`
 })
 modal('Mantenimientos de hoy',`<div id=list36><p>${micro?'Microbiología':'Laboratorio'} · ${esc(format(today,{day:'numeric',month:'long'}))}</p>
 <h3>${answered} de ${points} puntos respondidos</h3><small>${filled} de ${total} rutinas completas</small>
 ${total>filled?'<h3>Pendientes · '+(total-filled)+'</h3>'+rows(false):'<p class=hint>Sin pendientes para hoy.</p>'}
 ${filled?'<h3>Registradas · '+filled+'</h3>'+rows(true):''}</div>`)
 dlg.classList.add('work34')
 dlg.scrollTop=0
}
function progress35(micro=false){
 if(micro&&absent65(today))return "<p>No asistió nadie a Microbiología.</p>"
 const {points:total,answered:filled,closing}=workTotals35(today,db.extra,micro)
 const percent=total?filled===total?100:Math.min(99,Math.round(100*filled/total)):0
 return `<div class="progress35 ${total&&filled===total?'all35':''}">
 <div><b>Mantenimientos de hoy</b><strong>${total?percent+' %':'—'}</strong></div>
 <progress aria-label="Registros de mantenimiento de hoy" max="${total||1}" value="${filled}"></progress>
 <small>${total?filled+' de '+total+' puntos respondidos':'Sin rutinas previstas'}${closing?'<br>Incluye '+closing+(closing===1?' rutina de cierre':' rutinas de cierre'):''}</small><b class=cta36>Ver rutinas ›</b><button type=button onclick="routines36()" aria-label="Ver mantenimientos de hoy"></button></div>`
}
function calendar(big=false){
 const shiftsOnly=!big&&page===1
 const shiftLegend='<div class=legend><span>'+dot(3)+'Con entrega</span><span>'+dot(0)+'Sin entrega</span></div>'
 const only=maintenanceOnly(),work=only||page===2?monthWork32(page>=4):null,micro=big&&page===2?monthWork32(true):null
 let start=month+'-01',a=date(start),count=new Date(a.getFullYear(),a.getMonth()+1,0).getDate()
 return `<div class="row ${big?'monthBar':''}">${big?labArt():''}<h3>${cap(format(start,{month:'long',year:'numeric'}))}</h3><div class="flex mini">${btn('','chevron-left','move(-1,'+big+')')}${btn('','chevron-right','move(1,'+big+')')}</div></div><div class="week ${big?'big':''}">${map(['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],x=>'<b>'+x+'</b>')}${'<div></div>'.repeat((a.getDay()+6)%7)}${map(Array.from({length:count},(_,i)=>i+1),n=>{
 let d=month+'-'+pad(n),r=areaReadings(d),s=only?work(d):dayState(d,r),ts=only||page>=4?[]:turns.filter(t=>t.day===d),label=s===6?'No asistió nadie':only?workLabel32(s):['Sin registro','Solo AM','Solo PM','Completo',''][s]
 if(shiftsOnly){
 s=d>today?4:ts.length?3:0
 label=s===4?'Fecha futura':s===3?'Con entrega':'Sin entrega'
 }
 return `<button class="day ${d===today?'today':d>today?'muted':''}" title="${d} · ${label}" onclick="${big?"detail('"+d+"')":"expand('"+d+"')"}">${n}${dot(s)}${big?`${only?workBadge32(s,'Mant.'):'<small>'+label+'</small>'}${ts.length?'<small>'+ts.length+' entregado(s) · '+ts.filter(t=>t.by).length+' recibido(s)</small>':''}${page===2?workBadge32(work(d),'Mant. lab')+workBadge32(micro(d),'Mant. micro'):''}${!only&&page<4&&db.missed.some(m=>m.day===d)?'<small class=missed>Sin recepción</small>':''}${ts.some(t=>t.note||t.notes.length||t.changes.length||t.checks.includes('No cumple'))?'<small>● Novedad</small>':''}`:''}</button>`
 })}</div>${shiftsOnly?shiftLegend:only?workLegend32():legend}${page>=4?'<div class=legend><span>'+dot(6)+'No asistió nadie</span></div>':''}${!big&&[0,1,4].includes(page)?progress35(page===4):''}`
}
function move(n,b){let a=date(month+'-01');a.setMonth(a.getMonth()+n);month=a.getFullYear()+'-'+pad(a.getMonth()+1);if(b&&page===2)render();else if(b)expand();else{$('#mini').innerHTML=calendar();icons()}}
// Calendario principal. Se carga junto con la navegación.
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
function tone66(d,state){
 if(d>today)return ''
 if(state===6)return 'absent66'
 if(state===3)return 'complete66'
 if(d<today)return 'miss66'
 return ['','morning66','evening66','','','partial66'][state]||''
}
function shade66(d,lab,micro){
 if(d>today||![1,2].includes(mode61)||!weekly61&&!d.startsWith(month))return ''
 if(mode61===2)return tone66(d,dayState(d,status(d)))
 const left=tone66(d,lab(d)),right=tone66(d,micro(d))
 return left===right?left:'split66 '+left+' right-'+right
}
function summary66(d,lab,micro){
 const shifts=slots50(d).filter(x=>working53(x.s)),ts=turns.filter(t=>t.day===d)
 const missed=db.missed.filter(t=>t.day===d).length
 const received=ts.filter(t=>t.by).length
 const notes=ts.filter(t=>t.note||t.notes.length||t.changes.length||t.checks.includes('No cumple')).length
 const readings=status(d),temp=period.filter((_,i)=>readings[i]).join(' y ')
 const card=(icon,label,value,sub,action="detail('"+d+"')")=>`<button onclick="${action}"><span>${ic(icon)}${label}</span><b>${esc(value)}</b><small>${esc(sub)}</small></button>`
 const work=s=>workLabel32(s)||'Fecha futura'
 return `<div class=overview66><div class=heading61>Resumen del día</div><h2>${cap(format(d,{weekday:'long',day:'numeric',month:'long'}))}</h2>
 <div class=tiles66>
 ${card('calendar-days','Turnos',shifts.length?shifts.length+' programado'+(shifts.length===1?'':'s'):'Sin turnos',[...new Set(shifts.map(x=>person50(x.p)))].join(', ')||'Ver programación',"manage61('"+d+"')")}
 ${card('clipboard-check','Entregas',ts.length?received+' de '+ts.length+' recibidas':'Sin entregas',missed||notes?missed+' sin recepción · '+notes+' con novedades':'Sin novedades')}
 ${card('wrench','Mantenimientos','Lab. · '+work(lab(d)),'Microbiología · '+work(micro(d)))}
 ${card('thermometer','Temperaturas','Lab. · '+(temp||(d>today?'Fecha futura':'Sin registro')),(absent65(d)?'Microbiología sin asistencia':'Microbiología: '+(period.filter((_,i)=>db.extra[d+'_t'+i]).join(' y ')||'Sin registro')))}
 </div>${btn('Ver detalle del día','chevron-right',"detail('"+d+"')",'link')}</div>`
}
function agenda61(d,lab,micro){
 const list=slots50(d).filter(x=>working53(x.s))
 const item=(name,info,c,action)=>`<button class="event61 color${c}" onclick="${action}"><span>${esc(name)}</span><small>${esc(info)}</small></button>`
 const manage="manage61('"+d+"')",more="detail('"+d+"')"
 let html=''
 if(mode61===0){
 html+=map(list,({p,s,t})=>item(person50(p),s.name+' · '+hours50(s),t%4,manage))||item('Sin turnos','',4,manage)
 }
 if(mode61===1){
 for(const [title,state] of [['Laboratorio',lab(d)],['Microbiología',micro(d)]]){
 html+=item('Mantenimiento · '+title,workLabel32(state)||'Fecha futura','4 '+tone66(d,state),more)
 }
 }
 if(mode61===2){
 const r=areaReadings(d)
 html+=map(period,(p,i)=>item('Temperaturas '+p,r[i]?r[i].who+' · '+r[i].time:d>today?'Fecha futura':'Sin registro','4 '+(r[i]?'complete66':tone66(d,0)),more))
 }
 return `<div id="date${d}" class="group61"><button class="label61" onclick="${mode61===0?manage:more}">${cap(format(d,{weekday:'long',day:'numeric',month:'long'}))}${ic('chevron-right')}</button>${html}</div>`
}
function grid69(focus61,weekly61,shade,action){
 const month=focus61.slice(0,7)
 const start=month+'-01',a=date(start),length=new Date(a.getFullYear(),a.getMonth()+1,0).getDate()
 const base=weekly61?shiftDay54(focus61,-((date(focus61).getDay()+6)%7)):shiftDay54(start,-a.getDay())
 const dates=Array.from({length:weekly61?7:Math.ceil((length+a.getDay())/7)*7},(_,i)=>shiftDay54(base,i))
 const days=weekly61?dates:dates.filter(d=>d.startsWith(month))
 const weekdays=weekly61?['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']:['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']
 const matrix=`<div class=dates61>${map(weekdays,w=>'<b>'+w+'</b>')}${map(dates,d=>`<button data-day="${d}" ${attr63(d)} aria-pressed="${focus61===d}" class="${shade(d)} ${d===today?'now61':weekly61||d.startsWith(month)?'':'off61'}" onclick="${action}('${d}')">${number63(d)}</button>`)}</div>`
 return {matrix,days,start}
}
function picker69(weekly61,action){
 return ` <div class=picker66><select aria-label="Vista del calendario" onchange="${action}"><option value=month ${weekly61?'':'selected'}>Mes</option><option value=week ${weekly61?'selected':''}>Semana</option></select>${ic('chevron-down')}</div>`
}
function board61(){
 if(!focus61)reset61()
 if(!focus61.startsWith(month))focus61=month===today.slice(0,7)?today:month+'-01'
 rosterView50=mode61===0
 const lab=mode61%2&&monthWork32(false),micro=mode61%2&&monthWork32(true)
 const {matrix,days,start}=grid69(focus61,weekly61,d=>shade66(d,lab,micro),'select61')
 const icon=(key,label,action)=>`<button title="${label}" aria-label="${label}" onclick="${action}">${ic(key)}</button>`
 const rail=map(modes61,(name,i)=>`<button aria-pressed="${mode61===i}" title="${name}" aria-label="${name}" onclick="mode61=${i};render()">${ic(['calendar-days','wrench','thermometer','layers'][i])}</button>`)
 const compare=weekly61&&mode61===0
 return `<div class="home61 ${weekly61?'week61':''}">
 <div class=top61><h1>${format(start,{month:'long'}).slice(0,3).toUpperCase()} <span>${month.slice(0,4)}</span></h1>
 ${icon('chevron-left','Anterior','step61(-1)')}${icon('chevron-right','Siguiente','step61(1)')}
 <div class=controls61><button onclick="select61(today)">Hoy</button>
 ${picker69(weekly61,"weekly61=this.value==='week';render()")}
 ${icon('settings','Importar cuadro de turnos','settings(true)')}${icon('plus','Programar turno',"day50('"+focus61+"')")}</div></div>
 <div class=shell61><div class=rail61>${rail}</div>
 <div class="panel61 ${compare?'compare61':''}">
 ${compare?weeklyBoard61():'<div>'+matrix+(mode61===1?'<div class=key66>Izquierda · Laboratorio &nbsp; / &nbsp; Derecha · Microbiología</div>':'')+([1,2].includes(mode61)?'<div class=key66><span class=complete66>Completo</span><span class=miss66>Incompleto</span>'+(mode61===1?'<span class=partial66>Parcial hoy</span><span class=absent66>Sin asistencia</span>':'<span class=morning66>Solo AM hoy</span><span class=evening66>Solo PM hoy</span>')+'</div>':'')+'</div>'+(mode61===3?summary66(focus61,lab,micro):`<div class=feed61><div class=heading61>${modes61[mode61]}</div><div class=scroll61>${map(days,d=>agenda61(d,lab,micro))}</div></div>`)}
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
function position61(selected=focus61){
 const scroll=$('.scroll61'),target=$('#date'+selected)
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

function openMainCalendar(){reset61();if(page===2)render();else go(2);window.scrollTo(0,0)}
let cardDay69='',cardWeek69=false,cardMode69=0
function expand(d){
 if(d||!dlg.open||!cardDay69){
 cardDay69=d||(month===today.slice(0,7)?today:month+'-01')
 cardWeek69=false
 cardMode69=page
 }
 drawCard69(cardDay69)
}
function step69(n){
 if(cardWeek69)return drawCard69(shiftDay54(cardDay69,n*7))
 const a=date(cardDay69.slice(0,7)+'-01')
 a.setMonth(a.getMonth()+n)
 const m=a.getFullYear()+'-'+pad(a.getMonth()+1)
 drawCard69(m===today.slice(0,7)?today:m+'-01')
}
function drawCard69(selected){
 cardDay69=selected
 const work=maintenanceOnly(),micro=page>=4,delivery=cardMode69===1
 const workState=work&&monthWork32(micro)
 const state=d=>d>today?4:work?workState(d):delivery?(turns.some(t=>t.day===d)?3:0):dayState(d,areaReadings(d))
 const m=selected.slice(0,7),name=work?'Mantenimientos':delivery?'Entregas de turno':'Temperaturas'
 const {matrix,days}=grid69(selected,cardWeek69,d=>tone66(d,state(d)),'drawCard69')
 const key='<div class=key66><span class=complete66>'+(delivery?'Con entrega':'Completo')+'</span><span class=miss66>'+(delivery?'Sin entrega':'Incompleto')+'</span>'+(work?'<span class=partial66>Parcial hoy</span>':delivery?'':'<span class=morning66>Solo AM hoy</span><span class=evening66>Solo PM hoy</span>')+(micro?'<span class=absent66>Sin asistencia</span>':'')+'</div>'
 const rail=work||micro?'':`<div class=rail61>${map(['Temperaturas','Entregas de turno'].reverse(),(label,i)=>`<button aria-label="${label}" title="${label}" aria-pressed="${cardMode69===1-i}" onclick="cardMode69=${1-i};drawCard69(cardDay69)">${ic(i?'thermometer':'clipboard-check')}</button>`)}</div>`
 function group(d){
 const action="cardDay69='"+d+"';detail(cardDay69)"
 const item=(label,info,tone='')=>`<button class="event61 ${tone}" onclick="${action}"><span>${esc(label)}</span><small>${esc(info)}</small></button>`
 let rows=''
 if(state(d)===6)rows=item('No asistió nadie','Microbiología','absent66')
 else if(work)rows=item('Mantenimiento · '+(micro?'Microbiología':'Laboratorio'),workLabel32(state(d))||'Fecha futura',tone66(d,state(d)))
 else if(delivery){
 rows=map(turns.filter(t=>t.day===d),t=>item(t.shift+' · '+t.who,(t.by?'Recibió '+t.by:'Sin recepción')+(t.note||t.notes.length||t.changes.length||t.checks.includes('No cumple')?' · Novedad':''),'complete66'))
 rows+=map(db.missed.filter(x=>x.day===d),x=>item('Sin recepción',x.who,'miss66'))
 if(!rows)rows=item(d>today?'Fecha futura':'Sin entregas','',tone66(d,0))
 }else{
 const r=areaReadings(d)
 rows=map(period,(p,i)=>item('Temperaturas '+p,r[i]?r[i].who+' · '+r[i].time:micro&&!db.modules.shifts[i]?'Inactiva':d>today?'Fecha futura':'Sin registro',r[i]?'complete66':micro&&!db.modules.shifts[i]?'':tone66(d,0)))
 }
 return `<div id="date${d}" class=group61><button class=label61 onclick="${action}">${cap(format(d,{weekday:'long',day:'numeric',month:'long'}))}${ic('chevron-right')}</button>${rows}</div>`
 }
 modal(micro?'Calendario · Microbiología':'Calendario · Laboratorio',`<div class="home61 float69 ${cardWeek69?'week61':''}">
 <div class=top61><h1>${format(selected,{month:'long'}).slice(0,3).toUpperCase()} <span>${m.slice(0,4)}</span></h1>
 <button title="Anterior" aria-label="Anterior" onclick="step69(-1)">${ic('chevron-left')}</button><button title="Siguiente" aria-label="Siguiente" onclick="step69(1)">${ic('chevron-right')}</button>
 <div class=controls61><button onclick="drawCard69(today)">Hoy</button>
 ${picker69(cardWeek69,"cardWeek69=this.value==='week';drawCard69(cardDay69)")}</div></div>
 <div class=shell61>${rail}<div class=panel61><div>${matrix}${key}</div><div class=feed61><div class=heading61>${name}</div><div class=scroll61>${map(days,group)}</div></div></div></div></div>`,true)
 dlg.classList.add('card69')
 position61(selected)
}
function detail(d){
 if(page>=4&&absent65(d)){
 modal(cap(format(d,{dateStyle:'full'})),btn('Volver al calendario','arrow-left','expand()','link')+'<p class=hint>Microbiología · No asistió nadie. Sin temperaturas ni mantenimientos.</p>')
 return
 }
 if(page===2&&mode61===1){
 modal(cap(format(d,{dateStyle:'full'})),workHistory(d,false)+workHistory(d,true)||'<p>Sin registros de mantenimiento.</p>')
 dlg.classList.add('dayDetail')
 return
 }
 if(maintenanceOnly()){
 modal(cap(format(d,{dateStyle:'full'})),btn('Volver al calendario','arrow-left','expand()','link')+(d<=today?btn('Seleccionar fecha','calendar-days',"dlg.close();pickWork('"+d+"')",'soft'):'')+(workHistory(d)||'<p>Sin registros de mantenimiento.</p>'))
 return
 }
 modal(cap(format(d,{dateStyle:'full'})),btn('Volver al calendario','arrow-left',page===2?'dlg.close()':'expand()','link')+'<h3>Temperaturas</h3><div class=dayTemps>'+map(period,(p,i)=>{
 let r=areaReadings(d)[i];return '<div class=hint>'+p+' · '+(r?esc(r.who)+' · '+esc(r.time)+map(r.items.filter(Boolean),v=>'<p>'+esc(v.name)+' · '+v.raw+' → '+v.value+' '+v.unit+(outside(v)?' ⚠ Fuera de rango':'')+'</p>')+esc(r.obs):'Sin registro')+'</div>'})+'</div>'+(page===2&&mode61===3?workHistory(d,false)+workHistory(d,true):'')+(page>=4||page===2&&mode61===2?'':'<h3>Turnos</h3>'+(map(db.missed.filter(m=>m.day===d),missingNotice)+map(turns.filter(t=>t.day===d),summary)||'<p>Sin entregas.</p>')))
 if(page===2&&mode61===3&&!absent65(d)){
 const microRows=map(period,(p,i)=>{
 const r=db.extra[d+'_t'+i]
 return r?'<div class=hint>'+p+' · '+esc(r.who)+map(r.items.filter(Boolean),v=>'<p>'+esc(v.name)+' · '+esc(v.value)+' '+esc(v.unit)+'</p>')+'</div>':''
 })
 if(microRows)dlg.insertAdjacentHTML('beforeend','<h3>Temperaturas · Microbiología</h3>'+microRows)
 }
 dlg.classList.add('dayDetail')
}
const outside=v=>v.value<v.min||v.value>v.max
function field(body,icon=''){return '<div class=field>'+(icon?ic(icon):'')+body+'</div>'}
function pmOpen57(){
 const t=now()
 return t.slice(0,10)===today&&t.slice(11,16)>='12:00'
}
function allowed57(i,admin=false){
 if(i!==1||admin||pmOpen57())return true
 alert('El registro PM se habilita de 12:00 del mediodía a 11:59 p. m. (hora de Colombia).')
 return false
}
function updatePM57(){
 const locked=!pmOpen57()
 const form=$('#f1')||$('#micro1')
 const head=$('.matrix .head.pm')
 if(head&&!head.classList.contains('sleep')){
 const badge=head.querySelector('.badge')
 if(locked&&!badge.hasAttribute('data-label57')){
 badge.dataset.label57=badge.textContent
 badge.textContent='Desde las 12:00'
 head.classList.add('locked57')
 }else if(!locked&&badge.hasAttribute('data-label57')){
 badge.textContent=badge.dataset.label57
 delete badge.dataset.label57
 head.classList.remove('locked57')
 }
 }
 const controls=[...(form?.elements||[]),...document.querySelectorAll('[data-pm57]')]
 for(const el of controls){
 if(locked&&!el.disabled){el.dataset.lock57='';el.disabled=true}
 else if(!locked&&el.hasAttribute('data-lock57')){delete el.dataset.lock57;el.disabled=false}
 }
}
function temperatures(){
 if(!eq.some(e=>!paused48(e)))return emptyCard("Sin lecturas requeridas","No hay equipos de temperatura activos.")
 let r=status(today)
 return '<section class=matrix><div class=head><h2>Equipo / Área<small>Rango permitido</small></h2></div>'+map(period,(p,i)=>`<div class="head ${i?'pm':'am'}">${scene(i)}<div><h2>${i?'Tarde':'Mañana'} · ${p}</h2><span class=badge>${r[i]?'✓ Guardado':'Pendiente'}</span></div></div>`)+
 '<div class=device><span class=tile>'+ic('user-round')+'</span>Responsable</div>'+map(period,(p,i)=>'<div>'+field(responsible('who',String(i),r[i]?.who))+'</div>')+
 map(eq,(v,j)=>hidden48(v)?"":`<div class=device><span class="tile t${j}">${ic(['snowflake','test-tubes','droplets','thermometer','droplet'][j]||'snowflake')}</span><div>${esc(v.name)}<small>${v.min} – ${v.max} ${v.unit}</small></div></div>`+map(period,(p,i)=>paused48(v)?'<div>⊘ Fuera de servicio</div>':`<div><div class=cell>${field(`<input form=f${i} type=number step=any required aria-label="${esc(v.name)} ${p}" name=v${j} placeholder="– –" oninput="reading(this,${j})" value="${r[i]?.items[j]?.raw??''}" ${r[i]?'readonly':''}><span>${v.unit}</span>`)}<small></small></div></div>`))+
 '<div>'+btn('Observaciones','message-square-plus','observations()','link compact')+'</div>'+map(period,(p,i)=>`<div><form class=wide id=f${i} onsubmit="event.preventDefault();saveTemp(this,${i})"><button class="save ${i?'evening':''}" ${r[i]?'type=button onclick="correct('+i+')"':''}>${ic(r[i]?'pencil':'check')}${r[i]?'Editar':'Guardar'} ${p}</button></form></div>`)+'</section>'
}
function reading(el,j){
 let base=el.readOnly?status(today)[+el.form.id.slice(1)]?.items[j]||eq[j]:eq[j]
 let v={...base,raw:+el.value,value:round(+el.value+base.factor)},s=el.parentNode.nextElementSibling
 s.textContent=el.value?'Corregida · '+v.value+' '+v.unit+(outside(v)?' · Fuera de rango':''):''
 s.className=outside(v)?'warn':''
 return v
}
let obs=['','']
function observations(){modal('Observaciones',map(period,(p,i)=>`<label>${p}<textarea ${i?'data-pm57':''} ${status(today)[i]?'readonly':''} oninput="obs[${i}]=this.value">${esc(status(today)[i]?.obs??obs[i])}</textarea></label>`)+btn('Listo','check','dlg.close()','primary'))}
function saveTemp(f,i){
 if(!allowed57(i))return
 let items=eq.map((v,j)=>paused48(v)?null:reading(f['v'+j],j))
 if(items.filter(Boolean).some(outside)&&!confirm('Hay lecturas corregidas fuera de rango. ¿Guardar de todos modos?'))return
 ;(days[today]??=[])[i]={items,who:f.who.value,obs:obs[i],time:stamp()}
 keepDraft(i);persist()
}
let drafts={}
function keepDraft(skip=-1){period.forEach((p,i)=>{let f=$('#f'+i);if(f)drafts[i]=i===skip?{}:Object.fromEntries(new FormData(f))})}
db.missed??=[]
function missingNotice(m){
 return '<div class=missed><b>No recibí turno · '+esc(m.shift)+'</b><div>'+esc(m.who)+' · '+esc(m.time)+'</div>'+esc(m.reason)+'</div>'
}
function reportMissing(){
 const t=last(),open=t&&!t.by&&!t.closedAt
 modal('No recibí turno',`<form><p>Esta constancia se guardará con la fecha y hora actuales. ${open?'La entrega del '+esc(t.time)+' quedará sin recepción y podrás entregar tu turno.':'Las entregas anteriores no cambiarán.'}</p>
 <label>Quién informa${responsible('who')}</label>
 <label>Jornada que inicias<select name=shift required><option value="">Seleccionar</option>${shiftOptions34()}</select></label>
 <label>Observación (opcional)<textarea name=reason placeholder="Sin datos de pacientes"></textarea></label>
 <button class=missingButton>Registrar que no recibí turno</button></form>`)
 const f=$('dialog form')
 f.onsubmit=e=>{
 e.preventDefault()
 const who=f.who.value,shift=f.shift.value
 if(db.missed.some(m=>m.day===today&&m.who===who&&m.shift===shift))return alert('Ya registraste esta constancia para la misma jornada de hoy.')
 if(!confirm('¿Confirmas que no recibiste turno? La constancia quedará en el historial compartido.'))return
 const time=stamp()
 if(open){t.closedAt=time;turnDraft=[]}else rememberTurn()
 db.missed.push({day:today,time,who,shift,reason:f.reason.value.trim()})
 persist()
 }
}

const initialPeople=()=>['Elizabeth P.','Emanuel B.','Laura A.','Mónica H.','Valeria H.'].map(name=>({name,role:0}))
db.people??=initialPeople()
db.modules=withModels(db.modules??emptyModules())
db.extra??={}
const roles=['Turnos y temperaturas','Solo turnos','Solo temperaturas','Inactivo']
function responsible(key,form='',saved=''){
 // Keep existing handovers available while the initial staff classification is pending.
 const legacy=!form&&!db.people.some(eligible51)&&!db.modules.cargos51
 const list=db.people.filter(p=>form?[0,2].includes(p.role):eligible51(p)||(legacy&&!p.cargo&&!p.removed&&[0,1].includes(p.role))).map(p=>p.name)
 if(saved&&!list.includes(saved))list.push(saved)
 return `<select required name="${key}" ${form?'form=f'+form+' aria-label="Responsable '+period[+form]+'"':''} ${saved?'disabled':''}><option value="">Seleccionar</option>${map(list,n=>'<option value="'+esc(n)+'" '+(n===saved?'selected':'')+'>'+esc(n)+'</option>')}</select>`
}
async function digest(s){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('')
}
function settings(rosterDate){
 rememberTurn();keepDraft()
 modal('Configuración','<form><label>Contraseña<input autofocus type=password required autocomplete=current-password></label><button class=primary>Entrar</button></form>')
 const form=$('dialog form')
 form.onsubmit=async e=>{
 e.preventDefault()
 const ok=await digest(form.elements[0].value)===(db.passHash||await digest('LAB123'))
 if(!dlg.open||!form.isConnected)return
 if(!ok)return alert('Contraseña incorrecta')
 if(rosterDate===true)import51(month)
 else if(typeof rosterDate==='string')rosterSettings50(rosterDate)
 else if(page===2&&rosterView50)rosterSettings50(month===today.slice(0,7)?today:month+'-01')
 else if(page===4)microSettings()
 else if(page>=3)assetSettings(page===5)
 else equipment()
 }
}
function shiftPolicy34(){
 return db.modules.turnPolicy??{enabled:true,rows:['Día','Tarde','Noche'].map(name=>({name,active:true,requires:name!=='Noche'}))}
}
function activeShifts34(previous){
 const names=shiftPolicy34().rows.filter(r=>r.active).map(r=>r.name)
 if(previous&&!names.includes(previous))names.push(previous)
 return names
}
function shiftOptions34(previous,receiving=false){
 return map(activeShifts34(previous),name=>'<option>'+esc(receiving?'Turno de '+name.toLocaleLowerCase('es'):name)+'</option>')
}
function shiftSettings34(){
 const policy=shiftPolicy34()
 panel(7,`<form id=turnPrefs34>
 <h3>Requisitos de entrega por turno</h3>
 <label class=checkStep><input type=checkbox name=enabled ${policy.enabled?'checked':''}>Exigir los registros de mantenimiento antes de entregar</label>
 <p>Se revisan los diarios de hoy y las rutinas que vencen hoy en el laboratorio general. Una novedad registrada cuenta como respuesta.</p>
 <p>Marca las temperaturas del laboratorio general que deben estar guardadas el día de la entrega. Puedes exigir AM, PM, ambas o ninguna, independientemente de los mantenimientos.</p>
 <div class=shifts34><b>Jornada</b><b>Activa</b><b>Temp.<br>AM</b><b>Temp.<br>PM</b><b>Mantenim.</b></div>
 <div id=shiftList34></div>
 ${btn('Agregar jornada','plus','addShift34()','link')}
 <p>Desactiva una jornada para retirarla de las nuevas entregas. Los registros anteriores conservan su nombre.</p>
 <button class=primary>Guardar turnos</button></form>`)
 policy.rows.forEach(row=>addShift34(row))
 const f=$('#turnPrefs34')
 f.onsubmit=e=>{
 e.preventDefault()
 const rows=[...f.querySelectorAll('#shiftList34 .shifts34')].map(line=>{
 const [name,active,am,pm,requires]=line.querySelectorAll('input')
 return {name:name.value.trim().replace(/\s+/g,' '),active:active.checked,am:am.checked,pm:pm.checked,requires:requires.checked}
 }).filter(r=>r.name)
 if(!rows.some(r=>r.active))return alert('Deja al menos una jornada activa.')
 if(new Set(rows.map(r=>r.name.toLocaleLowerCase('es'))).size!==rows.length)return alert('Usa un nombre distinto para cada jornada.')
 db.modules.turnPolicy={enabled:f.enabled.checked,rows}
 persist(shiftSettings34)
 }
}
function addShift34(row={name:'',active:true,requires:false}){
 $('#shiftList34').insertAdjacentHTML('beforeend',`<div class=shifts34>
 <input aria-label="Nombre de jornada" placeholder="Nueva jornada" maxlength=45 value="${esc(row.name)}" ${row.name?'required':''}>
 <input type=checkbox aria-label="Jornada activa" ${row.active?'checked':''}>
 <input type=checkbox aria-label="Requiere temperatura AM" ${row.am?'checked':''}>
 <input type=checkbox aria-label="Requiere temperatura PM" ${row.pm?'checked':''}>
 <input type=checkbox aria-label="Requiere mantenimiento"  ${row.requires?'checked':''}></div>`)
 if(!row.name)$('#shiftList34 .shifts34:last-child input').focus()
}
function panel(tab,body){
 modal('Configuración','<div class=tabs>'+map(['Equipos','Responsables','Contraseña','Registros','Importar','Mantenimiento','Microbiología','Turnos','Cuadro de turnos'],(t,i)=>'<button class="'+(tab===i?'primary':'soft')+'" onclick="'+['equipment()','person()','passwordPanel()','records()','importsMenu()','assetSettings(false)','microSettings()','shiftSettings34()','rosterSettings50()'][i]+'">'+t+'</button>')+'</div>'+body)
}
function passwordPanel(){
 panel(2,'<form><label>Nueva contraseña<input required type=password autocomplete=new-password></label><label>Repetir contraseña<input required type=password autocomplete=new-password></label><button class=primary>Guardar contraseña</button></form>')
 const f=$('dialog form')
 f.onsubmit=async e=>{
 e.preventDefault()
 if(!f[0].value.trim()||f[0].value!==f[1].value)return alert('Escribe dos veces la misma contraseña.')
 const hash=await digest(f[0].value)
 if(f.isConnected&&dlg.open){db.passHash=hash;persist(passwordPanel)}
 }
}
function directory(staff){
 const rows=staff?db.people:eq,edit=staff?'person':'equipment'
 panel(+staff,(staff?btn("Asignar cargos","user-round","staff51()","soft"):"")+map(rows,(x,j)=>x.removed?'':`<div class="directory">
 <button onclick="${edit}(${j})"><span>N.º ${j+1} · ${esc(x.name)}</span><small>${staff?(x.cargo||"Sin clasificar")+" · "+roles[x.role]:x.min+' – '+x.max+' '+x.unit+' · Factor '+x.factor+tag48(x)}</small>${ic('pencil')}</button>
 <button aria-label="Eliminar ${esc(x.name)}" onclick="removeEntry(${staff},${j})">${ic('trash-2')}</button></div>`)+btn(staff?'Agregar responsable':'Agregar nevera','plus',edit+'('+rows.length+')','link'))
}
// Freeze retired names so a later employee with the same alias cannot rename them.
function updateStaff(previous,name){
 function update(row,key){
 if(!row||row[key]!==previous||row[key+'Retired'])return
 if(name)row[key]=name
 else row[key+'Retired']=true
 }
 for(const rs of Object.values(days))for(const r of rs)update(r,'who')
 for(const m of Object.values(db.extra)){update(m,'who');for(const owner of m.owners||[])update(owner,'who')}
 for(const m of db.missed)update(m,'who')
 for(const t of turns){update(t,'who');update(t,'by')}
 for(const draft of Object.values(drafts))if(draft.who===previous)draft.who=name||''
 for(const entry of turnDraft)if(['who','by'].includes(entry[0])&&entry[1]===previous)entry[1]=name||''
}
function removeEntry(staff,j){
 const rows=staff?db.people:eq
 if(!staff&&rows.filter(x=>!x.removed).length===1)return alert('Debe quedar al menos un equipo.')
 if(!confirm('¿Eliminar '+rows[j].name+' de la lista? Se conservarán sus registros anteriores.'))return
 if(staff){
 if(db.modules.roster50)(db.modules.roster50.retired??={})[j]=rows[j].name
 updateStaff(rows[j].name);rows[j]={name:"",removed:true,role:3}}
 else {rows[j].removed=true}
 persist(()=>directory(staff))
}
function person(j){
 if(j===undefined)return directory(true)
 const people=db.people,p=people[j]||{name:'',role:0}
 panel(1,`<form><label>Nombre o alias público<input required maxlength=60 value="${esc(p.name)}"></label><label>Permisos<select>${map(roles,(r,i)=>'<option '+(i===p.role?'selected':'')+'>'+r+'</option>')}</select></label><label>Cargo${cargo51(p,'cargo')}</label><small>Solo los bacteriólogos con permiso de turnos aparecen en el cuadro y la plantilla.</small><button class=primary>${people[j]?'Guardar cambios':'Agregar responsable'}</button></form>`)
 const f=$('dialog form')
 f.onsubmit=e=>{
 e.preventDefault()
 const name=f[0].value.trim()
 if(!name||people.some((x,i)=>i!==j&&!x.removed&&x.name.toLowerCase()===name.toLowerCase()))return alert('Usa un nombre distinto para cada persona.')
 if(people[j]&&p.name!==name)updateStaff(p.name,name)
 people[j]={...p,name,role:f[1].selectedIndex,cargo:f.cargo.value};if(db.people.some(eligible51))db.modules.cargos51=true;persist(person)
 }
}
function equipment(j){
 if(j===undefined)return directory(false)
 const v=eq[j]||{name:'',min:2,max:8,factor:0,unit:'°C'}
 panel(0,`<form onsubmit="event.preventDefault();configure(this,${j})"><label>Nombre<input required name=labelName value="${esc(v.name)}"></label><label>Unidad<select name=unit>${map(['°C','%','°F','K','hPa','mmHg','ppm','mg/L','pH','lux','mL'],u=>'<option '+(u===v.unit?'selected':'')+'>'+u+'</option>')}</select></label><div class=pair>${map(['min','max','factor'],(k,i)=>`<label>${['Mínimo','Máximo','Factor de corrección'][i]}<input required type=number step=any name=${k} value=${v[k]}></label>`)}</div>${picker48(v)}<p>Valor corregido = lectura + factor</p><br><button class=primary>${eq[j]?"Guardar cambios":"Agregar nevera"}</button></form>`)
}
function configure(f,j){
 let v=eq[j],n=change48({...v,unit:f.unit.value,name:f.labelName.value.trim(),min:+f.min.value,max:+f.max.value,factor:+f.factor.value},f)
 if(!n.name||eq.some((e,i)=>i!==j&&!e.removed&&e.name.toLowerCase()===n.name.toLowerCase()))return alert('Usa un nombre distinto para cada equipo.')
 if(n.min>=n.max)return alert('El mínimo debe ser menor que el máximo.')
 if(v&&v.unit!==n.unit&&Object.values(days).some(rs=>rs.some(r=>r?.items[j]))){
 if(!confirm('Se conservarán las lecturas anteriores en su unidad original y se iniciará una serie nueva. Revisa el rango y el factor. ¿Continuar?'))return
 v.removed=true;eq.push(n);keepDraft();persist(equipment);return
 }
 function apply(from){
 db.audit.push({time:stamp(),before:v,after:n,from})
 if(v&&v.name!==n.name){
 for(const rs of Object.values(days))for(const r of rs)if(r?.items[j])r.items[j].name=n.name
 }
 eq[j]=n
 if(v&&n.factor!==v.factor)for(let [d,rs] of Object.entries(days))if(d>=from)for(let r of rs)if(r?.items[j]){let a=r.items[j];a.factor=n.factor;a.value=round(a.raw+n.factor)}
 keepDraft();persist(equipment)
 }
 if(!v||n.factor===v.factor)return apply(today)
 modal('¿Desde cuándo aplicar el factor?',`<p>${esc(v.name)} · ${v.factor} → ${n.factor}</p><p>Se recalcularán las lecturas desde la fecha elegida, incluida esa fecha. Se conservarán los valores originales.</p><form><label>Aplicar a<select onchange="this.form.start.hidden=this.selectedIndex===0"><option>Desde hoy</option><option>También a registros anteriores</option></select><input hidden type=date name=start max="${today}" value="${today}" required></label><button class=primary>Confirmar actualización</button></form>`)
 $('dialog form').onsubmit=e=>{e.preventDefault();let f=e.target;apply(f.start.hidden?today:f.start.value)}
}
const extras=new Set()
const last=()=>turns.at(-1),stockText=t=>groups.map((g,i)=>g+' '+t.stock[i]).join(' · ')
function pendingLines(text){
 return String(text??'').split(/\r?\n/).map(s=>s.replace(/^\s*(?:•\s*)+/,''))
}
function bulletList(text){
 return pendingLines(text).map(s=>s.trim()).filter(Boolean).map(s=>'• '+s).join('\n')
}
function showList(text){
 return '<ul class="taskList">'+map(pendingLines(text),s=>'<li>'+esc(s)+'</li>')+'</ul>'
}
function pendingEditor(text='',hidden=false){
 return `<span class="taskEditor" ${hidden?'hidden':''}><textarea aria-label="Pendientes" name=note ${hidden?'hidden disabled':''} oninput="formatPending(this)" onscroll="scrollMarkers(this)" title="Un pendiente por línea. No incluyas datos de pacientes.">${esc(pendingLines(text).join('\n'))}</textarea><span aria-hidden="true" class="markers"></span></span>`
}
// Mirror the wrapping of the native text area, with markers outside its text.
function scrollMarkers(el){
 const markers=el.nextElementSibling
 markers.style.transform='translateY('+(-el.scrollTop)+'px)'
}
function formatPending(el){
 el.setCustomValidity('')
 const markers=el.nextElementSibling
 markers.style.width=el.clientWidth+'px'
 markers.innerHTML=map(el.value.split('\n'),line=>'<span>'+esc(line)+'</span>')
 scrollMarkers(el)
}
const markerObserver=new ResizeObserver(entries=>entries.forEach(({target})=>{
 if(target.isConnected&&target.clientWidth)formatPending(target)
}))
function watchMarkers(root){
 const el=root.querySelector('.taskEditor textarea')
 if(el)markerObserver.observe(el)
}
function togglePending(select){
 const el=select.form.note
 el.required=select.value==='Sí'
 el.parentElement.hidden=el.disabled=el.hidden=!el.required
 if(el.required)formatPending(el)
}
function pendingText(t,compact=false){
 const original=bulletList(t.note)
 const notes=t.notes.map(n=>String(n).trim()).filter(Boolean)
 if(!notes.length)return original
 if(compact)return [original,...notes.map(n=>bulletList(n))].filter(Boolean).join('\n')
 return original||(notes.length===1?'Revisar la nota adicional':'Revisar las notas adicionales')
}
function summary(t){
 const pending=pendingText(t)
 return `<div class=report>
 <div class="row identity"><div><small>Entregó</small><strong>${esc(t.who)}</strong></div><div>Turno · ${esc(t.shift)}<small>${esc(t.time)}</small></div></div>
 <div class=alerts><div class="${pending?'attention':'ok'}"><b>${ic('clipboard-check')} Pendientes</b><div>${pending.startsWith('• ')?showList(pending):esc(pending||'Sin pendientes')}</div></div>
 <div class=notes><b>${ic('message-square-plus')} Notas adicionales · ${t.notes.length}</b>${map(t.notes,n=>'<div>'+esc(n)+'</div>')||'<div>Sin notas adicionales</div>'}</div></div>
 <h3>Verificación del turno</h3>${map(criteria,(c,i)=>`<div class=review>${c}<b class="${t.checks[i]==='Cumple'?'ok':'attention'}">${t.checks[i]==='Cumple'?'✓':'!'} ${esc(t.checks[i])}</b></div>`)}
 <h3>Unidades de sangre</h3><div class=bags>${map(groups,(g,i)=>i<2||t.stock[i]?`<span>${g} <b>${t.stock[i]}</b></span>`:'')}</div>
 ${map(t.changes,n=>'<p>'+esc(n)+'</p>')}
 ${t.closedAt?'<div class=missed>Sin recepción · '+esc(t.closedAt)+'</div>':''}${t.by?`<div class=identity>Recibió · ${esc(t.by)}<small>${esc(t.received)}</small><div>${esc(t.what)}</div></div>`:''}</div>`
}
function bloodInputs(t){
 return '<div class=bags>'+map(groups,(g,i)=>{
 const visible=i<2||t?.stock[i]>0||extras.has(i)
 return `<label ${visible?'':'hidden'}>${g}<input aria-label="Unidades ${g}" min=0 type=number ${visible?'required':'disabled'} name=b${i} value="${t?.stock[i]??(i<2?'':0)}" oninput="changeStock(this,${i})"></label>`
 })+`<select ${groups.every((_,i)=>i<2||t?.stock[i]>0||extras.has(i))?"hidden":""} aria-label="Agregar grupo sanguíneo" onchange="addGroup(this)"><option value="">＋ Otro grupo</option>${map(groups,(g,i)=>i<2||t?.stock[i]>0||extras.has(i)?'':`<option value="${i}">${g}</option>`)}</select></div>`
}
function addGroup(select){
 if(!select.value)return
 const i=+select.value,el=select.form['b'+i]
 if(!select.form.hasAttribute("data-correct"))extras.add(i);el.parentElement.hidden=false;el.disabled=false;el.required=true
 select.selectedOptions[0].remove();select.value='';select.hidden=select.length===1
 el.focus();el.select()
}
function toggleCheck(input){
 const row=input.closest('.verifyRow')
 input.checked=row.dataset.selected!==input.value
 row.dataset.selected=input.checked?input.value:''
}
function shareCheck49(input){
 if(input.closest('main .handover')&&input.form?.shift){
 window.editField49?.(input.name,input.checked?input.value:'')
 rememberTurn(true)
 }
}
document.addEventListener('change',e=>{
 const el=e.target
 if(el.name==='who'&&el.form?.shift&&el.closest('main .handover'))window.editField49?.('who',el.value)
})
window.drawFields49=values=>{
 const f=$('main .handover form')
 if(!f?.shift)return
 const who=values.who||''
 if(f.who.value!==who)f.who.value=[...f.who.options].some(o=>o.value===who)?who:''
 criteria.forEach((_,i)=>{
 const value=values['c'+i]||''
 for(const el of f['c'+i]){
 el.checked=el.value===value
 el.closest('.verifyRow').dataset.selected=value
 }
 })
}
function verificationGrid(){
 return `<div class="verification">
 <div class="verifyRow verifyHeading"><b>Verificación</b><span>Sí cumple</span><span>No cumple</span></div>
 ${map(criteria,(c,i)=>`<div class="verifyRow" role="radiogroup" aria-label="${c}">
 <span>${c}</span>
 ${map(['Cumple','No cumple'],(value,j)=>`<label class="verifyChoice">
 <input type="radio" onclick="toggleCheck(this);shareCheck49(this)" required name="c${i}" value="${value}" aria-label="${value} · ${c}">
 <span aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${j?'M5 5L15 15M15 5L5 15':'M3.5 10.5L8 15L16.5 5'}"/></svg></span></label>`)}
 </div>`)}
 </div>`
}
function correctDelivery42(){
 const t=last(),prev=turns.at(-2)
 if(!t||t.by||t.received||t.closedAt)return
 rememberTurn()
 modal('Editar entrega',`<div class=handover><small>Entrega original · ${esc(t.time)} · Las notas adicionales se conservan.</small>
 <form data-correct><div class=pair><label>Quién entrega${responsible('who','',t.who)}</label>
 <label>Jornada<select name=shift required>${shiftOptions34(t.shift)}</select></label></div>
 ${verificationGrid()}<h3>Unidades de sangre</h3>${bloodInputs(t)}
 ${map(groups,(_,i)=>'<div id=change'+i+'></div>')}
 <label>¿Quedan pendientes?<select name=pending onchange="togglePending(this)"><option>No</option><option>Sí</option></select></label>
 ${pendingEditor(t.note)}<button class=primary>Guardar corrección</button></form></div>`)
 dlg.classList.add('work34')
 const f=$('dialog form')
 f.who.disabled=false
 f.shift.value=t.shift
 f.pending.value=t.note?'Sí':'No'
 togglePending(f.pending)
 t.checks.forEach((v,i)=>toggleCheck([...f['c'+i]].find(el=>el.value===v)))
 if(prev)groups.forEach((g,i)=>{
 const diff=t.stock[i]-prev.stock[i]
 if(!diff)return
 const prefix=g+' '+(diff>0?'+':'')+diff+' · '
 const reason=t.changes.find(x=>x.startsWith(prefix))?.slice(prefix.length)
 changeStock(f['b'+i],i)
 if(!reason)return
 const q=f['q'+i]
 q.value=reason===(diff>0?'Ingreso':'Transfusión')?'Sí':'No'
 q.onchange()
 if(q.value==='No')f['r'+i].value=reason
 })
 f.onsubmit=e=>{
 e.preventDefault()
 if(last()!==t||t.by||t.received||t.closedAt)return dlg.close()
 if(t.shift!==f.shift.value){
 const required=deliveryRequirements43(t.day,f.shift.value)
 if(required.length)return alert('Para cambiar de jornada, completa estos registros del '+t.day+' · '+required.map(a=>a.name+' ('+a.jobs.join(', ')+')').join(' · '))
 }
 const note=f.note.disabled?'':bulletList(f.note.value)
 if(!f.note.disabled&&!note)return alert('Escribe el pendiente o selecciona No.')
 const stock=groups.map((_,i)=>+f['b'+i].value)
 const changes=groups.flatMap((g,i)=>{
 const n=prev?stock[i]-prev.stock[i]:0
 if(!n)return []
 const reason=f['q'+i].value==='Sí'?(n>0?'Ingreso':'Transfusión'):f['r'+i].value.trim()
 return [g+' '+(n>0?'+':'')+n+' · '+reason]
 })
 Object.assign(t,{who:f.who.value,shift:f.shift.value,stock,changes,note,checks:criteria.map((_,i)=>f['c'+i].value),editedAt:stamp()})
 persist()
 }
}
function handover(){
 const missing='<button type=button class=missingButton onclick="reportMissing()">No recibí turno</button>'
 let t=last()
 if(t&&!t.by&&!t.closedAt)return `<section class="pad handover"><div class=row><h2>Recibir turno</h2>${missing}</div>${summary(t)}<div class=actions42>${btn('Editar entrega','pencil','correctDelivery42()','link')}${btn('Agregar nota a la entrega','plus','addNote()','link')}</div><form onsubmit="event.preventDefault();receive(this)"><div class=pair><label><b>Quién recibe</b>${responsible('by')}</label><label><b>Turno que me toca</b><select name=what required><option value="">Seleccionar</option>${shiftOptions34(t.shift,true)}<option>No recibí nada</option></select></label></div><label>Observaciones (opcional)<input name=comments></label><button class=primary>Recibir turno</button></form></section>`
 return `<section class="pad handover"><form onsubmit="event.preventDefault();deliver(this)"><div class=pair><label><b>Quién entrega</b>${responsible('who')}</label><label>Jornada<select name=shift required>${shiftOptions34()}</select></label></div>${verificationGrid()}<div class="row blood"><h3>Unidades de sangre</h3><small><a href="https://apps.ins.gov.co/sihevi/frm/seguridad/frmLogin" target="_blank" rel="noopener noreferrer"><span>Haz clic aquí para actualizar el stock en SIHEVI</span></a></small></div>${bloodInputs(t)}${map(groups,(g,i)=>'<div id=change'+i+'></div>')}<div class=pending><span class="question45"><span id="pendingQuestion">¿Quedan pendientes?</span><span id="sync45" role="status" hidden><i></i><i></i><i></i><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span><select aria-labelledby="pendingQuestion" name=pending required onchange="togglePending(this)"><option value="">Seleccionar</option><option>No</option><option>Sí</option></select>${pendingEditor("",true)}
 <small id=pendingStatus44 role=status hidden></small>
 <div id=pendingConflict44 hidden><b>Otro equipo también escribió pendientes.</b><p>Tu texto sigue en el cuadro. Revisa la versión compartida antes de elegir.</p><pre></pre>
 ${btn('Usar versión compartida','download','resolvePending44(false)','soft')}
 ${btn('Compartir mi texto','check','resolvePending44(true)','primary')}</div></div><div class=turnActions><button class=primary onclick="return checkDelivery34(this.form)">Entregar turno</button>${missing}</div></form></section>`
}
function changeStock(el,i){
 const base=el.form.hasAttribute('data-correct')?turns.at(-2):last()
 if(!base)return
 let n=+el.value-base.stock[i]
 $('#change'+i).innerHTML=n?`<label>${groups[i]} (${n>0?'+':''}${n}) · ${n>0?'¿Llegó nueva sangre?':'¿Se transfundieron unidades?'}<select name=q${i} required onchange="this.nextElementSibling.hidden=!(this.nextElementSibling.required=this.value==='No')"><option value="">Seleccionar</option><option>Sí</option><option>No</option></select><input name=r${i} hidden placeholder="Motivo del cambio"></label>`:''
}
function missingWork34(day,shift,records=db.extra){
 const missing=[]
 const policy=shiftPolicy34()
 if(!policy.enabled||!policy.rows.some(r=>r.active&&r.requires&&r.name===shift))return missing
 return workTotals35(day,records,false).missing
}
function workTotals35(day,records,micro){
 const missing=[],list=[]
 let total=0,filled=0,closing=0,points=0,answered=0
 records=effective48(records,micro,day)
 const keys=Object.keys(records)
 db.modules.assets.forEach((a,i)=>{
 if(a.micro!==micro||hidden48(a,day))return
 const jobs=[]
 a.jobs.forEach((j,k)=>{
 if(j.removed||j.frequency==='De ser necesario')return
 const range=periods29(day,j).find(r=>r.to===day)
 if(!range)return
 const suffix='_m'+i+'_'+k
 total++
 if(j.days!==1)closing++
 const latest=keys.filter(id=>id.endsWith(suffix)&&id.slice(0,10)>=range.from&&id.slice(0,10)<=day).sort().at(-1)
 const r=records[latest]
 const size=r?.steps?.length||j.steps.length
 const count=r?.who?.trim()?r.steps.filter((_,n)=>['X','NC','FS'].includes(markAt(r,n))).length:0
 const left=size-count
 points+=size
 answered+=count
 list.push({i,k,key:left?null:latest,left})
 if(latest&&!left)filled++
 else jobs.push(j.name+' · '+left+(left===1?' punto pendiente':' puntos pendientes'))
 })
 if(jobs.length)missing.push({name:a.name,jobs})
 })
 return {total,filled,closing,missing,list,points,answered}
}
function draftContext34(){
 return [today,turns.length,last()?.time,last()?.received,last()?.closedAt,last()?.stock].join('|')
}
const draftKey34='labturno.deliveryDraft'
let draftOwner34='',delivering34=false
window.checkPendingDelivery=data=>delivering34&&deliveryRequirements43(today,last().shift,data).length>0
function deliveryRequirements43(day,shift,data=db){
 const row=shiftPolicy34().rows.find(r=>r.active&&r.name===shift)
 const missing=missingWork34(day,shift,data.extra)
 const jobs=period.filter((label,i)=>{
 if(!row?.[i?'pm':'am']||!eq.some(e=>!paused48(e,day)))return false
 const record=data.days[day]?.[i]
 return !record?.who?.trim()||!record.items?.some(Boolean)||eq.some((e,k)=>!paused48(e,day)&&!Number.isFinite(record.items[k]?.raw))
 })
 if(jobs.length)missing.unshift({temperature:true,name:'Temperaturas del laboratorio',jobs})
 return missing
}
function clearDelivery34(){
 turnDraft=[];extras.clear();draftOwner34=''
 try{sessionStorage.removeItem(draftKey34)}catch{}
}
function writeDelivery34(){
 draftOwner34=draftContext34()
 try{sessionStorage.setItem(draftKey34,JSON.stringify({owner:draftOwner34,fields:turnDraft,shared44:true,groups:[...extras]}))}catch{}
}
function loadDelivery34(){
 try{
 const data=JSON.parse(sessionStorage.getItem(draftKey34))
 if(!data)return
 if(data.owner!==draftContext34())return clearDelivery34()
 turnDraft=data.fields;draftOwner34=data.owner
 if(!data.shared44&&turnDraft.some(([k,v])=>k==='pending'&&v==='Sí'))window.restoreLegacy44?.(turnDraft.find(([k])=>k==='note')?.[1])
 data.groups.forEach(i=>extras.add(i))
 }catch{clearDelivery34()}
}
function checkDelivery34(f){
 const missing=deliveryRequirements43(today,f.shift.value)
 if(!missing.length)return true
 const temp=missing.find(r=>r.temperature),work=missing.filter(r=>!r.temperature)
 rememberTurn(true)
 modal('No se puede entregar el turno',`<p>Para entregar el turno de ${esc(f.shift.value)} completa los registros pendientes de hoy, ${esc(format(today,{day:'numeric',month:'long'}))}.</p>
 <div class=gate34>
 ${temp?'<h3>Temperaturas del laboratorio</h3><ul><li>Falta guardar '+temp.jobs.join(' y ')+'.</li></ul>'+btn('Ir a Temperaturas','thermometer','dlg.close();go(0)','primary'):''}
 ${work.length?'<h3>Mantenimientos</h3><ul>'+map(work,a=>'<li><b>'+esc(a.name)+'</b><br>'+esc(a.jobs.join(' · '))+'</li>')+'</ul>'+btn('Ir a Mantenimientos','wrench','openWork34()','primary'):''}
 </div>
 <p class=hint>Tu borrador está guardado en esta pestaña. Vuelve a Turnos cuando termines para continuar la entrega.</p>
 ${btn('Volver al borrador','arrow-left','dlg.close()','soft')}`)
 return false
}
function showReturn34(fields=Object.fromEntries(turnDraft)){
 if(fields.pending!=='Sí'||!bulletList(fields.note)){
 $('#return34')?.remove()
 return
 }
 const head=page===0?$('main .layout'):$('.workHead')
 if(head&&!$('#return34')){
 head.insertAdjacentHTML(page===0?'beforebegin':'afterbegin','<div class="row hint" id=return34><b>Borrador de entrega guardado</b>'+btn('Volver a la entrega','arrow-left','go(1)','soft')+'</div>')
 icons()
 }
}
function openWork34(){
 dlg.close()
 workDates[3]=today
 month=today.slice(0,7)
 delete focus30[3]
 go(3)
}
async function deliver(f){
 if(!checkDelivery34(f))return
 if(!f.note.disabled&&!bulletList(f.note.value)){
 f.note.setCustomValidity('Escribe al menos un pendiente o selecciona No.')
 f.note.reportValidity()
 return
 }
 if(window.readyPending44){
 if(delivering34||f.dataset.sending)return
 f.dataset.sending='1'
 const text=f.note.disabled?'':f.note.value
 const signature=()=>JSON.stringify([f.who.value,...criteria.map((_,i)=>f['c'+i].value)])
 const before=signature()
 const ready=await window.readyPending44(text)
 delete f.dataset.sending
 if(!f.isConnected)return
 if(before!==signature())return alert('Cambió quién entrega o la verificación. Revisa los datos antes de entregar.')
 if(!ready||text!==(f.note.disabled?'':f.note.value))return alert('Espera a que se sincronice el borrador y revisa los datos antes de entregar.')
 if(!f.reportValidity()||!checkDelivery34(f))return
 }
 rememberTurn(true);delivering34=true;
 let stock=groups.map((g,i)=>+f['b'+i].value),changes=[]
 groups.forEach((g,i)=>{if(f['q'+i]){let n=stock[i]-last().stock[i];changes.push(g+' '+(n>0?'+':'')+n+' · '+(f['q'+i].value==='Sí'?(n>0?'Ingreso':'Transfusión'):f['r'+i].value))}})
 turns.push({day:today,time:stamp(),who:f.who.value,shift:f.shift.value,checks:criteria.map((c,i)=>f['c'+i].value),stock,changes,note:f.note.disabled?'':bulletList(f.note.value),notes:[]});persist()
}
function addNote(){modal('Agregar nota','<form onsubmit="event.preventDefault();if(!this.note.value.trim())return;rememberTurn();last().notes.push(stamp()+\' · \'+this.note.value);persist()"><label>Nota de entrega<textarea name=note required></textarea></label><button class=primary>Agregar nota</button></form>')}
function receive(f){if(f.what.value==='No recibí nada'&&!confirm('Se registrará que no recibiste nada y se habilitará la próxima entrega. ¿Continuar?'))return;turnDraft=[];Object.assign(last(),{by:f.by.value,what:[f.what.value,f.comments.value.trim()].filter(Boolean).join(" · "),received:stamp()});persist()}
let turnDraft=[]
loadDelivery34()
window.isDelivery44=()=>delivering34
window.resetPending44=()=>{
 if(delivering34)return
 if(draftOwner34)clearDelivery34()
 $('#return34')?.remove()
 if(page===1&&$('.handover form')?.shift){
 dirty=false;window.dirtyLocal=false
 if(dlg.open&&dlg.querySelector('.gate34'))dlg.close()
 }
}
window.drawPending44=(text,conflict,status,state)=>{
 if((page===3||page===0)&&draftOwner34&&!conflict){
 showReturn34({pending:text?'Sí':'',note:text})
 }
 const f=$('main .handover form')
 if(!f?.shift)return
 const label=$('#pendingStatus44')
 const indicator=$('#sync45')
 indicator.hidden=!state||state==='warning'
 indicator.dataset.state=state
 indicator.title=status
 indicator.setAttribute('aria-label',status)
 label.hidden=state!=='warning'||!!conflict
 label.textContent=label.hidden?'':status
 const panel=$('#pendingConflict44')
 panel.hidden=!conflict
 if(conflict)panel.querySelector('pre').textContent=conflict.text||'(Sin pendientes)'
 if(f.note.value!==text){
 f.note.value=text
 if(!text&&f.pending.value==='Sí')f.pending.value=''
 }
 if(text&&f.pending.value!=='Sí')f.pending.value='Sí'
 togglePending(f.pending)
}
document.addEventListener('input',e=>{
 const f=e.target.form
 if(!f?.shift||!f.closest('main .handover')||!f.note)return
 if(e.target===f.note)window.editPending44?.(f.note.value)
 if(e.target===f.pending&&f.pending.value!=='Sí'&&f.note.value){
 if(f.pending.value==='No'&&confirm('¿Borrar el borrador de pendientes en todos los equipos?')){
 f.note.value=''
 window.editPending44?.('')
 }else f.pending.value='Sí'
 togglePending(f.pending)
 }
})

function rememberTurn(force=false){
 const f=$('main .handover form')
 if(page!==1||!f||(!force&&!dirty&&!turnDraft.length))return
 turnDraft=[...f.elements].filter(x=>x.name&&(x.type!=='radio'||x.checked)).map(x=>[x.name,x.value])
 if(f.shift)writeDelivery34()
}
document.addEventListener('input',e=>{
 if(e.target.closest('main .handover form')&&e.target.form?.shift)rememberTurn(true)
})
document.addEventListener('change',e=>{
 if(e.target.closest('main .handover form')&&e.target.form?.shift)rememberTurn(true)
})
function restoreTurn(){
 if(page!==1)return
 for(let [name,value] of turnDraft){
 let el=[...document.querySelectorAll('main form input,main form select,main form textarea')].find(x=>x.name===name&&(x.type!=='radio'||x.value===value))
 if(el?.type==='radio'){toggleCheck(el);continue}
 if(el&&!el.disabled){el.value=value;el.oninput?.();el.onchange?.()}
 }
}
function go(i){if(i===page)return;rememberTurn();keepDraft();page=i;try{localStorage.setItem('labturno.page',String(i))}catch{}render();window.retryRemote47?.()}
function render(){
 if(draftOwner34&&draftOwner34!==draftContext34())clearDelivery34()
 $('nav').innerHTML=map([2,1,0,3,4],i=>btn(['Temperaturas','Entrega de turno','Calendario','Mantenimientos','Microbiología'][i],['thermometer','clipboard-check','calendar-days','wrench','microscope'][i],i===2?'openMainCalendar()':'go('+i+')',i===page||i===4&&page===5?'active':''))+btn('','settings','settings()')
 $('nav button:last-child').ariaLabel='Configuración'
 if(page===2){
 $('main').innerHTML=board61()
 position61()
 tickClock();icons();return
 }
 if(page>=3){
 renderArea()
 return
 }
 $('main').innerHTML=`<div class=title><div><h1>${page?'Entrega de turno':'Registro de temperaturas'}</h1>${clockFace()}</div>${btn('Exportar','download','exportsMenu()','primary')}</div>${date(today).getDate()===new Date(date(today).getFullYear(),date(today).getMonth()+1,0).getDate()?'<div class=hint>Fin de mes · Recuerda exportar las temperaturas y los turnos.</div>':''}<div id=host53>${alerts53(false,true)}</div><div class=layout>${page?'<div class=turnColumn>'+recent()+map(db.missed.filter(m=>m.day===today).slice(-1),missingNotice)+handover()+'</div>':temperatures()}<aside><article id=mini>${calendar()}</article>${page?'<article><h3>Última entrega</h3><p>'+esc(last()?.time??'Sin entregas registradas')+'</p>'+btn('Ver historial','history','expand()','link')+'</article>':''}</aside></div>${page?'':'<div id=trend>'+trend()+'</div>'}<footer>Laboratorio clínico${remote?'':' · Guardado local · Sin sincronización entre equipos'}</footer>`
 if(page===1&&!db.people.some(eligible51))$('.turnColumn').insertAdjacentHTML('afterbegin','<p class=hint>Configura los bacteriólogos con permiso de turnos en Configuración → Responsables → Asignar cargos.</p>')
 if(!page&&draftOwner34)showReturn34()
 if(!page)period.forEach((p,i)=>{let f=$('#f'+i);if(!status(today)[i])for(let [k,v] of Object.entries(drafts[i]||{}))if(f[k])f[k].value=v;eq.forEach((e,j)=>!paused48(e)&&reading(f['v'+j],j))})
 tickClock();restoreTurn();window.refreshPending44?.();watchMarkers($('main'));icons()
}
let chartMonth=month
render()

let dirty=false
document.addEventListener('input',event=>{
 if(event.target.closest('.home61'))return
 dirty=true;window.dirtyLocal=true
})
window.afterSave=()=>{
 if(delivering34){delivering34=false;clearDelivery34()}
 dirty=false;window.dirtyLocal=false
 const menu=returnMenu
 returnMenu=null
 render()
 if(!menu||!dlg.open){dlg.close();return}
 menu()
 dlg.scrollTop=0
 const notice=document.createElement('div')
 notice.setAttribute('role','status')
 notice.style.cssText='color:#126449;background:#e2f7ec;padding:9px 12px;border-radius:10px'
 notice.textContent='✓ Cambios guardados'
 if($('#list36'))$('#list36').prepend(notice);else $('dialog .tabs').after(notice)
}
dlg.addEventListener('cancel',e=>{if(dlg.dataset.config)e.preventDefault()})
window.initialConfig=JSON.parse(JSON.stringify({eq,audit:db.audit,people:db.people,passHash:db.passHash,modules:db.modules}))
window.applyRemote=(data,committed=false)=>{
 if(!data.eq)return false
 // A confirmed handover replaces the previous form even if it was touched.
 const awaiting=t=>!!t&&!t.by&&!t.closedAt
 const next=data.turns.at(-1)
 const transition=awaiting(next)!==awaiting(last())||data.turns.length!==turns.length||next?.time!==last()?.time||next?.day!==last()?.day
 if(!committed&&page===1&&transition&&!dlg.open){
 clearDelivery34()
 dirty=false;window.dirtyLocal=false
 }
 const editing=dlg.open||dirty&&![2,3,5].includes(page)
 if(editing&&!committed){
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const incomingModules=withModels(data.modules??emptyModules())
 const compareModules=m=>page<2&&!dlg.open?{...m,roster50:null}:m
 if(!same(compareModules(incomingModules),compareModules(db.modules))||(!same(data.extra||{},db.extra)&&!((page===0||page===1)&&(!dlg.open||dlg.querySelector('.gate34'))))||!same(data.eq,eq)||!same(data.people??initialPeople(),db.people)||data.passHash!==db.passHash||!same(data.audit,db.audit))return false
 // Keep active form nodes and the cursor when only the other module changed.
 if(dlg.open&&!(page===1&&dlg.querySelector('.gate34')))return false
 if(!same(data.turns,turns)||!same(data.missed||[],db.missed)){
 if(page||turnDraft.length)return false
 }
 if(!same(data.days,days)&&(!page||(page!==1&&Object.values(drafts).some(d=>Object.keys(d).length))))return false
 }
 eq.splice(0,eq.length,...data.eq)
 turns.splice(0,turns.length,...data.turns)
 for(const k of Object.keys(days))delete days[k]
 Object.assign(days,data.days)
 db.people=data.people??initialPeople();db.passHash=data.passHash
 db.missed=data.missed||[]
 db.extra=data.extra||{};db.modules=withModels(data.modules??emptyModules())
 db.audit=data.audit
 if(committed)return true
 if(dlg.open&&dlg.querySelector('.gate34')){
 const form=$('.handover form')
 if(checkDelivery34(form))dlg.close()
 }
 if(editing&&page!==2){if($('#host53'))$('#host53').innerHTML=alerts53(false,true);$('#mini').innerHTML=calendar();icons()}
 else render()
 return true
}

function graph(chosen){
 const e=(page===4?db.modules.sensors:eq)[chosen],points=[[],[]],count=new Date(+chartMonth.slice(0,4),+chartMonth.slice(5),0).getDate()
 for(let day=1;day<=count;day++)areaReadings(chartMonth+'-'+pad(day)).forEach((r,i)=>{
 const v=r?.items[chosen]
 if(v)points[i].push([day,v.value])
 })
 const values=points.flat().map(p=>p[1]),avg=values.length?values.reduce((x,y)=>x+y,0)/values.length:null
 const low=Math.min(e.min,...values),high=Math.max(e.max,...values),x=d=>60+610*(d-1)/(count-1),y=v=>185-150*(v-low)/(high-low)
 const line=(v,color)=>`<path d="M60 ${y(v)}H670" stroke="${color}" stroke-dasharray="5 4"/>`
 if(state48(e)==='archive'||e.removed&&!values.length)return ''
 return `<article><h3>${esc(e.name)}${e.removed?' · Histórico':''}</h3>
 <div class=row><b>Media · ${avg===null?'—':+avg.toFixed(2)+' '+e.unit}</b><small>${values.length} lecturas corregidas · Rango ${e.min} – ${e.max} ${e.unit}</small></div>
 ${avg===null?'<p>Sin lecturas para este mes.</p>':`<svg viewBox="0 0 700 225" role="img" aria-label="Lecturas corregidas por día" width="100%">
 <rect x="60" width="610" y="${y(e.max)}" height="${y(e.min)-y(e.max)}" fill="#eaf7f3"/>
 ${map([0,.25,.5,.75,1],f=>`<text x="54" text-anchor="end" y="${190-150*f}">${+(low+f*(high-low)).toFixed(2)}</text>`)}
 ${map([1,5,10,15,20,25,count],d=>`<text x="${x(d)}" y="215" text-anchor="middle">${d}</text>`)}
 ${line(avg,'#15806a')}${map(points,(ps,i)=>map(ps,([d,v],n)=>{
 const pos=(day,val)=>x(day)+(points[1-i].some(([dd,vv])=>dd===day&&Math.abs(y(vv)-y(val))<12)?(i?6:-6):0),prev=ps[n-1],c=i?'#e87428':'#2465da'
 return (prev&&prev[0]===d-1?`<path d="M${pos(d-1,prev[1])} ${y(prev[1])}L${pos(d,v)} ${y(v)}" stroke="${c}" stroke-width="2"/>`:'')+`<circle tabindex="0" onpointerenter="tip(this)" onfocus="tip(this)" onpointerleave="untip(this)" onblur="untip(this)" onclick="tip(this)" aria-label="Día ${d} · ${period[i]} · ${v} ${e.unit}" cx="${pos(d,v)}" cy="${y(v)}" r="5" fill="${c}"></circle>`
 }))}</svg><div class=flex><b style="color:#2465da">● AM</b><b style="color:#bc5614">● PM</b><b style="color:#15806a">┄ Media</b><small>Fondo verde · rango permitido</small></div>`}</article>`
}
function trend(){
 return `<div class=row><h2>Gráficas mensuales</h2><input aria-label="Mes de las gráficas" type=month value="${chartMonth}" onchange="if(this.value){chartMonth=this.value;plot()}"></div><div class=graphs>${map(page===4?db.modules.sensors:eq,(_,i)=>graph(i))}</div>`
}
function plot(){$('#trend').innerHTML=trend()}
function untip(el){el.closest('article')?.querySelector('output')?.remove()}
function tip(el){
 untip(el)
 const box=el.closest('article'),a=box.getBoundingClientRect(),b=el.getBoundingClientRect(),out=document.createElement('output')
 out.textContent=el.getAttribute('aria-label');box.append(out)
 const w=out.offsetWidth/2+4
 out.style.left=Math.max(w,Math.min(a.width-w,b.left+b.width/2-a.left))+'px'
 out.style.top=b.top-a.top+'px'
}
function correct(i){
 if(!status(today)[i]||today!==now().slice(0,10))return location.reload()
 keepDraft();editReading(today,i,false)
}
function records(d=today){
 if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>today)return records(today)
 const row=(label,action,del)=>'<div class=records>'+btn(label,del?'pencil':'plus',action)+(del?btn('','trash-2',del):'')+'</div>'
 panel(3,btn('Mantenimiento y Microbiología','wrench','areaRecords()','link')+`<label>Fecha del registro<input type=date max="${today}" value="${d}" onchange="if(this.value)records(this.value)"></label><h3>Temperaturas</h3>`+
 map(period,(p,i)=>{
 const r=status(d)[i]
 return row(p+' · '+(r?esc(r.who):'Agregar registro'),"editReading('"+d+"',"+i+",true)",r&&"erase('"+d+"',"+i+",false)")
 })+'<h3>Entregas de turno</h3>'+map(turns,(t,i)=>t.day===d?row(esc(t.shift+' · '+t.who),"editShift('"+d+"',"+i+")","erase('"+d+"',"+i+",true)"):'')+row('Agregar entrega',"editShift('"+d+"',-1)"))
}
function erase(d,i,shift){
 if(!confirm('¿Eliminar '+(shift?'la entrega y su recepción':'el registro '+period[i])+' del '+d+'? Este cambio se sincronizará en todos los equipos.'))return
 if(shift){turns.splice(i,1);reviseStock(i)}
 else{days[d][i]=null;if(!days[d].some(Boolean))delete days[d]}
 persist(()=>records(d))
}
function editReading(d,i,admin){
 if(!allowed57(i,admin))return
 const old=status(d)[i]
 if(!admin&&(d!==today||!old))return
 const bases=eq.map((e,j)=>old?.items[j]||(!paused48(e,d)?e:null))
 const names=db.people.filter(p=>p.role===0||p.role===2).map(p=>p.name)
 if(old&&!names.includes(old.who))names.push(old.who)
 modal(period[i]+' · '+d,`<form><label>Responsable<select required name=who><option value="">Seleccionar</option>${map(names,n=>'<option '+(old?.who===n?'selected':'')+'>'+esc(n)+'</option>')}</select></label>
 <label>Hora<input type=time ${i&&!admin?'min="12:00"':''} ${old?.imported?'':'required'} name=hour value="${esc(old?.time.match(/\d\d:\d\d$/)?.[0]??(old?'':i?'18:00':'06:00'))}"></label>
 <p>Ingresa la lectura sin corregir. Las lecturas nuevas usan el factor configurado.</p>
 ${map(bases,(e,j)=>!e||!admin&&paused48(eq[j],d)?'':`<label>${esc(e.name)} · ${e.unit} · Factor ${e.factor}<input name=v${j} type=number step=any ${!admin&&old?.items[j]?'required':''} value="${old?.items[j]?.raw??''}"></label>`)}
 <label>Observaciones<textarea name=obs>${esc(old?.obs)}</textarea></label><button class=primary>Guardar registro</button></form>`)
 const f=$('dialog form')
 f.onsubmit=ev=>{
 ev.preventDefault()
 if(!allowed57(i,admin))return
 const items=bases.map((e,j)=>{
 if(!admin&&paused48(eq[j],d))return old?.items[j]||null
 if(!e||f['v'+j].value==='')return null
 const raw=+f['v'+j].value
 return {...e,raw,value:round(raw+e.factor)}
 })
 if(!items.some(Boolean))return alert('Ingresa al menos una lectura.')
 if(items.some((v,j)=>!v&&old?.items[j])&&!confirm('¿Eliminar las lecturas que dejaste vacías?'))return
 if(items.some(v=>v&&outside(v))&&!confirm('Hay valores fuera de rango. ¿Guardar?'))return
 ;(days[d]??=[])[i]={items,whoRetired:old?.who===f.who.value&&!!old.whoRetired,who:f.who.value,time:f.hour.value?d+' '+f.hour.value:d+' · Importado',imported:!!old?.imported,obs:f.obs.value}
 if(d===today){drafts[i]={};obs[i]=''}
 persist(admin?()=>records(d):null)
 }
}
function reviseStock(i){
 const t=turns[i],prev=turns[i-1]
 if(!t)return
 t.changes=prev?groups.flatMap((g,j)=>{
 const n=t.stock[j]-prev.stock[j],prefix=g+' '+(n>0?'+':'')+n+' · '
 return n?[t.changes.find(x=>String(x).startsWith(prefix))||prefix+'Ajuste de historial · revisar motivo']:[]
 }):[]
}
function editShift(d,i){
 const t=turns[i],shift=t?.shift||activeShifts34()[0]
 const choices=(arr,val)=>map(arr,x=>'<option '+(x===val?'selected':'')+'>'+esc(x)+'</option>')
 modal('Entrega · '+d,`<form><div class=pair><label>Quién entrega<input required name=who value="${esc(t?.who)}"></label><label>Hora<input required type=time name=hour value="${esc(t?.time.slice(-5)||'06:00')}"></label></div>
 <label>Jornada<select name=shift required>${choices(activeShifts34(shift),shift)}</select></label>
 ${map(criteria,(c,j)=>`<label>${c}<select required name=c${j}>${choices(['','Cumple','No cumple'],t?.checks[j])}</select></label>`)}
 <div class=stock>${map(groups,(g,j)=>`<label>${g}<input required min=0 type=number name=b${j} value="${t?.stock[j]??''}"></label>`)}</div>
 <label>Pendientes${pendingEditor(t?.note)}</label>
 <label>Notas adicionales · una por línea<textarea name=notes>${esc(t?.notes.join('\n'))}</textarea></label>
 <label>Quién recibe<input name=by value="${esc(t?.by)}"></label><label>Fecha y hora de recepción<input type=datetime-local name=when value="${esc(t?.received?.replace(' ','T')||'')}"></label>
 <label>Qué recibió<textarea name=what>${esc(t?.what)}</textarea></label>
 <button class=primary>Guardar entrega</button></form>`)
 const f=$('dialog form')
 f.onsubmit=ev=>{
 ev.preventDefault()
 const by=f.by.value.trim(),received=f.when.value.replace('T',' '),what=f.what.value.trim(),time=d+' '+f.hour.value
 if((by||received||what)&&(!by||!received||!what||received<time||received>stamp()))return alert('Completa la recepción con fecha y hora válidas o deja sus tres campos vacíos.')
 if(time>stamp()||!f.who.value.trim())return alert('Verifica la hora y el responsable.')
 const next={day:d,time,who:f.who.value.trim(),by,received,what,shift:f.shift.value,checks:criteria.map((_,j)=>f['c'+j].value),stock:groups.map((_,j)=>+f['b'+j].value),note:bulletList(f.note.value),notes:f.notes.value.split('\n').filter(Boolean),changes:t?.changes||[]}
 if(t?.whoRetired&&next.who===t.who)next.whoRetired=true
 if(t?.byRetired&&next.by===t.by)next.byRetired=true
 const sorted=turns.slice()
 if(t)sorted[i]=next;else sorted.push(next)
 sorted.sort((a,b)=>a.time.localeCompare(b.time))
 if(t?.closedAt&&!by)next.closedAt=t.closedAt
 if(sorted.slice(0,-1).some(x=>!x.by&&!x.closedAt))return alert('Solo la última entrega puede quedar pendiente de recepción.')
 const j=sorted.indexOf(next)
 turns.splice(0,turns.length,...sorted)
 if(!t||i!==j||t.stock.some((v,k)=>v!==next.stock[k])){
 reviseStock(j);reviseStock(j+1);if(t)reviseStock(i+(j<i?1:0))
 }
 persist(()=>records(d))
 }
}

function preferredPage(){
 try{const v=localStorage.getItem('labturno.page');return ['0','1','2','3','4','5'].includes(v)?+v:1}catch{return 1}
}
function recent(){
 const history=turns.filter(t=>t.by).slice(-2)
 const label=d=>cap(format(d,{weekday:'long',day:'numeric',month:'short'}))
 return history.length?'<div class="recent" aria-label="Pendientes de las últimas entregas">'+map(history,(t,i)=>{
 const note=pendingText(t,true),received=t.received?.slice(0,10)
 const target=received&&received!==t.day?' → '+label(received):''
 return `<div class="${note?(i===history.length-1?'latest':'earlier'):'clear'}"><b>Entrega del turno de ${esc(String(t.shift).toLowerCase())}</b><time>${label(t.day)}${target}</time><div>${note?showList(note):'Sin pendientes'}</div></div>`
 })+'</div>':''
}
function labArt(){
 return `<svg class="labArt" aria-hidden="true" viewBox="0 0 250 100">
 <circle cx="144" cy="77" r="75" fill="#c2ddff"/><circle cx="73" cy="82" r="51" fill="#d2f3ed"/>
 <ellipse cx="132" cy="91" rx="106" ry="5" fill="#99bee5"/>
 <g stroke="#3167b4" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">
 <path fill="#fff" d="M91 17v28L68 81q-4 9 6 9h57q10 0 6-9l-23-36V17Z"/>
 <path fill="#33bfae" stroke="none" d="M84 59q9-5 20 0t17 0l14 23q2 6-5 6H75q-8 0-5-6Z"/>
 <path d="M87 17h31M92 28h9m-9 8h5" />
 <path fill="#fff" d="M153 31v48a9 9 0 0 0 18 0V31ZM185 23v56a9 9 0 0 0 18 0V23Z"/>
 <path stroke="#ffad60" stroke-width="13" d="M162 55v24"/><path stroke="#6a95f6" stroke-width="13" d="M194 44v35"/>
 <path d="M150 31h24m8-8h24M144 50h68m-65 0v39m62 0v39M142 89h72"/>
 </g><g fill="white"><circle cx="92" cy="74" r="4"/><circle cx="111" cy="67" r="3"/><circle cx="102" cy="80" r="2"/></g>
 <g fill="#55b4c6"><circle cx="100" cy="7" r="4"/><circle cx="124" cy="37" r="3"/><path d="M50 36l3 9 9 3-9 3-3 9-3-9-9-3 9-3zM226 20l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></g></svg>`
}

function clockFace(){
 return '<div id="colClock" role="timer" aria-label="Hora de Colombia"><span>Colombia</span>'+[0,1,2].map(i=>'<div class="flip">--</div>').join('<em>:</em>')+'</div>'
}
function tickClock(){
 if(page===0||page===4)updatePM57()
 if(window.serverMillis&&now().slice(0,10)!==today&&!document.body.inert&&!document.hidden){
 // Dialogs with editable data must not be destroyed on rollover.
 const editing=dlg.open&&dlg.querySelector('form,input,textarea,[contenteditable=true]')
 if(!editing&&(!window.dirtyLocal||[2,3,5].includes(page)&&!Object.values(drafts).some(v=>Object.values(v).some(Boolean))&&!turnDraft.length)){
 location.reload();return
 }
 }
 const host=$('#colClock')
 if(!host)return
 const ms=window.serverMillis?.()
 const value=ms==null?'--:--:--':new Date(ms-18000000).toISOString().slice(11,19)
 if(host.dataset.value===value)return
 host.dataset.value=value
 host.title=ms==null?'Esperando la hora del servidor':'Hora de Colombia · UTC−5'
 host.setAttribute('aria-label',ms==null?host.title:'Hora de Colombia '+value)
 host.querySelectorAll('.flip').forEach((el,i)=>{
 const part=value.split(':')[i],old=el.dataset.part
 if(old===part)return
 el.dataset.part=part
 el.innerHTML='<b>'+part+'</b>'+(old&&old!=='--'?'<i>'+old+'</i><u>'+part+'</u>':'')
 })
}
setInterval(tickClock,250)

// WebKit may ignore the viewport zoom limits on touch devices.
if(navigator.maxTouchPoints){
 for(const event of ['gesturestart','gesturechange'])document.addEventListener(event,e=>e.preventDefault(),{passive:false})
 document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false})
 const viewport=window.visualViewport
 if(viewport){
 const fit=()=>dlg.style.setProperty('--visible51',Math.floor(viewport.height*.92)+'px')
 viewport.addEventListener('resize',fit)
 fit()
 }
}
