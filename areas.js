// Los índices son permanentes. Los elementos retirados siguen resolviendo el historial.
function emptyModules(){
 return {shifts:[true,false],sensors:[],assets:['Química','Hematología','Electrolitos','Especiales','Tiras de orina','Hemoglobina glicosilada'].map(name=>({name,micro:false,jobs:[]}))}
}
function areaReadings(d){
 return page<4?status(d):period.map((_,i)=>db.extra[d+'_t'+i])
}
function dayState(d,r){
 if(d>today)return 4
 const mask=Number(!!r[0])+2*!!r[1]
 if(page<4)return mask
 const shifts=r.find(Boolean)?.shifts||db.modules.shifts
 return shifts.every((on,i)=>!on||r[i])?3:mask
}
function workRows(micro,d=''){
 return Object.entries(db.extra).flatMap(([key,r])=>{
 if(!key.includes('_m')||!key.startsWith(d))return []
 const [a,j]=key.split('_m')[1].split('_').map(Number)
 const unit=db.modules.assets[a],job=unit?.jobs[j]
 return unit&&job&&unit.micro===micro?[{key,r,unit,job,a,j}]:[]
 }).sort((a,b)=>b.r.time.localeCompare(a.r.time))
}
function workCount(d){return workRows(page>=4,d).length}
function workHistory(d){
 const rows=workRows(page>=4,d)
 return rows.length?'<h3>Mantenimientos realizados</h3>'+map(rows,({r,unit,job})=>`<article class=workLog><b>${esc(unit.name)} · ${esc(job.name)}</b><small>${esc(r.time)} · ${esc(r.who)} · ${esc(job.frequency)}</small>${map(r.steps,(_,n)=>'<p>'+esc(workText(r,n))+'</p>')}${esc(r.note)} ${esc([r.issue,r.plan,r.finish,r.progress].filter(Boolean).join(' · '))}</article>`):''
}
function renderArea(){
 const micro=page>=4,temp=page===4
 const tabs=micro?`<div class="areaTabs">${btn('Temperaturas','thermometer','go(4)',temp?'active':'')}${btn('Mantenimiento','wrench','go(5)',temp?'':'active')}</div>`:''
 $('main').innerHTML=`<div class=title><div><h1>${micro?'Microbiología':'Mantenimiento'}</h1>${clockFace()}</div>${btn('Exportar','download','areaExport()','primary')}</div>${tabs}
 <div class=layout><div class=areaBody>${temp?microTemps():maintenance(micro)}</div><aside><article id=mini>${calendar()}</article></aside></div>
 ${temp&&db.modules.sensors.length?'<div id=trend>'+trend()+'</div>':''}<footer>${micro?'Microbiología':'Laboratorio clínico'} · ${remote?'Sincronizado con Firebase':'Guardado local'}</footer>`
 tickClock();icons()
}
function areaPeople(micro,who=''){
 const names=db.people.filter(p=>!p.removed&&p.role!==3&&(!micro||p.micro)).map(p=>p.name)
 if(who&&!names.includes(who))names.push(who)
 return '<option value="">Seleccionar</option>'+map(names,n=>'<option '+(who===n?'selected':'')+'>'+esc(n)+'</option>')
}
function emptyCard(title,body){
 return '<article class=emptyArea><div class=tile>'+ic('sliders-horizontal')+'</div><h3>'+title+'</h3><p>'+body+'</p></article>'
}
function maintenance(micro){
 const history=workRows(micro)
 let count=0,due=0
 const cards=map(db.modules.assets,(a,i)=>{
 if(a.removed||a.micro!==micro)return ''
 const rows=map(a.jobs,(j,k)=>{
 if(j.removed)return ''
 count++
 const last=history.find(x=>x.a===i&&x.j===k)?.r
 const next=dueDate(last,j)
 const done=last?.time.startsWith(today),ready=j.frequency!=='De ser necesario'&&(!next||next<=today)
 if(ready)due++
 return `<div class=job><div><b>${esc(j.name)}</b><small>${esc(j.frequency)}${j.frequency==='De ser necesario'||['Mensual','Trimestral','Anual'].includes(j.frequency)?'':' · Cada '+j.days+' día(s)'}</small>
 <small>${last?'Último registro · '+esc(last.time)+' · '+esc(last.who):'Sin registros'}</small>
 ${next?'<small class="'+(ready?'warn':'')+'">'+(next===today?'Corresponde hoy':'Próximo · '+next)+'</small>':''}</div>
 ${done?(last.marks?.some(c=>c==='NC'||c==='FS')?'<span class=warn>Registrado con novedad</span>':'<span class=done>✓ Registrado hoy</span>'):btn('Registrar','check','logWork('+i+','+k+')',ready?'primary':'soft')}</div>`
 })
 return `<section class=asset><div class=flex><span class=tile>${ic('wrench')}</span><h2>${esc(a.name)}</h2></div>${rows||'<p>Sin rutinas. Añádelas en Configuración → Mantenimiento.</p>'}</section>`
 })
 return `<div class="row workHead"><h2>Equipos biomédicos</h2><small>${count} rutinas · ${due} por realizar</small></div>${cards||emptyCard('Sin equipos biomédicos','En Configuración → Mantenimiento selecciona Microbiología y agrega el primer equipo.')}`
}
function logWork(i,k,key=''){
 const a=db.modules.assets[i],j=a.jobs[k],old=db.extra[key],steps=old?.steps||j.steps
 const back=()=>areaRecords(key.slice(0,10))
 modal(esc(a.name),`<form><h3>${esc(j.name)}</h3><p>${esc(j.frequency)}${j.frequency==='De ser necesario'||['Mensual','Trimestral','Anual'].includes(j.frequency)?'':' · Cada '+j.days+' día(s)'}</p>
 <label>Responsable<select name=who required>${areaPeople(a.micro,old?.who)}</select></label>
 ${a.micro&&!db.people.some(p=>p.micro&&p.role!==3)?'<p>Habilita responsables en Configuración → Microbiología.</p>':''}
 ${workForm(a,j,steps,old)}
 <label>Observaciones (opcional)<textarea name=note>${esc(old?.note)}</textarea></label>
 <button class=primary>Guardar mantenimiento</button></form>`)
 const f=$('dialog form')
 f.onsubmit=e=>{
 e.preventDefault()
 const id=key||today+'_m'+i+'_'+k
 if(!old&&db.extra[id])return alert('Esta rutina ya se registró hoy.')
 const marks=steps.map((_,n)=>f.elements['m'+n].value)
 if(!marks.some(Boolean))return alert('Marca al menos una actividad.')
 const values=steps.map((_,n)=>{const v=f.elements['value'+n];return v&&v.value!==''&&marks[n]==='X'?Number(v.value):null})
 if(steps.some((_,n)=>f.elements['value'+n]&&marks[n]==='X'&&values[n]===null))return alert('Falta el valor obtenido de DensiChek.')
 db.extra[id]={marks,values,issue:f.issue.value.trim(),plan:f.plan.value.trim(),finish:f.finish.value,progress:f.progress.value.trim(),time:old?.time||stamp(),steps:[...steps],who:f.who.value,note:f.note.value.trim(),whoRetired:!!old?.whoRetired&&f.who.value===old.who}
 persist(old?back:null)
 }
}
function assetSettings(micro=page>=4){
 panel(5,`<div class=areaTabs>${btn('Laboratorio','flask-conical','assetSettings(false)',!micro?'active':'')}${btn('Microbiología','microscope','assetSettings(true)',micro?'active':'')}</div>
 <p>Selecciona un equipo para editar su nombre y sus rutinas.</p>${map(db.modules.assets,(a,i)=>a.removed||a.micro!==micro?'':entryRow(a.name,a.jobs.filter(j=>!j.removed).length+' rutinas','assetEdit('+micro+','+i+')','retireArea('+i+')'))}
 ${btn('Agregar equipo','plus','assetEdit('+micro+')','link')}`)
}
function entryRow(name,sub,edit,del){
 return `<div class=directory><button onclick="${edit}"><span>${esc(name)}</span><small>${esc(sub)}</small>${ic('pencil')}</button>${btn('','trash-2',del)}</div>`
}
function retireArea(i,k=-1){
 const a=db.modules.assets[i],item=k<0?a:a.jobs[k]
 if(!confirm('¿Retirar '+item.name+'? Se conserva el historial.'))return
 item.removed=true
 persist(k<0?()=>assetSettings(a.micro):()=>assetEdit(a.micro,i))
}
function assetEdit(micro,i=db.modules.assets.length){
 const a=db.modules.assets[i]
 panel(5,`${btn('Equipos','arrow-left','assetSettings('+micro+')','link')}
 <form><label>Equipo de ${micro?'Microbiología':'Laboratorio'}<input name=titleText required maxlength=90 value="${esc(a?.name)}"></label><button class=primary>Guardar equipo</button></form>
 ${a?'<h3 class=workHead>Rutinas</h3>'+map(a.jobs,(job,k)=>job.removed?'':entryRow(job.name,job.frequency,'jobEdit('+i+','+k+')','retireArea('+i+','+k+')'))+btn('Agregar rutina','plus','jobEdit('+i+')','link'):''}`)
 const f=$('dialog form')
 f.onsubmit=e=>{
 e.preventDefault()
 const name=f.titleText.value.trim()
 if(!name||db.modules.assets.some((v,j)=>j!==i&&v.micro===micro&&!v.removed&&v.name.toLowerCase()===name.toLowerCase()))return alert('Usa un nombre único para este equipo.')
 db.modules.assets[i]={...a,name,micro,jobs:a?.jobs||[]}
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
 persist(()=>assetEdit(a.micro,i))
 }
}
function microSettings(){
 const m=db.modules
 panel(6,`<form><h3>Jornadas de Microbiología</h3><div class=pair>${map(period,(p,i)=>`<label class=checkStep><input name=s${i} type=checkbox ${m.shifts[i]?'checked':''}>${p}</label>`)}</div>
 <h3>Personal de Microbiología</h3><p>Selecciona quién puede figurar en temperaturas y mantenimiento. Agrega personas desde Responsables.</p>
 <div class=pair>${map(db.people,(p,i)=>p.removed||p.role===3?'':`<label class=checkStep><input type=checkbox name=p${i} ${p.micro?'checked':''}>${esc(p.name)}</label>`)}</div>
 <button class=primary>Guardar jornadas y personal</button></form>
 <h3 class=workHead>Temperaturas · Microbiología</h3>
 ${map(m.sensors,(v,i)=>v.removed?'':entryRow(v.name,v.min+' – '+v.max+' '+v.unit+' · Factor '+v.factor,'sensorEdit('+i+')','removeSensor('+i+')'))}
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
 <p>Valor corregido = lectura + factor</p>
 ${v?`<label>Si cambia el factor, recalcular desde<input name=from type=date required max="${today}" value="${today}"></label>`:''}
 <button class=primary>Guardar equipo</button></form>`)
 const f=$('dialog form')
 f.onsubmit=e=>{
 e.preventDefault()
 const n={name:f.titleText.value.trim(),unit:f.unit.value,min:+f.min.value,max:+f.max.value,factor:+f.factor.value}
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
 const {sensors,shifts}=db.modules,readings=areaReadings(today)
 const columns=fn=>map(period,(p,i)=>`<div class="${shifts[i]?'':'sleep'}">${fn(p,i,readings[i],shifts[i]?'':'disabled')}</div>`)
 const available=sensors.some(s=>!s.removed),people=db.people.some(p=>p.micro&&p.role!==3&&!p.removed)
 return `<section class="matrix microMatrix"><div class=head><h2>Equipo / Área<small>Rango permitido</small></h2></div>
 ${map(period,(p,i)=>`<div class="head ${i?'pm':'am'} ${shifts[i]?'':'sleep'}">${scene(i)}<div><h2>${i?'Tarde':'Mañana'} · ${p}</h2><span class=badge>${!shifts[i]?'Inactiva':readings[i]?'✓ Guardado':'Pendiente'}</span></div></div>`)}
 <div class=device>Responsable</div>${columns((p,i,r,off)=>field(`<select form=micro${i} aria-label="Responsable ${p}" name=who required ${off|| (r?'disabled':'')} onchange="microDrafts[${i}].who=this.value">${areaPeople(true,r?.who||microDrafts[i].who)}</select>`))}
 ${map(sensors,(s,j)=>s.removed?'':`<div class=device><span class=tile>${ic('thermometer')}</span><div>${esc(s.name)}<small>${s.min} – ${s.max} ${s.unit}</small></div></div>`+columns((p,i,r,off)=>{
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
 const id=d+'_t'+i,old=db.extra[id]
 if(!db.modules.shifts[i]&&!admin)return
 const items=(old?.items||db.modules.sensors).map((s,j)=>{
 if(!s||(!old&&s.removed))return null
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
 const r=db.extra[d+'_t'+i]
 if(!r||(!admin&&(!db.modules.shifts[i]||d!==today)))return
 modal('Microbiología · '+period[i]+' · '+d,`<form><label>Responsable<select required name=who>${areaPeople(true,r.who)}</select></label>
 ${map(r.items,(v,j)=>!v?'':`<label>${esc(v.name)} · ${v.unit}<input type=number step=any required name=v${j} value="${v.raw}"></label>`)}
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
 const view=page
 modal('Exportar · '+(view===4?'Temperaturas de Microbiología':'Mantenimiento'),`<form><div class=pair><label>Desde<input type=date name=start required value="${month}-01"></label><label>Hasta<input type=date name=end required value="${month}-${new Date(+month.slice(0,4),+month.slice(5),0).getDate()}"></label></div>${view!==4?btn('Descargar Excel mensual','download','monthlyWork('+view+')','primary'):''}<button class=soft>Descargar CSV</button></form>`)
 $('dialog form').onsubmit=e=>{
 e.preventDefault()
 const f=e.target,start=f.start.value,end=f.end.value,inside=k=>k.slice(0,10)>=start&&k.slice(0,10)<=end
 if(start>end)return alert('Revisa las fechas.')
 const rows=view===4?[['Fecha y hora','Jornada','Equipo','Unidad','Lectura','Factor','Corregida','Responsable','Observación']]:[['Fecha y hora','Área','Equipo','Rutina','Frecuencia','Puntos realizados','Responsable','Observación']]
 if(view===4){
 for(const [id,r] of Object.entries(db.extra))if(id.includes('_t')&&inside(id))for(const v of r.items)if(v)rows.push([r.time,period[+id.slice(-1)],v.name,v.unit,v.raw,v.factor,v.value,r.who,r.obs])
 }else for(const {key,r,unit,job} of workRows(view===5))if(inside(key))rows.push([r.time,unit.micro?'Microbiología':'Laboratorio',unit.name,job.name,job.frequency,r.steps.map((_,n)=>workText(r,n)).join(' / '),r.who,r.note])
 if(rows.length===1)return alert('No hay registros para estas fechas.')
 download('\ufeff'+rows.map(row=>row.map(v=>typeof v==='number'?String(v).replace('.',','):'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n'),(view===4?'Temperaturas-Microbiologia':view===5?'Mantenimiento-Microbiologia':'Mantenimiento')+'-'+start+'-'+end+'.csv')
 }
}
