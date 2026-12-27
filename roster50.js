// Stable directory indices keep assignments linked when names change.
let rosterView50=false
function roster50(){return db.modules.roster50||{types:[],days:{},retired:{}}}
function person50(i){return db.people[i]?.name||roster50().retired?.[i]||'Personal retirado'}
function hours50(s){return s.info||s.start+' – '+s.end+(s.second?' y '+s.second+' – '+s.finish:'')+(overnight53(s)?' (+1 día)':'')}
function variants51(s,i){
 return s.variants||[{code:'T'+(i+1),start:s.start,end:s.end}]
}
function catalog51(){
 return roster50().types.flatMap((s,t)=>s.inactive?[]:variants51(s,t).flatMap((h,v)=>h.disabled?[]:[{...h,t,v,name:s.name}]))
}
function row51(h={},saved=false){
 return `<div class=entry53><div class=variant51><label>Sigla<input required name=code maxlength=16 placeholder="HEM" value="${esc(h.code)}"></label><label ${h.info?"hidden":""}>Inicio<input ${h.info?"disabled":"required"} type=time name=start value="${esc(h.start)}"></label><label ${h.info?"hidden":""}>Fin<input ${h.info?"disabled":"required"} type=time name=end value="${esc(h.end)}"></label>${saved?`<label class=checkStep><input type=checkbox name=useCode ${h.disabled?'':'checked'}>Activa</label>`:btn('','trash-2','this.closest(\'.entry53\').remove()','soft')}</div>${variant53(h)}</div>`
}
function slots50(d){
 const r=roster50()
 return (r.days[d]||[]).filter(([p,t])=>Number.isInteger(p)&&Number.isInteger(t)).flatMap(([p,t,v=0])=>{
 const s=r.types[t],h=s&&variants51(s,t)[v]
 return h&&Number.isInteger(v)?[{p,t,v,s:{...s,...h}}]:[]
 }).sort((a,b)=>String(a.s.start??'').localeCompare(String(b.s.start??''))||person50(a.p).localeCompare(person50(b.p)))
}
function switch50(on){if(on&&!rosterView50)month=today.slice(0,7);rosterView50=on;render()}
function calendarTabs50(){
 return '<div class="areaTabs view50">'+btn('Registros','calendar-days','switch50(false)',rosterView50?'':'active')+btn('Cuadro de turnos','user-round','switch50(true)',rosterView50?'active':'')+'</div>'
}
function schedule50(){
 const start=month+'-01',a=date(start),count=new Date(a.getFullYear(),a.getMonth()+1,0).getDate()
 const weeks=[],current=month===today.slice(0,7)
 const expanded=new Set(Array.from(document.querySelectorAll('.block60[open]'),el=>el.dataset.start))
 for(let first=1;first<=count;){
 const key=month+'-'+pad(first),offset=(date(key).getDay()+6)%7
 const end=Math.min(count,first+6-offset)
 const active=current&&key<=today&&today<=month+'-'+pad(end)
 const label=first===end?String(first):first+' – '+end
 const content=week60(offset,Array.from({length:end-first+1},(_,i)=>first+i))
 const heading=`<span>Semana ${weeks.length+1}</span><b>${label} ${format(key,{month:'short'})}</b>`
 if(active)weeks.push(`<section class="block60 current60"><div class=bar60>${heading}<strong>Esta semana</strong></div>${content}</section>`)
 else weeks.push(`<details class=block60 data-start="${key}" ${expanded.has(key)||(!current&&first===1)?'open':''} ontoggle="label60()"><summary class=bar60>${heading}${ic('chevron-down')}</summary>${content}</details>`)
 first=end+1
 }
 return `<div class="row monthBar">${labArt()}<h3>${cap(format(start,{month:'long',year:'numeric'}))}</h3><div class="flex mini">${btn('','chevron-left','move(-1,true)')}${btn('','chevron-right','move(1,true)')}</div></div>
 <div class="row guide50"><span>${Object.keys(roster50().days).some(d=>d.startsWith(month)&&slots50(d).some(x=>working53(x.s)))?'Selecciona un día para ver horarios y equipos.':'Sin turnos asignados para este mes.'}</span>${btn('Programar','settings-2',"day50('"+(month===today.slice(0,7)?today:start)+"')",'soft')}</div>
 <div class=tools60><span>Semanas del mes</span><button type=button class=link id=all60 onclick="toggle60()">Ver todo el mes</button></div>
 ${weeks.join('')}`
}
function label60(){
 const button=$('#all60')
 if(button)button.textContent=$('details.block60:not([open])')?'Ver todo el mes':'Contraer semanas'
}
function toggle60(){
 const open=!!$('details.block60:not([open])')
 document.querySelectorAll('details.block60').forEach((el,i)=>el.open=open||(!$('.current60')&&i===0))
 label60()
}
function week60(offset,numbers){
 return ` <div class="week big grid50">${map(['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],n=>'<b>'+n+'</b>')}${'<div></div>'.repeat(offset)}
 ${map(numbers,n=>{
 const d=month+'-'+pad(n),list=slots50(d).filter(x=>working53(x.s))
 return `<button ${attr63(d)} class="day ${d===today?'today':''}" onclick="day50('${d}')">${number63(d)}${map(list,({s,p,t})=>`<small class="tone50 c${t%4}"><b>${esc(person50(p))}</b>${esc(s.name)}<span>${esc(hours50(s))}</span></small>`)}${list.length?'<span class=number50>'+list.length+' '+(list.length===1?'turno':'turnos')+'</span>':''}</button>`
 })}</div>
 <div class=agenda50>${map(numbers.map(n=>month+'-'+pad(n)),d=>{
 const list=slots50(d).filter(x=>working53(x.s))
 return list.length?`<h4>${cap(format(d,{weekday:'long',day:'numeric'}))}</h4>${map(list,({s,p,t})=>`<button class="tone50 c${t%4}" onclick="day50('${d}')"><b>${esc(person50(p))} · ${esc(s.name)}</b>${esc(hours50(s))}</button>`)}`:''
 })}</div>`
}
function day50(d){
 const list=slots50(d).filter(x=>working53(x.s))
 const people=[...new Set(list.map(x=>x.p))]
 modal('Programar turnos',`<div class="tabs quickDate59"><label>${cap(format(d,{weekday:'long'}))}<input type=date min="1900-01-01" max="9999-12-31" value="${d}" onchange="if(this.value&&this.validity.valid)day50(this.value)"></label></div>
 <div class=quick59>${list.length?'<p>Toca un turno para cambiarlo.</p>':'<p>Sin turnos asignados.</p>'}
 ${map(people,p=>`<section><div class=row><strong>${esc(person50(p))}</strong>${eligible51(db.people[p])?btn('Añadir turno','plus',"pick59('"+d+"',"+p+")",'link'):''}</div>
 ${map(list.filter(x=>x.p===p),({s,t,v})=>`<button class="tone50 c${t%4}" onclick="pick59('${d}',${p},${t},${v})"><b>${ic('pencil')} ${esc(s.code)} · ${esc(s.name)}</b>${esc(hours50(s))}<span>${esc(s.cover53?'Cobertura de equipos restantes':s.assets.map(i=>db.modules.assets[i]?.name).filter(Boolean).join(' · ')||'Sin equipos vinculados')}</span></button>`)}</section>`)}
 ${btn('Agregar bacteriólogo','plus',"people59('"+d+"')",'primary')}</div>`)
}
function search59(title,d,items,select,back,extra=''){
 modal(title,`<div class=quick59>${btn('Volver','chevron-left',back,'link')}<b>${cap(format(d,{dateStyle:'full'}))}</b>${extra}
 <label>Buscar<input type=search autocomplete=off placeholder="${extra?'Sigla, área u horario':'Nombre del bacteriólogo'}"></label>
 <div id=results59></div></div>`)
 const input=dlg.querySelector('input[type=search]'),out=$('#results59')
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 input.oninput=()=>{
 const words=clean(input.value).trim().split(/\s+/)
 out.innerHTML=map(items,([name,detail],i)=>words.every(w=>clean(name+' '+detail).includes(w))?`<button class="soft type50" data-pos="${i}"><span>${esc(name)}<small>${esc(detail)}</small></span>${ic('chevron-right')}</button>`:'')||'<p>Sin resultados disponibles.</p>'
 icons()
 }
 out.onclick=e=>{const b=e.target.closest('button');if(b)select(+b.dataset.pos)}
 input.oninput()
}
function people59(d){
 const people=db.people.flatMap((p,i)=>eligible51(p)?[i]:[]).sort((a,b)=>person50(a).localeCompare(person50(b)))
 const list=slots50(d).filter(x=>working53(x.s))
 search59('Agregar bacteriólogo',d,people.map(p=>[person50(p),list.filter(x=>x.p===p).map(x=>x.s.code).join(' · ')||'Sin turno']),i=>pick59(d,people[i]),"day50('"+d+"')")
}
function pick59(d,p,t=-1,v=0){
 const r=roster50(),editing=t>=0,person=person50(p)
 const original=slots50(d).find(x=>x.p===p&&x.t===t&&x.v===v)?.s
 const choices=catalog51().filter(working53).filter(h=>!slots50(d).some(x=>x.p===p&&x.t===h.t&&x.v===h.v))
 const extra=`<h3>${esc(person)}</h3>${editing?`<p>Actual · ${esc(original?.code)} · ${esc(original?.name)} · ${original?esc(hours50(original)):''}</p><button class=missingButton id=remove59>Quitar turno</button>`:`<label>Hasta (incluido)<input type=date id=end59 value="${d}" min="${d}" max="9999-12-31" required></label>`}`
 function save(h){
 const end=editing?d:$('#end59').value
 if(!editing&&!$('#end59').reportValidity())return
 const count=(Date.parse(end)-Date.parse(d))/86400000+1
 if(count>366)return alert('Selecciona hasta 366 días por vez.')
 const dates=Array.from({length:count},(_,i)=>shiftDay54(d,i))
 if(r!==roster50()||person!==person50(p))return day50(d)
 if(h&&!eligible51(db.people[p]))return alert('Este responsable ya no está habilitado para turnos.')
 const same=([i,k,n=0])=>i===p&&k===t&&n===v
 if(editing&&!(r.days[d]||[]).some(same))return day50(d)
 const pending=dates.filter(day=>!h||!(r.days[day]||[]).some(([i,k,n=0])=>i===p&&k===h.t&&n===h.v))
 if(!pending.length)return alert('Ese turno ya está asignado.')
 const action=h?(editing?'Cambiar '+original.code+' por ':'Agregar ')+h.code+' · '+h.name+' · '+hours50(h):'Quitar '+original.code
 if(!confirm(action+' para '+person+' · '+d+(count>1?' al '+end+' ('+pending.length+' días nuevos, incluidos fines de semana si corresponden)':'')+'?'))return
 for(const day of pending){
 const rows=r.days[day]??=[]
 if(editing)rows.splice(rows.findIndex(same),1)
 if(h)rows.push([p,h.t,h.v])
 if(!rows.length)delete r.days[day]
 }
 month=d.slice(0,7)
 persist(()=>day50(d))
 }
 search59(editing?'Cambiar turno':'Añadir turno',d,choices.map(h=>[h.code+' · '+h.name,hours50(h)]),i=>save(choices[i]),"day50('"+d+"')",extra)
 if(editing)$('#remove59').onclick=()=>save(null)
}
function rosterSettings50(d=today){
 const r=roster50(),list=slots50(d)
 const people=db.people.flatMap((p,i)=>eligible51(p)?[i]:[])
 const types=catalog51()
 panel(8,`<div class=row><h3>Cuadro de turnos</h3>${btn('Importar Excel','download',"import51('"+d.slice(0,7)+"')",'soft')}</div><p>Programa uno o varios turnos por persona. Cada turno empieza en la fecha elegida.</p>
 <label>Fecha<input id=date50 type=date required min="1900-01-01" max="9999-12-31" value="${d}" onchange="if(this.value&&this.validity.valid)rosterSettings50(this.value)"></label>
 ${map(list,({p,t,s,v})=>`<div class="row slot50"><div><b>${esc(person50(p))} · ${esc(s.name)}</b><small>${esc(hours50(s))}</small></div>${btn('','trash-2',"remove50('"+d+"',"+p+","+t+","+v+")",'soft')}</div>`)}
 ${types.length&&people.length?`<form id=assign50><div class=pair><label>Responsable<select required name=person><option value="">Seleccionar</option>${map(people,i=>'<option value="'+i+'">'+esc(person50(i))+'</option>')}</select></label>
 <label>Turno<select required name=slot><option value="">Seleccionar</option>${map(types,(h,i)=>'<option value="'+i+'">'+esc(h.code+' · '+h.name+' · '+hours50(h))+'</option>')}</select></label></div><button class=primary>Asignar turno</button></form>`:'<p class=hint>'+(!types?'Crea primero un tipo de turno y define su horario.':'En Responsables → Asignar cargos, selecciona bacteriólogos con permiso de turnos.')+'</p>'}
 <h3>Tipos de turno y equipos</h3>
 ${map(r.types,(s,i)=>`<button class="soft type50" onclick="type50('${d}',${i})"><span>${esc(s.name)}${s.inactive?' · Inactivo':''}<small>${esc(variants51(s,i).map(h=>h.code+' · '+hours50(h)+(h.disabled?' (inactiva)':'')).join(' / '))} · ${s.assets.length} equipo(s)</small></span>${ic('pencil')}</button>`)}
 ${btn('Nuevo tipo de turno','plus',"type50('"+d+"')",'link')}`)
 const form=$('#assign50')
 if(form)form.onsubmit=e=>{
 e.preventDefault()
 const p=+form.person.value,{t,v}=types[+form.slot.value]
 if(list.some(x=>x.p===p&&x.t===t&&x.v===v))return alert('Esa persona ya tiene este turno en la fecha elegida.')
 ;(r.days[d]??=[]).push([p,t,v])
 db.modules.roster50=r
 persist(()=>rosterSettings50(d))
 }
}
function remove50(d,p,t,v){
 if(!confirm('¿Quitar esta asignación del cuadro de turnos?'))return
 const r=roster50()
 r.days[d]=r.days[d].filter(([i,k,n=0])=>i!==p||k!==t||n!==v)
 if(!r.days[d].length)delete r.days[d]
 persist(()=>rosterSettings50(d))
}
function add51(){
 $('#variants51').insertAdjacentHTML('beforeend',row51())
 icons()
 $('#variants51 .variant51:last-child input').focus()
}
function type50(d,i=roster50().types.length){
 const r=roster50(),s=r.types[i]||{name:'',start:'',end:'',assets:[]}
 panel(8,`${btn('Cuadro de turnos','arrow-left',"rosterSettings50('"+d+"')",'link')}
 <form id=type50><label>Nombre del turno<input required maxlength=60 name=titleText placeholder="Ej. Hematología" value="${esc(s.name)}"></label>
 <h3>Siglas y horarios</h3><div id=variants51>${map(r.types[i]?variants51(s,i):[{}],h=>row51(h,true))}</div>
 ${btn('Agregar horario','plus','add51()','link')}
 <small>Los turnos nocturnos cuentan en la fecha de inicio salvo que marques el día de salida. Horas iguales representan 24 horas.</small>
 <label class=checkStep><input type=checkbox name=enabled ${s.inactive?'':'checked'}>Disponible para nuevas asignaciones</label>
 <h3>Equipos del turno</h3><label class=checkStep><input name=cover53 type=checkbox ${s.cover53?'checked':''}>Cubrir equipos restantes del laboratorio (Día)</label><small>Con esta opción se cubren todos los equipos sin responsable específico del laboratorio. Para Microbiología solo cuentan los seleccionados.</small><p>Los avisos muestran únicamente rutinas diarias pendientes. Los cambios del tipo se reflejan en todas sus asignaciones.</p>
 ${map([false,true],micro=>'<h4>'+(micro?'Microbiología':'Laboratorio')+'</h4>'+map(db.modules.assets,(a,k)=>a.removed||a.micro!==micro?'':`<label class=checkStep><input name=asset type=checkbox value="${k}" ${s.assets.includes(k)?'checked':''}>${esc(a.name+tag48(a))}</label>`))}
 <button class=primary>Guardar tipo de turno</button></form>`)
 const f=$('#type50')
 f.oninput=e=>{
 const row=e.target.closest('.entry53')
 if(row)row.querySelector('.night53')?.toggleAttribute('hidden',!overnight53({start:row.querySelector('[name=start]').value,end:row.querySelector('[name=end]').value}))
 }
 f.onsubmit=e=>{
 e.preventDefault()
 const name=f.titleText.value.trim()
 if(!name||r.types.some((x,k)=>i!==k&&x.name.toLowerCase()===name.toLowerCase()))return alert('Usa un nombre distinto para cada tipo de turno.')
 const variants=[...f.querySelectorAll('.entry53')].map((row,n)=>({
 ...(s.variants?.[n]||{}),next53:!!row.querySelector('[name=next53]')?.checked,
 ...(row.querySelector('[name=second]')?{second:row.querySelector('[name=second]').value,finish:row.querySelector('[name=finish]').value}:{}),
 code:row.querySelector('[name=code]').value.trim().toUpperCase(),
 start:row.querySelector('[name=start]').value,end:row.querySelector('[name=end]').value,
 disabled:row.querySelector('[name=useCode]')?.checked===false
 }))
 const codes=new Set(r.types.flatMap((x,k)=>k===i?[]:variants51(x,k).map(h=>h.code)))
 for(const h of variants){
 if(!/^[A-ZÁÉÍÓÚÜÑ0-9][A-ZÁÉÍÓÚÜÑ0-9._/+.-]{0,15}$/u.test(h.code))return alert('Escribe una sigla de hasta 16 caracteres sin espacios.')
 if(codes.has(h.code))return alert('La sigla '+h.code+' ya tiene otro horario. Usa una sigla distinta.')
 codes.add(h.code)
 if(h.second&&!(h.start<h.end&&h.end<=h.second&&h.second<h.finish))return alert('Revisa los bloques de '+h.code+'.')
 }
 const {start,end}=variants[0]
 const assets=new FormData(f).getAll('asset').map(Number)
 r.types[i]={name,start,end,variants,assets,cover53:f.cover53.checked,inactive:!f.enabled.checked}
 db.modules.roster50=r
 persist(()=>rosterSettings50(d))
 }
}
function month51(){
 const m=$('#month51').value
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)||m<'1900-01')throw Error('Selecciona un mes válido.')
 return m
}
function import51(m=today.slice(0,7)){
 panel(8,`${btn('Cuadro de turnos','arrow-left','rosterSettings50()','link')}
 <div class=importBox><h3>Importar cuadro de turnos</h3>
 <label>Mes del cuadro<input type=month id=month51 min="1900-01" max="9999-12" value="${m}" onchange="document.getElementById('review51').replaceChildren()"></label>
 <p>Usa una sigla por casilla. Hay tres por persona y día. Consulta la hoja Guía para ver los horarios.</p>
 ${btn('Descargar plantilla Excel','download','template51()','primary')}</div>
 <div class=importBox><label>Revisar plantilla<input type=file accept=".xlsx" onchange="read51(this)"></label>
 <p>Las casillas vacías y las asignaciones repetidas no cambian el calendario.</p></div>
 <div id=review51 role=status></div>`)
}
function template51(){
 try{
 const m=month51(),types=catalog51()
 const people=db.people.flatMap((p,i)=>eligible51(p)?[i]:[])
 if(!types.length||!people.length)throw Error('Configura al menos un horario activo y un bacteriólogo con permiso de turnos en Responsables → Asignar cargos.')
 const {sheet,files}=book51(false,true)
 const names=['LabTurno '+m,...people.flatMap(i=>[person50(i),null,null])]
 const labels=['Fecha',...people.flatMap(i=>[1,2,3].map(n=>'P'+(i+1)+' · '+n))]
 const count=new Date(+m.slice(0,4),+m.slice(5),0).getDate()
 sheet(1,[names,labels,...Array.from({length:count},(_,i)=>names.map((_,j)=>j?null:m+'-'+pad(i+1)))],names.map((_,i)=>i?13:21))
 sheet(2,[['Sigla','Turno','Horario','Equipos vinculados'],...types.map(h=>[h.code,h.name,hours50(h),roster50().types[h.t].cover53?'Equipos restantes':roster50().types[h.t].assets.map(i=>db.modules.assets[i]?.name).filter(Boolean).join(' · ')]),['Uso','Una sigla por casilla','Deja vacías las demás','Conserva los encabezados y las fechas.']],[18,28,25,54])
 download(fflate.zipSync(files),'Cuadro-turnos-'+m+'.xlsx')
 }catch(e){alert(e.message)}
}
async function read51(input){
 const file=input.files[0],box=$('#review51'),token=crypto.randomUUID()
 input.value='';box.dataset.token=token;box.textContent='Revisando…'
 try{
 const m=month51(),[names,labels,...rows]=await readTemplate(file)
 if(!box.isConnected||box.dataset.token!==token||month51()!==m)return
 if(names?.[0]!=='LabTurno '+m||labels?.[0]!=='Fecha')throw Error('Selecciona el mismo mes que indica la plantilla del cuadro de turnos.')
 const types=new Map(catalog51().map(h=>[h.code,h])),people=new Map(),seen=new Set(),add=[],dates=new Set()
 if(!types.has('L')&&types.has('LIBRE'))types.set('L',types.get('LIBRE'))
 let skipped=0
 for(let c=1;c<labels.length;c+=3){
 const p=Number(/^P(\d+) · 1$/.exec(labels[c])?.[1])-1
 if(!Number.isInteger(p)||!db.people[p]||people.has(p)||names[c]!==person50(p)||[1,2,3].some(n=>labels[c+n-1]!=='P'+(p+1)+' · '+n))throw Error('Revisa los encabezados del personal en '+colLetter(c)+'1. Si cambió el listado, descarga una plantilla nueva.')
 people.set(p,c)
 }
 if(!people.size)throw Error('Faltan los encabezados del personal.')
 for(const row of rows){
 if(!row.some(Boolean))continue
 const d=importDate32(row[0])
 if(!d.startsWith(m+'-')||dates.has(d)||row.slice(labels.length).some(Boolean))throw Error('Fecha repetida, fuera de mes o con columnas adicionales. Revisa '+d+'.')
 dates.add(d)
 for(const [p,c] of people)for(let n=0;n<3;n++){
 const code=(row[c+n]||'').toUpperCase()
 if(!code)continue
 const h=types.get(code),who=person50(p)
 if(!h||!eligible51(db.people[p]))throw Error(d+' · '+who+' · '+code+' · '+(!h?'Sigla desconocida o inactiva.':'Revisa el cargo y los permisos del responsable.'))
 const id=[d,p,h.t,h.v].join('/')
 if(seen.has(id)||slots50(d).some(x=>x.p===p&&x.t===h.t&&x.v===h.v)){skipped++;continue}
 seen.add(id);add.push({d,p,h})
 }
 }
 box.innerHTML=`<h3>${add.length} asignaciones nuevas</h3><p>${skipped} repetidas. Se conservan los turnos existentes.</p>
 <div class=preview51>${map(add,({d,p,h})=>`<p><b>${esc(d+' · '+person50(p))}</b><br>${esc(h.code+' · '+h.name+' · '+hours50(h))}</p>`)}</div>
 ${add.length?'<button type=button class=primary>Confirmar importación</button>':''}`
 if(add.length)box.querySelector('button').onclick=()=>{
 if(month51()!==m)return
 const r=roster50()
 for(const {d,p,h} of add)(r.days[d]??=[]).push([p,h.t,h.v])
 if(page===2){month=m;rosterView50=true}
 persist(()=>rosterSettings50(add[0].d))
 }
 }catch(e){if(box.dataset.token===token)box.textContent=e.message}
}

