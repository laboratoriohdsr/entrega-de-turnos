// Stable directory indices keep assignments linked when names change.
let rosterView50=false
function roster50(){return db.modules.roster50||{types:[],days:{},retired:{}}}
function person50(i){return db.people[i]?.name||roster50().retired?.[i]||'Personal retirado'}
function hours50(s){return s.start+' – '+s.end+(s.end<s.start?' (+1 día)':'')}
function slots50(d){
 const r=roster50()
 return (r.days[d]||[]).filter(([p,t])=>Number.isInteger(p)&&Number.isInteger(t)).map(([p,t])=>({p,t,s:r.types[t]})).filter(x=>x.s).sort((a,b)=>a.s.start.localeCompare(b.s.start)||person50(a.p).localeCompare(person50(b.p)))
}
function switch50(on){rosterView50=on;render()}
function calendarTabs50(){
 return '<div class="areaTabs view50">'+btn('Registros','calendar-days','switch50(false)',rosterView50?'':'active')+btn('Cuadro de turnos','user-round','switch50(true)',rosterView50?'active':'')+'</div>'
}
function schedule50(){
 const start=month+'-01',a=date(start),count=new Date(a.getFullYear(),a.getMonth()+1,0).getDate()
 return `<div class="row monthBar">${labArt()}<h3>${cap(format(start,{month:'long',year:'numeric'}))}</h3><div class="flex mini">${btn('','chevron-left','move(-1,true)')}${btn('','chevron-right','move(1,true)')}</div></div>
 <div class="row guide50"><span>${Object.keys(roster50().days).some(d=>d.startsWith(month))?'Selecciona un día para ver horarios y equipos.':'Sin turnos asignados para este mes.'}</span>${btn('Programar','settings-2',"settings('"+(month===today.slice(0,7)?today:start)+"')",'soft')}</div>
 <div class="week big grid50">${map(['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],n=>'<b>'+n+'</b>')}${'<div></div>'.repeat((a.getDay()+6)%7)}
 ${map(Array.from({length:count},(_,i)=>i+1),n=>{
 const d=month+'-'+pad(n),list=slots50(d)
 return `<button class="day ${d===today?'today':''}" onclick="day50('${d}')">${n}${map(list,({s,p,t})=>`<small class="tone50 c${t%4}"><b>${esc(person50(p))}</b>${esc(s.name)}<span>${esc(hours50(s))}</span></small>`)}${list.length?'<span class=number50>'+list.length+' '+(list.length===1?'turno':'turnos')+'</span>':''}</button>`
 })}</div>
 <div class=agenda50>${map(Array.from({length:count},(_,i)=>month+'-'+pad(i+1)),d=>{
 const list=slots50(d)
 return list.length?`<h4>${cap(format(d,{weekday:'long',day:'numeric'}))}</h4>${map(list,({s,p,t})=>`<button class="tone50 c${t%4}" onclick="day50('${d}')"><b>${esc(person50(p))} · ${esc(s.name)}</b>${esc(hours50(s))}</button>`)}`:''
 })}</div>`
}
function day50(d){
 const list=slots50(d)
 modal(cap(format(d,{dateStyle:'full'})),(list.length?map(list,({s,p,t})=>`<div class="tone50 c${t%4}"><b>${esc(person50(p))} · ${esc(s.name)}</b>${esc(hours50(s))}<span>${esc(s.assets.map(i=>db.modules.assets[i]?.name).filter(Boolean).join(' · ')||'Sin equipos vinculados')}</span></div>`):'<p>Sin turnos asignados.</p>')+btn('Programar','pencil',"settings('"+d+"')",'soft'))
}
function rosterSettings50(d=today){
 const r=roster50(),list=slots50(d)
 const people=db.people.flatMap((p,i)=>!p.removed&&p.role!==3?[i]:[])
 const types=r.types.flatMap((s,i)=>s.inactive?[]:[i])
 panel(8,`<h3>Cuadro de turnos</h3><p>Programa uno o varios turnos por persona. Cada turno empieza en la fecha elegida.</p>
 <label>Fecha<input id=date50 type=date required min="1900-01-01" max="9999-12-31" value="${d}" onchange="if(this.value&&this.validity.valid)rosterSettings50(this.value)"></label>
 ${map(list,({p,t,s})=>`<div class="row slot50"><div><b>${esc(person50(p))} · ${esc(s.name)}</b><small>${esc(hours50(s))}</small></div>${btn('','trash-2',"remove50('"+d+"',"+p+","+t+")",'soft')}</div>`)}
 ${types.length&&people.length?`<form id=assign50><div class=pair><label>Responsable<select required name=person><option value="">Seleccionar</option>${map(people,i=>'<option value="'+i+'">'+esc(person50(i))+'</option>')}</select></label>
 <label>Turno<select required name=slot><option value="">Seleccionar</option>${map(types,i=>'<option value="'+i+'">'+esc(r.types[i].name+' · '+hours50(r.types[i]))+'</option>')}</select></label></div><button class=primary>Asignar turno</button></form>`:'<p class=hint>'+(!types?'Crea primero un tipo de turno y define su horario.':'Agrega personal activo en Responsables.')+'</p>'}
 <h3>Tipos de turno y equipos</h3>
 ${map(r.types,(s,i)=>`<button class="soft type50" onclick="type50('${d}',${i})"><span>${esc(s.name)}${s.inactive?' · Inactivo':''}<small>${esc(hours50(s))} · ${s.assets.length} equipo(s)</small></span>${ic('pencil')}</button>`)}
 ${btn('Nuevo tipo de turno','plus',"type50('"+d+"')",'link')}`)
 const form=$('#assign50')
 if(form)form.onsubmit=e=>{
 e.preventDefault()
 const p=+form.person.value,t=+form.slot.value
 if(list.some(x=>x.p===p&&x.t===t))return alert('Esa persona ya tiene este turno en la fecha elegida.')
 ;(r.days[d]??=[]).push([p,t])
 db.modules.roster50=r
 persist(()=>rosterSettings50(d))
 }
}
function remove50(d,p,t){
 if(!confirm('¿Quitar esta asignación del cuadro de turnos?'))return
 const r=roster50()
 r.days[d]=r.days[d].filter(([i,k])=>i!==p||k!==t)
 if(!r.days[d].length)delete r.days[d]
 persist(()=>rosterSettings50(d))
}
function type50(d,i=roster50().types.length){
 const r=roster50(),s=r.types[i]||{name:'',start:'',end:'',assets:[]}
 panel(8,`${btn('Cuadro de turnos','arrow-left',"rosterSettings50('"+d+"')",'link')}
 <form id=type50><label>Nombre del turno<input required maxlength=60 name=titleText placeholder="Ej. Hematología" value="${esc(s.name)}"></label>
 <div class=pair><label>Inicio<input required type=time name=start value="${esc(s.start)}"></label><label>Fin<input required type=time name=end value="${esc(s.end)}"></label></div>
 <small>Si termina después de medianoche, usa la hora del día siguiente.</small>
 <label class=checkStep><input type=checkbox name=enabled ${s.inactive?'':'checked'}>Disponible para nuevas asignaciones</label>
 <h3>Equipos del turno</h3><p>Los avisos muestran únicamente rutinas diarias pendientes. Los cambios del tipo se reflejan en todas sus asignaciones.</p>
 ${map([false,true],micro=>'<h4>'+(micro?'Microbiología':'Laboratorio')+'</h4>'+map(db.modules.assets,(a,k)=>a.removed||a.micro!==micro?'':`<label class=checkStep><input name=asset type=checkbox value="${k}" ${s.assets.includes(k)?'checked':''}>${esc(a.name+tag48(a))}</label>`))}
 <button class=primary>Guardar tipo de turno</button></form>`)
 const f=$('#type50')
 f.onsubmit=e=>{
 e.preventDefault()
 const name=f.titleText.value.trim(),start=f.start.value,end=f.end.value
 if(!name||r.types.some((x,k)=>i!==k&&x.name.toLowerCase()===name.toLowerCase()))return alert('Usa un nombre distinto para cada tipo de turno.')
 if(start===end)return alert('Revisa las horas de inicio y fin.')
 const assets=new FormData(f).getAll('asset').map(Number)
 r.types[i]={name,start,end,assets,inactive:!f.enabled.checked}
 db.modules.roster50=r
 persist(()=>rosterSettings50(d))
 }
}
function notices50(micro){
 if(workDate()!==today)return ''
 const list=slots50(today)
 if(!list.length)return ''
 const pending=workTotals35(today,db.extra,micro).list.filter(x=>x.left&&db.modules.assets[x.i].jobs[x.k].days===1)
 const groups=new Map()
 for(const {p,s} of list){
 if(db.people[p]?.removed||db.people[p]?.role===3)continue
 for(const {i} of pending){
 if(!s.assets.includes(i))continue
 if(!groups.has(p))groups.set(p,new Set())
 groups.get(p).add(i)
 }
 }
 return map([...groups],([p,set])=>`<div class=notice50>${ic('wrench')}<div><b>${esc(person50(p))}</b>, hoy te toca el mantenimiento diario de ${map([...set],(i,n)=>(n?' · ':'')+'<button type=button onclick="show30('+i+')">'+esc(db.modules.assets[i].name)+'</button>')}</div></div>`)
}
