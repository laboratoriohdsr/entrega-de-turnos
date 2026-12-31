// Los índices son permanentes. Los elementos retirados siguen resolviendo el historial.
function emptyModules(){
 return {shifts:[true,false],sensors:[],assets:['Química','Hematología','Electrolitos','Especiales','Tiras de orina','Hemoglobina glicosilada'].map(name=>({name,micro:false,jobs:[]}))}
}
function areaReadings(d){
 return page<4?status(d):period.map((_,i)=>db.extra[d+'_t'+i])
}
function dayState(d,r){
 if(page>=4&&absent65(d))return 6
 if(d>today)return 4
 const mask=Number(!!r[0])+2*!!r[1]
 if(page<4)return mask
 const shifts=r.find(Boolean)?.shifts||db.modules.shifts
 return shifts.every((on,i)=>!on||r[i])?3:mask
}
function workRows(micro,d=''){
 return Object.entries(effective48(db.extra,micro,d)).flatMap(([key,r])=>{
 if(!key.includes('_m')||!key.startsWith(d))return []
 const [a,j]=key.split('_m')[1].split('_').map(Number)
 const unit=db.modules.assets[a],job=unit?.jobs[j]
 return unit&&job&&unit.micro===micro?[{key,r,unit,job,a,j}]:[]
 }).sort((a,b)=>b.r.time.localeCompare(a.r.time))
}
function workCount(d){return workRows(page>=4,d).length}
function workHistory(d,micro=page>=4){
 if(micro&&absent65(d))return '<p class=hint>Microbiología · No asistió nadie. Sin registros de mantenimiento.</p>'
 const rows=workRows(micro,d)
 return rows.length?'<h3>Mantenimientos · '+(micro?'Microbiología':'Laboratorio')+'</h3>'+map(rows,({r,unit,job})=>`<article class=workLog><b>${esc(unit.name)} · ${esc(job.name)}</b><small>${esc(r.time)} · ${esc(r.who)} · ${esc(job.frequency)}</small>${items38(r)}${esc(r.note)} ${esc([r.issue,r.plan,r.finish,r.progress].filter(Boolean).join(' · '))}</article>`):''
}
function renderArea(){
 const micro=page>=4,temp=page===4
 const tabs=micro?`<div class="areaTabs">${btn('Temperaturas','thermometer','go(4)',temp?'active':'')}${btn('Mantenimiento','wrench','go(5)',temp?'':'active')}</div>`:''
 $('main').innerHTML=`<div class=title><div><h1>${micro?'Microbiología':'Mantenimiento'}</h1>${clockFace()}</div>${btn('Exportar','download','areaExport()','primary')}</div>${tabs}
 <div class=layout><div class=areaBody>${micro?coverage65(temp?today:workDate()):""}${temp?'<div id=host53>'+alerts53(true,true)+'</div>'+microTemps():'<div id=host53>'+alerts53(micro)+'</div>'+maintenance(micro)}</div><aside><article id=mini>${calendar()}</article></aside></div>
 ${temp&&db.modules.sensors.length?'<div id=trend>'+trend()+'</div>':''}<footer>${micro?'Microbiología':'Laboratorio clínico'}${remote?'':' · Guardado local'}</footer>`
 if(page===3&&draftOwner34)showReturn34()
 tickClock();icons()
}
function workAllowed(p,micro){
 return !p.removed&&p.role!==3&&(micro?p.micro&&p.microWork!==false:p.labWork===true)
}
function areaPeople(micro,who='',work=false){
 const names=db.people.filter(p=>work?workAllowed(p,micro):!p.removed&&p.role!==3&&p.micro).map(p=>p.name)
 if(who&&!names.includes(who))names.push(who)
 return '<option value="">Seleccionar</option>'+map(names,n=>'<option '+(who===n?'selected':'')+'>'+esc(n)+'</option>')
}
function emptyCard(title,body){
 return '<article class=emptyArea><div class=tile>'+ic('sliders-horizontal')+'</div><h3>'+title+'</h3><p>'+body+'</p></article>'
}
const workDates={}
function workDate(){return workDates[page]||today}
function pickWork(d){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>today||d<'1900-01-01'){renderArea();return}
 workDates[page]=d
 month=d.slice(0,7)
 renderArea()
}
function periods29(d,j){
 const [y,m,n]=d.split('-').map(Number),prefix=d.slice(0,8),end=new Date(y,m,0).getDate()
 const start=w=>Math.max(1,w-(new Date(y,m-1,w).getDay()+6)%7)
 const finish=w=>Math.min(end,w+(7-new Date(y,m-1,w).getDay())%7)
 const rows=[],add=(a,b,label)=>rows.push({from:prefix+pad(a),to:prefix+pad(b),label:label||a+'–'+b})
 if(j.frequency==='De ser necesario')return []
 if(j.days===1){
 for(let i=start(n);i<=finish(n);i++)add(i,i,['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'][new Date(y,m-1,i).getDay()]+' '+i)
 }else if(j.days===7){
 for(let i=1;i<=end;i=finish(i)+1)add(i,finish(i),'Semana '+(rows.length+1)+' · '+i+'–'+finish(i))
 }else if([14,15].includes(j.days)){
 add(1,15,'1.ª quincena · 1–15');add(16,end,'2.ª quincena · 16–'+end)
 }else if([30,90,365].includes(j.days)){
 const step=j.days===30?1:j.days===90?3:12
 for(let i=1;i<=12;i+=step){
 const last=i+step-1
 rows.push({from:y+'-'+pad(i)+'-01',to:y+'-'+pad(last)+'-'+new Date(y,last,0).getDate(),label:step===1?'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ')[i-1]:step===3?((i+2)/3)+'.º trimestre':String(y)})
 }
 }else{
 const span=j.days*86400000,t=Date.parse(d),a=Math.floor(t/span)*span
 rows.push({from:new Date(a).toISOString().slice(0,10),to:new Date(a+span-86400000).toISOString().slice(0,10),label:'Cada '+j.days+' días'})
 }
 return rows
}
function workProgress(d,j,records,i,k){
 const ranges=periods29(d,j)
 let due=false
 const html=map(ranges,({from,to,label})=>{
 const active=d>=from&&d<=to,rs=records.filter(x=>x.key.slice(0,10)>=from&&x.key.slice(0,10)<=to)
 const ok=rs.some(x=>!x.r.marks||x.r.marks.every(v=>v==='X'))
 const state=ok?'ok':rs.some(x=>pending38(x.r))?'partial':rs.some(x=>x.r.marks.includes('NC'))?'nc':rs.length?'fs':from>today?'future':to<today?'miss':'open'
 if(active)due=!ok&&state48(db.modules.assets[i],d)!=="fs"
 const hint=from+' / '+to+' · '+({partial:'Incompleto',ok:'Cumplido',nc:'No cumplido',fs:'Fuera de servicio',future:'Próximo',miss:'Sin registro',open:'Pendiente'})[state]
 return '<button type=button '+(from>today?'disabled':'onclick="period38('+i+','+k+',\''+from+'\',\''+to+'\')"')+' class="'+state+(active?' current':'')+'" title="'+hint+'" aria-label="'+hint+'">'+label+' '+({partial:'◐',ok:'✓',nc:'✕',fs:'⊘',future:'',miss:'▧',open:'◷'})[state]+'</button>'
 })
 return {due,html:html?'<div class=track29>'+html+'</div>':''}
}
const focus30={}
function show30(i){
 const prev=focus30[page]
 focus30[page]=i
 renderArea()
 const el=$(i==null?'#unit30-'+prev:'.back30')
 if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}
}
function machine30(id){
 const tone=['#147dab','#6f65c7','#138573','#2366bd','#b87530','#a74e82','#4374b6','#257b99','#38856f','#725aae'][id]||'#2873ae'
 const shapes=[
 'M8 39V21Q8 16 13 16H69Q75 16 75 21V39Z',
 'M20 39V11Q20 6 25 6H55L66 15V39Z',
 'M19 39V16L26 9H57L63 16V39Z',
 'M6 39V21L14 12H65L76 21V39Z',
 'M10 39V31L25 17H57L71 31V39Z',
 'M18 39V14Q18 7 25 7H58L65 14V39Z',
 'M12 39V25L20 16H63L72 25V39Z',
 'M16 39V10Q16 6 20 6H62Q66 6 66 10V39Z']
 const body=id===8?'<path d="M26 39V23H51V39Z M32 23V8H45V23 M45 12H60V21"/><path fill="currentColor" d="M26 5H51V10H26ZM29 25H48V29H29Z"/>':id===9?'<path d="M14 39L20 23H61L68 39Z M26 23V9H35V23Z"/><rect x="21" y="5" width="19" height="5" rx="2" fill="currentColor"/><rect x="36" y="27" width="20" height="8" rx="2" fill="currentColor"/>':
 '<path d="'+(shapes[id]||shapes[0])+'"/><rect x="27" y="'+([1,2,5,7].includes(id)?13:21)+'" width="18" height="10" rx="2" fill="currentColor"/><path d="M50 23H57M50 27H57M29 35H55"/><circle cx="54" cy="19" r="1.6" fill="#43c7a0" stroke="none"/>'
 return '<svg aria-hidden="true" viewBox="0 0 82 48" style="color:'+tone+'"><ellipse cx="41" cy="41" rx="37" ry="4" fill="currentColor" opacity=".13"/><g stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" fill="#f1f7ff">'+body+'</g></svg>'
}
function area56(a){
 if(!a)return ''
 return a.area56??(['Química','Hematología','Electrolitos','Especiales','Uroanálisis','Glicosiladas','Coagulación'][a.model]||(a.micro?'Microbiología':''))
}
function maintenance(micro){
 let detail=""
 const d=workDate()
 if(micro&&absent65(d))return `<article class=workHead><label>Fecha del mantenimiento<input type=date id=workDay min="1900-01-01" max="${today}" value="${d}" onchange="pickWork(this.value)"></label>${btn('Hoy','calendar-days','pickWork(today)','soft')}</article>`
 const history=workRows(micro)
 let count=0,due=0
 const cards=map(db.modules.assets,(a,i)=>{
 if(hidden48(a,d)||a.micro!==micro)return ''
 const badges=new Map()
 let pending=0
 const rows=map(a.jobs,(j,k)=>{
 if(j.removed)return ''
 count++
 const records=history.filter(x=>x.a===i&&x.j===k)
 const done=records.find(x=>x.key===d+'_m'+i+'_'+k)?.r,last=records[0]?.r
 const progress=workProgress(d,j,records,i,k)
 if(progress.due){due++;pending++}
 badges.set(j.frequency,progress.due||badges.get(j.frequency)||false)
 return `<div class=job><div><b>${esc(j.name)}</b><small>${esc(j.frequency)} · ${done?esc(done.who):last?'Último registro · '+esc(last.time.slice(0,10)):'Sin registros'}</small></div>
 ${state48(a,d)==='fs'&&!done?'⊘ Fuera de servicio':btn(done?(done.auto48||d!==today?'Ver registro':pending38(done)?'Completar · '+pending38(done):'Editar'):'Registrar',done?'pencil':'check',(done&&!done.auto48&&d===today?'logWork(':'shortcut34(')+i+','+k+')',progress.due?'primary':'soft')}</div>${progress.html}`
 })
 if(focus30[page]===i)detail=`<section class=asset>${btn('Todos los equipos','arrow-left','show30(null)','link back30')}<div class=flex>${machine30(a.model)}<h2>${esc(a.name)}</h2></div>${rows||'<p>Sin rutinas. Añádelas en Configuración → Mantenimiento.</p>'}</section>`
 const chips=map([...badges],([f,missing])=>{
 const label=({Diario:'D',Diaria:'D',Semanal:'S',Quincenal:'Q',Mensual:'M',Trimestral:'T',Anual:'A','De ser necesario':'S/N'})[f]||f.slice(0,3)
 const optional=f==='De ser necesario',hint=esc(f+(optional?'':missing?' pendiente':' cumplido'))
 return `<span class="${optional?'optional30':missing?'need30':'good30'}" data-job34="${a.jobs.findIndex(job=>!job.removed&&job.frequency===f)}" title="${hint}" aria-label="${hint}">${esc(label)}</span>`
 })
 return `<button type=button id="unit30-${i}" class="unit30" onclick="cardAction34(event,${i})">${machine30(a.model)}<strong>${esc(a.name)}${area56(a)?' ('+esc(area56(a))+')':''}</strong><span class=chips30>${chips}</span><span class="state30 ${pending?'need30':rows?'good30':'optional30'}">${state48(a,d)==='fs'?'⊘ Fuera de servicio':pending?pending+(pending===1?' pendiente':' pendientes'):rows?'Sin pendientes':'Sin rutinas'}${ic('chevron-right')}</span></button>`
 })
 return `<article class=workHead>${db.people.some(p=>workAllowed(p,micro))?'':'<p class=hint>Selecciona los responsables en Configuración → Mantenimiento → '+(micro?'Microbiología':'Laboratorio')+'.</p>'}<div class=row><label>Fecha del mantenimiento<input type=date id=workDay min="1900-01-01" max="${today}" value="${d}" onchange="pickWork(this.value)"></label>${d!==today?btn('Hoy','calendar-days','pickWork(today)','soft'):''}</div><h3>Equipos biomédicos</h3><small>${count} rutinas · ${due} sin cumplir en el período seleccionado</small>${detail?'<div class=track29><span class=ok>✓ Cumplido</span><span class=nc>✕ No cumplido</span><span class=fs>⊘ Fuera de servicio</span><span class=partial>◐ Parcial</span><span class=miss>▧ Sin registro</span><span class=open>◷ Pendiente</span></div>':'<div class="legend30">'+map(['D Diario','S Semanal','Q Quincenal','M Mensual','T Trimestral','A Anual','S/N Según necesidad'],v=>'<span><b>'+v.split(' ')[0]+'</b>'+v.slice(v.indexOf(' ')+1)+'</span>')+'</div>'}</article>${detail||(cards?'<div class="grid30">'+cards+'</div>':'')||emptyCard('Sin equipos biomédicos','En Configuración → Mantenimiento selecciona Microbiología y agrega el primer equipo.')}`
}
function cardAction34(event,i){
 const chip=event.target.closest('[data-job34]')
 if(!chip||event.pointerType!=='mouse'||!matchMedia('(min-width: 768px) and (any-pointer:fine)').matches)return show30(i)
 const a=db.modules.assets[i],first=+chip.dataset.job34
 const matches=a.jobs.flatMap((j,k)=>!j.removed&&j.frequency===a.jobs[first].frequency?[k]:[])
 if(matches.length===1)return shortcut34(i,first)
 modal(esc(a.name),map(matches,k=>'<button class="link wide" onclick="shortcut34('+i+','+k+')">'+esc(a.jobs[k].name)+'</button>'))
}
function period38(i,k,from,to){
 if(from>today)return
 const end=to>today?today:to
 if(from===to)return shortcut34(i,k,from)
 const a=db.modules.assets[i],job=a.jobs[k]
 const records=workRows(a.micro).filter(x=>x.a===i&&x.j===k&&x.key.slice(0,10)>=from&&x.key.slice(0,10)<=end)
 const chosen=workDate()>=from&&workDate()<=end?workDate():end
 modal(esc(a.name),`<h3>${esc(job.name)}</h3><p>${from} — ${to}</p>
 ${map(records,({key,r})=>btn(key.slice(0,10)+(pending38(r)?' · Parcial':' · Registrado'),'calendar-days',"shortcut34("+i+","+k+",'"+key.slice(0,10)+"')",'soft'))}
 <form><label>Fecha dentro del período<input type=date name=day required min="${from}" max="${end}" value="${chosen}"></label><button class=primary>Abrir fecha</button></form>`)
 $('dialog form').onsubmit=e=>{e.preventDefault();shortcut34(i,k,e.target.day.value)}
}
function items38(r){
 return '<div class=items38>'+map(r.steps,(s,n)=>{
 const code=markAt(r,n),owner=owner38(r,n)
 const label=({X:'✓ Cumplido',NC:'✕ No cumplido',FS:'⊘ Fuera de servicio'})[code]||'◐ Pendiente'
 return `<div><b class="state38 ${code==='X'?'green38':code==='NC'?'pink38':code==='FS'?'blue38':'amber38'}">${label}</b>
 <span>${esc(s)}${r.values?.[n]!=null?' · '+esc(r.values[n]):''}</span>
 ${owner?'<small>'+esc(owner.who)+' · '+esc(owner.time)+'</small>':''}</div>`
 })+'</div>'
}
function shortcut34(i,k,d=workDate()){
 const a=db.modules.assets[i],j=a.jobs[k],r=effective48(db.extra,a.micro,d)[d+'_m'+i+'_'+k]
 if(!r)return logWork(i,k,'',false,d)
 workDates[page]=d;month=d.slice(0,7);renderArea()
 const remaining=pending38(r)
 modal(esc(a.name),`<h3>${esc(j.name)}</h3>
 <p>${esc(r.time)} · Responsable principal · <b>${esc(r.who)}</b></p>
 <div class="row actions38">${btn('Ver equipo','wrench','dlg.close();show30('+i+')','soft')}
 ${d===today&&!paused48(a,d)?btn(remaining?'Completar · '+remaining:'Editar registro','pencil','logWork('+i+','+k+')','primary'):''}</div>
 ${items38(r)}<p>${esc([r.note,r.issue,r.plan,r.finish,r.progress].filter(Boolean).join(' · '))}</p>`)
 dlg.classList.add('work34')
 dlg.scrollTop=0
}
function logWork(i,k,key='',quick=false,initial=quick?today:workDate()){
 const admin=!!key
 let selected=admin?key.slice(0,10):initial
 if(!admin&&paused48(db.modules.assets[i],selected))return alert('Equipo archivado o fuera de servicio en esa fecha.')
 const current=selected+'_m'+i+'_'+k
 if(!admin&&db.extra[current]){
 if(selected!==today&&!quick)return shortcut34(i,k,selected)
 key=current
 }
 const a=db.modules.assets[i],j=a.jobs[k],old=db.extra[key],steps=old?.steps||j.steps

 if(quick&&old&&!pending38(old))return routines36()
 const back=()=>areaRecords(key.slice(0,10))
 modal(esc(a.name),`<form><h3>${esc(j.name)}</h3>${old?esc(format(selected,{dateStyle:'full'})):'<label>Fecha de mantenimiento<input required name=workDay32 type=date min="1900-01-01" max="'+today+'" value="'+selected+'"></label>'}<p>${esc(j.frequency)}${j.frequency==='De ser necesario'||['Mensual','Trimestral','Anual'].includes(j.frequency)?'':' · Cada '+j.days+' día(s)'}</p>
 ${old?'<p class=hint>Responsable principal · '+esc(old.who)+'</p>':''}
 <label>${old?'Quién registra los cambios':'Responsable principal'}<select name=who required>${areaPeople(a.micro,'',true)}</select></label>
 ${!db.people.some(p=>workAllowed(p,a.micro))?'<p>Habilita responsables en Configuración → Mantenimiento → '+(a.micro?'Microbiología':'Laboratorio')+'.</p>':''}
 <p class=hint>Los puntos sin marcar quedan pendientes. Cada cambio se asigna a la persona seleccionada.</p>
 ${workForm(a,j,steps,old)}
 <label>Observaciones (opcional)<textarea name=note>${esc(old?.note)}</textarea></label>
 <p id=count38 role=status></p><button class=primary>Guardar mantenimiento</button></form>`)
 dlg.classList.add('work34')
 if(quick&&selected===today){
 $('dialog form').insertAdjacentHTML('beforebegin',btn('Volver a las rutinas','arrow-left','routines36()','link'))
 dlg.scrollTop=0
 }
 const f=$('dialog form')
 if(quick&&old){
 f.querySelectorAll('.line28').forEach((line,n)=>{
 if(!markAt(old,n))return
 line.querySelectorAll('input').forEach(el=>el.disabled=true)
 line.classList.add('locked40')
 })
 for(const field of ['note','issue','plan','finish','progress'])if(old[field])f.elements[field].readOnly=true
 f.querySelector('button.primary').textContent='Guardar puntos pendientes'
 }
 const showCount=()=>{
 const left=steps.filter((_,n)=>!f.elements['m'+n].value).length
 $('#count38').textContent=left?left+' de '+steps.length+' sin marcar':'Todos los puntos tienen respuesta'
 }
 showCount()
 for(const group of f.querySelectorAll('.choices28')){
 group.dataset.selected=group.querySelector(':checked')?.value||''
 const reading=group.closest('.line28').querySelector('input[type=number]')
 if(reading&&!reading.disabled){
 const check=group.querySelector('input[value="X"]')
 reading.addEventListener('input',()=>{
 check.checked=reading.value!==''&&reading.validity.valid&&Number.isFinite(reading.valueAsNumber)
 group.dataset.selected=group.querySelector(':checked')?.value||''
 showCount()
 })
 }
 group.addEventListener('click',event=>{
 const input=event.target
 if(input.type!=='radio')return
 if(group.dataset.selected===input.value)input.checked=false
 group.dataset.selected=input.checked?input.value:'';showCount()
 })
 }
 f.onsubmit=e=>{
 e.preventDefault()
 if(!old)selected=f.workDay32.value
 const id=key||selected+'_m'+i+'_'+k
 if(a.micro&&absent65(id.slice(0,10)))return alert('No asistió nadie. Reabre esa fecha en Microbiología antes de registrar.')
 if(!admin&&paused48(a,selected))return alert('Equipo inactivo en esa fecha.')
 if(!old&&db.extra[id])return alert('Esta rutina ya se registró en esa fecha.')
 const marks=steps.map((_,n)=>quick&&old&&markAt(old,n)||f.elements['m'+n].value)
 if(quick&&old&&!marks.some((m,n)=>m&&!markAt(old,n)))return alert('Marca al menos un punto pendiente.')
 if(!marks.some(Boolean))return alert('Marca al menos una actividad.')
 const values=steps.map((_,n)=>{if(quick&&old&&markAt(old,n))return old.values?.[n]??null;const v=f.elements['value'+n];return v&&v.value!==''&&marks[n]==='X'?Number(v.value):null})
 if(steps.some((_,n)=>f.elements['value'+n]&&marks[n]==='X'&&values[n]===null))return alert('Falta el valor obtenido de DensiChek.')
 if(!admin&&!quick){workDates[page]=selected;month=selected.slice(0,7)}
 const owners=marks.map((mark,n)=>{
 if(!mark)return null
 if(old&&mark===markAt(old,n)&&values[n]===(old.values?.[n]??null))return owner38(old,n)
 return {who:f.who.value,time:stamp()}
 })
 db.extra[id]={...old,owners,updatedBy:f.who.value,marks,values,issue:f.issue.value.trim(),plan:f.plan.value.trim(),finish:f.finish.value,progress:f.progress.value.trim(),savedAt:stamp(),time:old?.time||(selected===today?stamp():selected),steps:[...steps],who:old?.who||f.who.value,note:f.note.value.trim(),whoRetired:!!old?.whoRetired}
 persist(admin?back:quick&&selected===today?routines36:null)
 }
}
function assetSettings(micro=page>=4){
 panel(5,`<div class=areaTabs>${btn('Laboratorio','flask-conical','assetSettings(false)',!micro?'active':'')}${btn('Microbiología','microscope','assetSettings(true)',micro?'active':'')}</div>
 <details ${db.people.some(p=>workAllowed(p,micro))?'':'open'}><summary>Responsables de mantenimiento · ${db.people.filter(p=>workAllowed(p,micro)).length}</summary>
 <form id=workStaff>${micro?'<p>Agrega personal al área desde Configuración → Microbiología.</p>':''}<div class=pair>${map(db.people,(p,i)=>p.removed||p.role===3||micro&&!p.micro?'':`<label class=checkStep><input type=checkbox name=p${i} ${workAllowed(p,micro)?'checked':''}>${esc(p.name)}</label>`)}</div><button class=primary>Guardar responsables</button></form></details>
 <p>Selecciona un equipo para editar su nombre y sus rutinas.</p>${map(db.modules.assets,(a,i)=>a.removed||a.micro!==micro?'':entryRow(a.name,a.jobs.filter(j=>!j.removed).length+' rutinas'+tag48(a),'assetEdit('+micro+','+i+')','retireArea('+i+')'))}
 ${btn('Agregar equipo','plus','assetEdit('+micro+')','link')}`)
 $('#workStaff').onsubmit=e=>{
 e.preventDefault()
 const f=e.target
 db.people.forEach((p,i)=>{if(f['p'+i])p[micro?'microWork':'labWork']=f['p'+i].checked})
 persist(()=>assetSettings(micro))
 }
}
function entryRow(name,sub,edit,del){
 return `<div class=directory><button onclick="${edit}"><span>${esc(name)}</span><small>${esc(sub)}</small>${ic('pencil')}</button>${btn('','trash-2',del)}</div>`
}
function retireArea(i,k=-1){
 const a=db.modules.assets[i],item=k<0?a:a.jobs[k]
 if(!confirm('¿Retirar '+item.name+'? Se conserva el historial.'))return
 if(state48(a)==='fs')db.modules.assets[i]=change48(a,{availability:{value:'active'}})
 if(k<0)db.modules.assets[i].removed=true
 item.removed=true
 if(k>=0&&state48(a)==='fs')db.modules.assets[i]=change48(db.modules.assets[i],{availability:{value:'fs'}})
 persist(k<0?()=>assetSettings(a.micro):()=>assetEdit(a.micro,i))
}
function assetEdit(micro,i=db.modules.assets.length){
 const a=db.modules.assets[i]
 panel(5,`${btn('Equipos','arrow-left','assetSettings('+micro+')','link')}
 <form><label>Nombre oficial del equipo<input name=titleText required maxlength=90 value="${esc(a?.name)}"></label><label>Área (opcional)<input name=area56 maxlength=60 placeholder="Ej. Química" value="${esc(area56(a))}"></label><small>El área aparece entre paréntesis solo en la tarjeta del equipo.</small>${picker48(a,true)}<button class=primary>Guardar equipo</button></form>
 ${a?'<h3 class=workHead>Rutinas</h3>'+map(a.jobs,(job,k)=>job.removed?'':entryRow(job.name,job.frequency,'jobEdit('+i+','+k+')','retireArea('+i+','+k+')'))+btn('Agregar rutina','plus','jobEdit('+i+')','link'):''}`)
 const f=$('dialog form')
 f.onsubmit=e=>{
 e.preventDefault()
 const name=f.titleText.value.trim()
 if(!name||db.modules.assets.some((v,j)=>j!==i&&v.micro===micro&&!v.removed&&v.name.toLowerCase()===name.toLowerCase()))return alert('Usa un nombre único para este equipo.')
 db.modules.assets[i]=change48({...a,name,area56:f.area56.value.trim(),micro,jobs:a?.jobs||[]},f)
 persist(()=>assetEdit(micro,i))
 }
}
function jobEdit(i,k=db.modules.assets[i].jobs.length){
 const a=db.modules.assets[i],job=a.jobs[k]
 panel(5,`${btn('Volver al equipo','arrow-left','assetEdit('+a.micro+','+i+')','link')}
 <form><h3>${esc(a.name)}</h3>
 <label>Nombre de la rutina<input required maxlength=100 name=task value="${esc(job?.name)}"></label>
 <div class=pair><label>Frecuencia<input required name=freq list=periods value="${esc(job?.frequency)}" placeholder="Ej. Semanal"></label>
 <datalist id=periods><option>Diaria</option><option>Semanal</option><option>Quincenal</option></datalist>
 <label>Cada cuántos días<input type=number name=interval required min=1 max=3650 value="${job?.days||''}"></label></div>
 <label>Puntos de verificación, uno por línea<textarea name=steps required>${esc(job?.steps.join('\n'))}</textarea></label>
 <button class=primary>Guardar rutina</button></form>`)
 const f=$('dialog form')
 f.freq.oninput=()=>{const n=({diaria:1,semanal:7,quincenal:15})[f.freq.value.toLowerCase()];if(Number.isInteger(n))f.interval.value=n}
 f.onsubmit=e=>{
 e.preventDefault()
 const name=f.task.value.trim(),frequency=f.freq.value.trim(),steps=f.steps.value.split('\n').map(s=>s.trim()).filter(Boolean)
 if(!name||!frequency||!steps.length)return alert('Completa la rutina y sus puntos.')
 a.jobs[k]={...job,name,frequency,days:+f.interval.value,steps}
 if(state48(a)==='fs')db.modules.assets[i]=change48(change48(a,{availability:{value:'active'}}),{availability:{value:'fs'}})
 persist(()=>assetEdit(a.micro,i))
 }
}
function microSettings(){
 const m=db.modules
 panel(6,`<form><h3>Jornadas de Microbiología</h3><div class=pair>${map(period,(p,i)=>`<label class=checkStep><input name=s${i} type=checkbox ${m.shifts[i]?'checked':''}>${p}</label>`)}</div>
 <h3>Personal de Microbiología</h3><p>Selecciona el personal del área. Puedes limitar quién registra mantenimientos en Configuración → Mantenimiento.</p>
 <div class=pair>${map(db.people,(p,i)=>p.removed||p.role===3?'':`<label class=checkStep><input type=checkbox name=p${i} ${p.micro?'checked':''}>${esc(p.name)}</label>`)}</div>
 <button class=primary>Guardar jornadas y personal</button></form>
 <h3 class=workHead>Temperaturas · Microbiología</h3>
 ${map(m.sensors,(v,i)=>v.removed?'':entryRow(v.name,v.min+' – '+v.max+' '+v.unit+' · Factor '+v.factor+tag48(v),'sensorEdit('+i+')','removeSensor('+i+')'))}
 ${btn('Agregar equipo de temperatura','plus','sensorEdit()','link')}
 ${btn('Equipos biomédicos','wrench','assetSettings(true)','link')}`)
 const f=$('dialog form')
 f.onsubmit=e=>{
 e.preventDefault()
 const shifts=period.map((_,i)=>f['s'+i].checked)
 if(!shifts.some(Boolean))return alert('Activa al menos una jornada.')
 m.shifts=shifts
 db.people.forEach((p,i)=>{if(f['p'+i])p.micro=f['p'+i].checked})
 persist(microSettings)
 }
}
function removeSensor(i){
 if(!confirm('¿Retirar este equipo de Microbiología? Sus lecturas se conservarán.'))return
 db.modules.sensors[i].removed=true
 persist(microSettings)
}
function sensorEdit(i=db.modules.sensors.length){
 const sensors=db.modules.sensors,v=sensors[i]
 panel(6,`${btn('Microbiología','arrow-left','microSettings()','link')}
 <form><label>Nombre del equipo o área<input required name=titleText value="${esc(v?.name)}"></label>
 <label>Unidad<select name=unit>${map(['°C','%','°F','K','hPa','mmHg','ppm','mg/L','pH','lux','mL'],u=>'<option '+(v?.unit===u?'selected':'')+'>'+u+'</option>')}</select></label>
 <div class=pair>${map(['min','max','factor'],(k,j)=>`<label>${['Mínimo','Máximo','Factor de corrección'][j]}<input required name=${k} type=number step=any value="${v?.[k]??(j===2?0:'')}"></label>`)}</div>
 ${picker48(v)}<p>Valor corregido = lectura + factor</p>
 ${v?`<label>Si cambia el factor, recalcular desde<input name=from type=date required max="${today}" value="${today}"></label>`:''}
 <button class=primary>Guardar equipo</button></form>`)
 const f=$('dialog form')
 f.onsubmit=e=>{
 e.preventDefault()
 const n=change48({...v,name:f.titleText.value.trim(),unit:f.unit.value,min:+f.min.value,max:+f.max.value,factor:+f.factor.value},f)
 if(!n.name||n.min>=n.max||sensors.some((s,k)=>k!==i&&!s.removed&&s.name.toLowerCase()===n.name.toLowerCase()))return alert('Verifica el nombre y los límites.')
 const rows=Object.entries(db.extra).filter(([id,r])=>id.includes('_t')&&r.items[i])
 if(rows.length&&v.unit!==n.unit){
 if(!confirm('Se iniciará una serie nueva para no mezclar unidades. ¿Continuar?'))return
 v.removed=true;sensors.push(n)
 }else{
 if(v&&n.factor!==v.factor&&!confirm('¿Aplicar el nuevo factor a partir de '+f.from.value+'?'))return
 sensors[i]=n
 for(const [id,r] of rows){
 const item=r.items[i];item.name=n.name
 if(n.factor!==v.factor&&id.slice(0,10)>=f.from.value){item.factor=n.factor;item.value=round(item.raw+n.factor)}
 }
 }
 persist(microSettings)
 }
}
const microDrafts=[{},{}]
function microTemps(){
 if(absent65(today))return ""
 const {sensors,shifts}=db.modules,readings=areaReadings(today)
 const columns=fn=>map(period,(p,i)=>`<div class="${shifts[i]?'':'sleep'}">${fn(p,i,readings[i],shifts[i]?'':'disabled')}</div>`)
 const available=sensors.some(s=>!paused48(s)),people=db.people.some(p=>p.micro&&p.role!==3&&!p.removed)
 return `<section class="matrix microMatrix"><div class=head><h2>Equipo / Área<small>Rango permitido</small></h2></div>
 ${map(period,(p,i)=>`<div class="head ${i?'pm':'am'} ${shifts[i]?'':'sleep'}">${scene(i)}<div><h2>${i?'Tarde':'Mañana'} · ${p}</h2><span class=badge>${!shifts[i]?'Inactiva':readings[i]?'✓ Guardado':'Pendiente'}</span></div></div>`)}
 <div class=device>Responsable</div>${columns((p,i,r,off)=>field(`<select form=micro${i} aria-label="Responsable ${p}" name=who required ${off|| (r?'disabled':'')} onchange="microDrafts[${i}].who=this.value">${areaPeople(true,r?.who||microDrafts[i].who)}</select>`))}
 ${map(sensors,(s,j)=>hidden48(s)?'':`<div class=device><span class=tile>${ic('thermometer')}</span><div>${esc(s.name)}<small>${s.min} – ${s.max} ${s.unit}</small></div></div>`+columns((p,i,r,off)=>{
 if(paused48(s))return '<div class=cell>⊘ Fuera de servicio</div>'
 const current=r?r.items[j]?.raw??'':microDrafts[i]['v'+j]??''
 return `<div class=cell>${field(`<input name=v${j} form=micro${i} type=number required step=any ${off||(r?'readonly':'')} aria-label="${esc(s.name)} ${p}" value="${esc(current)}" oninput="microValue(this,${i},${j})"><span>${s.unit}</span>`)}<small>${current===''?'':'Corregida · '+(r?r.items[j].value:round(+current+s.factor))+' '+s.unit}</small></div>`
 }))}
 <div>Observaciones</div>${columns((p,i,r,off)=>`<input form=micro${i} name=obs aria-label="Observación ${p}" ${off||(r?'readonly':'')} value="${esc(r?r.obs:microDrafts[i].obs)}" oninput="microDrafts[${i}].obs=this.value">`)}
 <div></div>${columns((p,i,r,off)=>`<form class=wide id=micro${i} onsubmit="event.preventDefault();saveMicro(this,${i})"><button class="save ${i?'evening':''}" ${off||(!available||!people?'disabled':'')} ${r?'type=button onclick="editMicro('+i+')"':''}>${off?'Inactiva':r?'Editar '+p:'Guardar '+p}</button></form>`)}
 </section>${!available||!people?emptyCard('Configura Microbiología','Desde el botón superior de Configuración, selecciona responsables y agrega los equipos de temperatura de esta área.') :''}`
}
function microValue(el,i,j){
 microDrafts[i][el.name]=el.value
 const s=db.modules.sensors[j],v=round(+el.value+s.factor),out=v<s.min||v>s.max,hint=el.parentElement.nextElementSibling
 hint.textContent=el.value?'Corregida · '+v+' '+s.unit+(out?' · Fuera de rango':''):''
 hint.className=out?'warn':''
}
function saveMicro(f,i,d=today,admin=false){
 if(!allowed57(i,admin))return
 if(absent65(d))return alert('Reabre la fecha en Microbiología antes de registrar.')
 if(!admin&&d===today&&!previousDay66())return
 if(!admin&&!canRead65(d)){
 const missing=workTotals35(d,db.extra,true).missing
 modal('Mantenimientos pendientes',`<p>Para guardar las temperaturas, completa los mantenimientos obligatorios de Microbiología de esta fecha.</p>${map(missing,x=>'<p><b>'+esc(x.name)+'</b><br>'+esc(x.jobs.join(' · '))+'</p>')}${btn('Ver rutinas','wrench','dlg.close();routines36()','primary')}`)
 return
 }
 const id=d+'_t'+i,old=db.extra[id]
 if(!db.modules.shifts[i]&&!admin)return
 const items=(old?.items||db.modules.sensors).map((s,j)=>{
 if(!s||(!old&&paused48(s,d)))return null
 if(old&&!admin&&paused48(db.modules.sensors[j],d))return s
 const raw=+f['v'+j].value
 return {...s,raw,value:round(raw+s.factor)}
 })
 if(!items.some(Boolean)||!f.who.value)return
 if(items.some(v=>v&&outside(v))&&!confirm('Hay lecturas fuera de rango. ¿Guardar?'))return
 db.extra[id]={items,who:f.who.value,whoRetired:!!old?.whoRetired&&f.who.value===old.who,time:old?.time||stamp(),shifts:old?.shifts||[...db.modules.shifts],obs:f.obs.value}
 if(d===today)microDrafts[i]={}
 persist(admin?()=>areaRecords(d):null)
}
function editMicro(i,d=today,admin=false){
 if(!allowed57(i,admin))return
 const r=db.extra[d+'_t'+i]
 if(!r||(!admin&&(!db.modules.shifts[i]||d!==today)))return
 modal('Microbiología · '+period[i]+' · '+d,`<form><label>Responsable<select required name=who>${areaPeople(true,r.who)}</select></label>
 ${map(r.items,(v,j)=>!v||!admin&&paused48(db.modules.sensors[j],d)?'':`<label>${esc(v.name)} · ${v.unit}<input type=number step=any required name=v${j} value="${v.raw}"></label>`)}
 <label>Observaciones<textarea name=obs>${esc(r.obs)}</textarea></label><button class=primary>Guardar registro</button></form>`)
 $('dialog form').onsubmit=e=>{e.preventDefault();saveMicro(e.target,i,d,admin)}
}
function areaRecords(d=today){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>today)d=today
 const ids=Object.keys(db.extra).filter(id=>id.startsWith(d+'_'))
 panel(3,`${btn('Registros generales','arrow-left','records()','link')}
 <label>Fecha<input type=date value="${d}" max="${today}" onchange="areaRecords(this.value)"></label>
 <h3>Mantenimiento y Microbiología</h3>${map(ids,id=>{
 const r=db.extra[id]
 if(id.includes('_t')){
 const i=+id.slice(-1)
 return entryRow('Microbiología · '+period[i],r.who,"editMicro("+i+",'"+d+"',true)","eraseExtra('"+id+"')")
 }
 const [a,j]=id.split('_m')[1].split('_').map(Number),asset=db.modules.assets[a]
 return entryRow((asset.micro?'Micro · ':'')+asset.name+' · '+asset.jobs[j].name,r.who,"logWork("+a+","+j+",'"+id+"')","eraseExtra('"+id+"')")
 })||'<p>Sin registros para esta fecha.</p>'}`)
}
function eraseExtra(id){
 if(!confirm('¿Eliminar este registro del historial?'))return
 delete db.extra[id]
 persist(()=>areaRecords(id.slice(0,10)))
}
function areaExport(){
 const view=page,exportMonth=view===4?month:workDate().slice(0,7)
 modal('Exportar · '+(view===4?'Temperaturas de Microbiología':'Mantenimiento'),`<form><div class=pair><label>Desde<input type=date name=start required value="${exportMonth}-01"></label><label>Hasta<input type=date name=end required value="${exportMonth}-${new Date(+exportMonth.slice(0,4),+exportMonth.slice(5),0).getDate()}"></label></div>${view!==4?btn('Descargar Excel mensual','download','monthlyWork('+view+')','primary'):'<button class=primary value=xlsx>Descargar Excel</button>'}<button class=soft>Descargar CSV</button></form>`)
 $('dialog form').onsubmit=e=>{
 e.preventDefault()
 const f=e.target,start=f.start.value,end=f.end.value,inside=k=>k.slice(0,10)>=start&&k.slice(0,10)<=end
 if(start>end)return alert('Revisa las fechas.')
 const rows=view===4?[['Fecha y hora','Jornada','Equipo','Unidad','Lectura','Factor','Corregida','Responsable','Observación']]:[['Fecha y hora','Área','Equipo','Rutina','Frecuencia','Puntos realizados','Responsable','Observación']]
 if(view===4){
 for(const [id,r] of Object.entries(db.extra))if(id.includes('_t')&&inside(id))for(const v of r.items)if(v)rows.push([r.time,period[+id.slice(-1)],v.name,v.unit,v.raw,v.factor,v.value,r.who,r.obs])
 }else for(const {key,r,unit,job} of workRows(view===5))if(inside(key))rows.push([r.time,unit.micro?'Microbiología':'Laboratorio',unit.name,job.name,job.frequency,r.steps.map((_,n)=>workText(r,n)).join(' / '),r.who,r.note])
 if(view>=4){
 for(const d of visitDays65(start,end)){
 const row=Array(rows[0].length).fill('')
 row[0]=d;row[row.length-1]='No asistió nadie'
 if(view===5)row[1]='Microbiología'
 rows.push(row)
 }
 const header=rows.shift()
 rows.sort((a,b)=>a[0].localeCompare(b[0]))
 rows.unshift(header)
 }
 if(rows.length===1)return alert('No hay registros para estas fechas.')
 if(view===4&&e.submitter?.value==='xlsx'){
 const {sheet,files}=book51(false)
 sheet(1,rows,[27,14,36,12,16,14,16,30,54])
 sheet(2,[['Microbiología','Registro de temperaturas'],['No asistió nadie','Ausencia confirmada. Sin lecturas ni mantenimientos.']],[28,60])
 return download(fflate.zipSync(files),'Temperaturas-Microbiologia-'+start+'-'+end+'.xlsx')
 }
 download('\ufeff'+rows.map(row=>row.map(v=>typeof v==='number'?String(v).replace('.',','):'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n'),(view===4?'Temperaturas-Microbiologia':view===5?'Mantenimiento-Microbiologia':'Mantenimiento')+'-'+start+'-'+end+'.csv')
 }
}
document.addEventListener('click',event=>{
 if(event.target.closest('nav button:not(:last-child),main .areaTabs button')){
 delete focus30[3]
 delete focus30[5]
 }
},true)
function maintenanceOnly(){return page===3||page===5}
function monthWork32(micro){
 const groups=new Map(),dates=new Set()
 for(const {a,j,key,r} of workRows(micro)){
 const id=a+'_'+j,d=key.slice(0,10)
 if(!groups.has(id))groups.set(id,[])
 groups.get(id).push({d,ok:r.auto48||!r.marks||r.marks.every(v=>v==='X')})
 dates.add(d)
 }
 return d=>{
 if(micro&&absent65(d))return 6
 if(d>today)return 4
 let total=0,ok=0
 db.modules.assets.forEach((a,i)=>{
 if(a.micro!==micro||hidden48(a,d))return
 a.jobs.forEach((j,k)=>{
 if(j.removed||j.frequency==='De ser necesario')return
 const list=groups.get(i+'_'+k)||[]
 const range=j.days===1?{from:d,to:d}:periods29(d,j).find(v=>v.from<=d&&v.to>=d)
 if(!range||range.to!==d&&!list.some(v=>v.d===d))return
 total++
 if(list.some(v=>v.d>=range.from&&v.d<=d&&v.ok))ok++
 })
 })
 return total&&ok===total?3:dates.has(d)||ok?5:0
 }
}
function workLabel32(n){return n===6?'No asistió nadie':n===3?'Completo':n===5?'Parcial':n===0?'Sin registro':''}
function workBadge32(s,name){return s===4?'':'<small class="m32s'+s+'">'+name+' · '+workLabel32(s)+'</small>'}
function workLegend32(){return '<div class=legend>'+map([3,5,0],s=>'<span>'+dot(s)+workLabel32(s)+'</span>')+'</div>'}

// Los intervalos se conservan en configuración. Las marcas automáticas se
// reconstruyen incluso si nadie abrió la aplicación durante el cierre.
function state48(e,d=today){
 return e?.periods48?.findLast(p=>p.from<=d&&(!p.until||d<p.until))?.state||'active'
}
function hidden48(e,d=today){return e.removed||state48(e,d)==='archive'}
function paused48(e,d=today){return hidden48(e,d)||state48(e,d)==='fs'}
function tag48(e){return {fs:' · Fuera de servicio',archive:' · Archivado'}[state48(e)]||''}
function picker48(e,work=false){
 return '<label>Estado<select name=availability>'+map([['active','Activo'],['archive','Archivado'],['fs','Fuera de servicio']],([v,t])=>'<option value="'+v+'" '+(state48(e)===v?'selected':'')+'>'+t+'</option>')+'</select></label><small>Archivado queda oculto y sin obligaciones. Fuera de servicio '+(work?'marca FS en los puntos pendientes de hoy y al cierre de cada período.':'queda visible sin exigir lecturas.')+' Los cambios rigen desde hoy y conservan el historial.</small>'
}
function change48(e,f){
 const state=f.availability.value
 if(state===state48(e))return e
 const periods48=(e.periods48||[]).filter(p=>p.from<today).map(p=>p.until?p:{...p,until:today})
 if(state!=='active')periods48.push({from:today,state,...(e.jobs?{jobs:e.jobs.map(j=>j.removed?null:{days:j.days,frequency:j.frequency,steps:j.steps})}:{})})
 return {...e,periods48}
}
function effective48(records,micro,only=''){
 const out={...records}
 db.modules.assets.forEach((a,i)=>{
 if(a.micro!==micro)return
 for(const p of a.periods48||[]){
 if(p.state!=='fs'||!Array.isArray(p.jobs)||!/^\d{4}-\d{2}-\d{2}$/.test(p.from)||p.from<'2020-01-01')continue
 const end=only||today
 for(let d=only||p.from;d<=end&&d<=today&&(!p.until||d<p.until);d=new Date(Date.parse(d)+86400000).toISOString().slice(0,10)){
 if(d<p.from)break
 if(micro&&absent65(d))continue
 p.jobs.forEach((j,k)=>{
 if(!j||j.frequency==='De ser necesario'||!a.jobs[k])return
 const suffix='_m'+i+'_'+k,key=d+suffix
 let r=records[key]
 if(j.days!==1){
 const range=periods29(d,j).find(x=>x.to===d)
 if(!range&&!r)return
 if(range&&!r){
 const prev=Object.keys(records).filter(x=>x.endsWith(suffix)&&x.slice(0,10)>=range.from&&x<key).sort().pop()
 if(prev&&!pending38(records[prev]))return
 if(prev)r=records[prev]
 }
 }
 if(r&&!pending38(r))return
 const steps=r?.steps||j.steps,who='Automático · FS'
 out[key]={...r,auto48:true,time:records[key]?.time||d,steps,who:r?.who||who,note:r?.note||'',marks:steps.map((s,n)=>r&&markAt(r,n)||'FS'),owners:steps.map((s,n)=>owner38(r,n)||{who,time:d})}
 })
 }
 }
 })
 return out
}

// Una ausencia es una constancia por fecha, nunca una lectura ni una rutina.
function absent65(d){return !!db.modules.noVisit65?.[d]}
function microSlot65(s){
 return s.code==='MIC'||/\bmicro(biolog[ií]a)?\b/i.test(s.name)
}
function assigned65(d){
 return [...new Set(operational53(d).filter(({s})=>microSlot65(s)||s.assets?.some(i=>db.modules.assets[i]?.micro&&!hidden48(db.modules.assets[i],d))).map(x=>x.p))]
}
function hasMicro65(d,records=db.extra){
 return Object.keys(records).some(key=>key.startsWith(d+'_')&&(key.includes('_t')||db.modules.assets[Number(key.split('_m')[1]?.split('_')[0])]?.micro))
}
function coverage65(d){
 const names=assigned65(d).map(person50)
 const closed=absent65(d)
 const text=closed?'No asistió nadie · Sin temperaturas ni mantenimientos':names.length?'En Microbiología · '+names.join(', '):hasMicro65(d)?'Cobertura registrada sin turno programado':'Sin personal programado · Puedes registrar una cobertura o confirmar la ausencia.'
 const action=closed?'Reabrir día':!names.length&&!hasMicro65(d)?'No asistió nadie':''
 return `<div class="hint coverage65"><div><b>${esc(cap(format(d,{dateStyle:'full'})))}</b><div>${esc(text)}</div></div>${action?btn(action,closed?'history':'user-round',"visit65('"+d+"')",'soft'):''}</div>`
}
function unresolved66(d){
 return !absent65(d)&&!hasMicro65(d)&&!assigned65(d).length
}
function previousDay66(){
 const d=shiftDay54(today,-1)
 if(!unresolved66(d))return true
 modal('Falta confirmar la asistencia de ayer',`<p>El ${esc(format(d,{dateStyle:'full'}))} no había personal programado en Microbiología y no hay registros.</p>
 <p>Antes de guardar las temperaturas de hoy, confirma que ayer no asistió nadie o registra la cobertura si alguien fue.</p>
 <p class=hint>Conservaremos las lecturas de hoy en esta pantalla. Después de confirmar, vuelve a pulsar Guardar.</p>
 ${btn('Ayer no asistió nadie','user-round',"visit65('"+d+"',true)",'primary')}
 ${btn('Revisar mantenimientos de ayer','wrench',"dlg.close();go(5);pickWork('"+d+"')",'link')}`)
 return false
}
function visit65(d,previous=false){
 if(previous){
 if(page!==4||d!==shiftDay54(today,-1)||!unresolved66(d))return
 }else if(d>today||d!==(page===4?today:workDate())||page<4)return
 const closed=absent65(d)
 if(!closed&&(assigned65(d).length||hasMicro65(d)))return alert('Ya hay personal asignado o registros de Microbiología para esa fecha.')
 if(!confirm((closed?'¿Reabrir Microbiología para registrar la cobertura del ':'¿Confirmas que no asistió nadie a Microbiología el ')+d+'?'+(closed?'':' Las temperaturas y los mantenimientos quedarán en blanco. No se marcarán como realizados.')))return
 const visits=db.modules.noVisit65??={}
 if(closed)delete visits[d]
 else visits[d]=stamp()
 db.audit.push({time:stamp(),day:d,action:closed?'Reabrir Microbiología':'Microbiología · No asistió nadie'})
 if(d===today){microDrafts[0]={};microDrafts[1]={}}
 persist()
}
function canRead65(d,records=db.extra){
 if(absent65(d))return false
 const totals=workTotals35(d,records,true)
 return totals.filled===totals.total
}
function visitDays65(start,end){
 return Object.keys(db.modules.noVisit65||{}).filter(d=>d>=start&&d<=end).sort()
}