function eligible51(p){
 return !!p&&!p.removed&&p.cargo==='Bacteriólogo'&&[0,1].includes(p.role)
}
function cargo51(p,key){
 return '<select name="'+key+'">'+map(['','Bacteriólogo','Auxiliar','Otro'],v=>'<option value="'+v+'" '+((p.cargo||'')===v?'selected':'')+'>'+(v||'Sin clasificar')+'</option>')+'</select>'
}
function staff51(){
 panel(1,`${btn('Responsables','arrow-left','person()','link')}<h3>Cargos del personal</h3>
 <p>El cuadro y la plantilla incluyen solo bacteriólogos con permiso de turnos. Al guardar el primer bacteriólogo con permiso de turnos, solo los bacteriólogos habilitados podrán entregar y recibir. Los auxiliares conservan sus permisos de temperatura y mantenimiento.</p>
 <form id=staff51>${map(db.people,(p,i)=>p.removed?'':`<label class=slot51>${esc(p.name)}${cargo51(p,'p'+i)}</label>`)}
 <button class=primary>Guardar cargos</button></form>`)
 $('#staff51').onsubmit=e=>{
 e.preventDefault()
 db.people.forEach((p,i)=>{if(!p.removed)p.cargo=e.target.elements['p'+i].value})
 if(db.people.some(eligible51))db.modules.cargos51=true
 persist(person)
 }
}
