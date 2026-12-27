// XLSX mensual. Los números corresponden a posiciones permanentes del catálogo.
function importsMenu(mode=0){
 if(mode===4)return import51()
 const micro=mode%2===1,work=mode>=2
 const options=db.modules.assets.flatMap((a,i)=>a.micro!==micro||paused48(a)?[]:a.jobs.flatMap((j,k)=>j.removed?[]:['<option value="'+i+'_'+k+'">'+esc(a.name+' · '+j.name)+'</option>']))
 panel(4,`<div class=importBox><label>Tipo de registro<select id=kind32 onchange="importsMenu(+this.value)">${map(['Temperaturas · Laboratorio','Temperaturas · Microbiología','Mantenimientos · Laboratorio','Mantenimientos · Microbiología','Cuadro de turnos'],(v,i)=>'<option value="'+i+'" '+(mode===i?'selected':'')+'>'+v+'</option>')}</select></label>
 ${work?'<label>Equipo y rutina<select id=routine32 onchange="document.getElementById(\'importReview\').replaceChildren()">'+options.join('')+'</select></label>':''}
 <label>Mes<input id=importMonth type=month value="${today.slice(0,7)}" max="${today.slice(0,7)}"></label>
 ${btn('Descargar plantilla Excel','download','templateXlsx()','primary')}
 <p>Una fila por día. ${work?'Escribe X, NC o FS por actividad y el número o nombre del responsable. Para los estándares de DensiChek escribe el valor numérico, NC o FS.':'Escribe el número o el nombre del responsable y las lecturas sin corregir de cada equipo. Deja vacía la jornada que no tengas.'} La hoja «Guía» incluye los códigos.</p></div>
 <div class=importBox><h3>2 · Revisar y guardar</h3><p>Los registros existentes se omiten. ${work?'':'Se aplican los factores actuales.'}</p>
 <label>Plantilla completada<input type=file accept=".xlsx" onchange="reviewXlsx(this)"></label></div><div id=importReview role=status></div>`)
}
function mode32(){return +$('#kind32').value}
function instruments32(){return mode32()===1?db.modules.sensors:eq}
function activeDevices(){return instruments32().flatMap((e,j)=>paused48(e)?[]:[j])}
function eligible(p){
 if(!p||p.removed||p.role===3)return false
 if(mode32()>=2)return workAllowed(p,mode32()===3)
 return mode32()===1?p.micro:p.role===0||p.role===2
}
function headings(){
 const eq=instruments32()
 if(mode32()>=2)return maintenanceCols32()
 if(mode32()===1)return ['Fecha de Microbiología',...enabled32().flatMap(i=>['Responsable '+period[i],...activeDevices().map(j=>'E'+(j+1)+' · '+eq[j].name+' ('+eq[j].unit+') · '+period[i])])]
 return ['Fecha','Responsable AM','Responsable PM',...activeDevices().flatMap(j=>period.map(p=>'E'+(j+1)+' · '+eq[j].name+' ('+eq[j].unit+') · '+p))]
}
function colLetter(n){return (n>=26?colLetter(Math.floor(n/26)-1):'')+String.fromCharCode(65+n%26)}
function templateXlsx(){
 const m=$('#importMonth').value,eq=instruments32(),work=mode32()>=2
 if(work&&!$('#routine32').value)return alert('Configura una rutina primero.')
 if(!work&&!activeDevices().length)return alert('Configura los equipos primero.')
 if(!/^\d{4}-\d\d$/.test(m)||m>today.slice(0,7))return alert('Elige un mes válido.')
 const {sheet,files}=book51(work)
 const headers=headings(),count=new Date(+m.slice(0,4),+m.slice(5),0).getDate()
 sheet(1,[headers,...Array.from({length:count},(_,i)=>headers.map((_,j)=>j?null:m+'-'+pad(i+1)))],headers.map((_,i)=>i===0?16:work?32:i<3?20:24))
 if(work)sheet(2,[['Número','Responsable','Instrucciones'],...db.people.flatMap((p,i)=>eligible(p)?[[i+1,p.name,'Indica el número o nombre en la primera hoja.']]:[]),['X','Cumplido','Registra el número obtenido para cada estándar de DensiChek.'],['NC','No cumplido','No dejes actividades vacías salvo en Según necesidad.'],['FS','Fuera de servicio','Deja las fechas sin registro en blanco.'],...headers.slice(2,-5).map((v,i)=>[i+1,'Actividad',v])],[16,30,85])
 else sheet(2,[['Número','Responsable de temperaturas','Uso'],...db.people.flatMap((p,i)=>eligible(p)?[[String(i+1),p.name,'Escribe el número o el nombre en Responsable AM o PM.']]:[]),['Equipo','Nombre','Rango y factor actual'],...activeDevices().map(j=>['E'+(j+1),eq[j].name,eq[j].min+' a '+eq[j].max+' '+eq[j].unit+' · Factor '+eq[j].factor]),['AM / PM','Lecturas sin corregir','Completa todos los equipos de la jornada. No escribas fórmulas ni cambies los encabezados.']],[15,36,54])
 download(fflate.zipSync(files),'LabTurno-'+(work?'Mantenimiento-'+$('#routine32').value:mode32()===1?'Microbiologia':'Temperaturas')+'-'+m+'.xlsx')
}

async function readTemplate(file){
 if(!file||file.size>3000000)throw Error('Selecciona una plantilla .xlsx de hasta 3 MB.')
 let bytes=0
 const archive=fflate.unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>{
 if(!/^xl\/(worksheets\/sheet1|sharedStrings)\.xml$/.test(f.name))return false
 bytes+=f.originalSize
 if(bytes>8000000)throw Error('Plantilla demasiado grande.')
 return true
 }})
 function xml(path){
 if(!archive[path])throw Error('Usa la plantilla de LabTurno.')
 const doc=new DOMParser().parseFromString(fflate.strFromU8(archive[path]),'application/xml')
 if(doc.querySelector('parsererror, f'))throw Error('Usa solo valores y elimina las fórmulas.')
 return doc
 }
 const shared=archive['xl/sharedStrings.xml']?[...xml('xl/sharedStrings.xml').querySelectorAll('si')].map(n=>n.textContent):[]
 const rows=[]
 for(const row of xml('xl/worksheets/sheet1.xml').querySelectorAll('row')){
 const values=[]
 for(const cell of row.querySelectorAll('c')){
 const ref=cell.getAttribute('r').match(/^[A-Z]{1,3}/)[0]
 const col=[...ref].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1
 const type=cell.getAttribute('t'),raw=cell.querySelector('v')?.textContent||''
 if(['b','e'].includes(type))throw Error('Revisa la celda '+cell.getAttribute('r'))
 values[col]=String(type==='s'?shared[+raw]??'':type==='inlineStr'?cell.textContent:raw).trim()
 }
 rows.push(values)
 }
 return rows
}
async function reviewXlsx(input){
 const box=$('#importReview'),file=input.files[0],job=crypto.randomUUID()
 input.value=''
 box.dataset.job=job
 box.textContent='Revisando…'
 try{
 const [header,...rows]=await readTemplate(file)
 if(!box.isConnected||box.dataset.job!==job)return
 const mode=mode32(),micro=mode===1,eq=instruments32(),cols=headings(),devices=activeDevices()
 if(mode>=2)return reviewWork32(header,rows,box)
 if(!devices.length)throw Error('Configura los equipos.')
 if(!header||cols.some((v,i)=>header[i]!==v)||header.slice(cols.length).some(Boolean))throw Error('La plantilla no coincide con los equipos actuales. Descarga una nueva.')
 const entries=[],seen=new Set(),warnings=[]
 let skipped=0
 for(const row of rows){
 if(!row.slice(1).some(Boolean))continue
 let d=row[0]||''
 if(/^\d{5}$/.test(d))d=new Date((+d-25569)*86400000).toISOString().slice(0,10)
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(+date(d))||date(d).getDate()!==+d.slice(-2)||d>today)throw Error('Revisa la fecha '+d+'. No se admiten fechas futuras.')
 if(row.slice(cols.length).some(Boolean))throw Error('Hay valores fuera de la plantilla en '+d)
 for(const i of micro?enabled32():[0,1]){
 const base=micro?1+enabled32().indexOf(i)*(1+devices.length):1+i,id=row[base]||'',values=devices.map((_,k)=>row[micro?base+1+k:3+2*k+i]||'')
 if(!id&&!values.some(Boolean))continue
 const key=d+' '+period[i]
 if(seen.has(key))throw Error(key+' está repetida.')
 seen.add(key)
 if(micro&&absent65(d))throw Error(d+' · Reabre el día sin asistencia en Microbiología antes de importar.')
 if(micro?db.extra[d+'_t'+i]:status(d)[i]){skipped++;continue}
 const p=/^\d+$/.test(id)?db.people[+id-1]:db.people.find(p=>p.name.toLowerCase()===id.toLowerCase())
 if(!eligible(p))throw Error(key+' · Revisa el responsable en la hoja Guía.')
 const items=eq.map(()=>null)
 devices.forEach((j,k)=>{
 if(paused48(eq[j],d))return
 const s=values[k].replace(',','.')
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)||!Number.isFinite(+s))throw Error(key+' · Falta una lectura válida para '+eq[j].name+'.')
 const v=items[j]={...eq[j],raw:+s,value:round(+s+eq[j].factor)}
 if(outside(v))warnings.push(key+' · '+v.name)
 })
 entries.push({d,i,who:p.name,items})
 }
 }
 box.innerHTML=`<p>${esc(file.name)}</p><h3>Revisión · ${entries.length} jornadas nuevas</h3><p>${skipped} ya registradas. No se reemplazarán.</p>
 ${warnings.length?`<p class=warn>${warnings.length} lecturas fuera de rango. Revisa las jornadas marcadas.</p>`:''}
 ${map(entries,r=>`<details><summary>${r.d} · ${period[r.i]} · ${esc(r.who)} ${r.items.some(v=>v&&outside(v))?'⚠':''}</summary>${map(r.items.filter(Boolean),v=>`<p>${esc(v.name)} · ${v.raw} → ${v.value} ${v.unit} (factor ${v.factor}) ${outside(v)?'⚠':''}</p>`)}</details>`)}
 ${entries.length?'<button class=primary>Confirmar importación</button>':''}`
 if(entries.length)box.querySelector('button').onclick=()=>{
 if(micro&&entries.some(r=>r.d===today)&&unresolved66(shiftDay54(today,-1))&&!entries.some(r=>r.d===shiftDay54(today,-1)))return alert('Confirma la ausencia o registra la cobertura de ayer en Microbiología antes de importar las temperaturas de hoy.')
 if(entries.some(r=>r.d===today&&r.i===1)&&!allowed57(1))return
 if(warnings.length&&!confirm('Hay lecturas fuera de rango. ¿Confirmas la importación?'))return
 if(entries.some(r=>r.d===today&&(micro?Object.values(microDrafts[r.i]).some(Boolean):obs[r.i]||Object.values(drafts[r.i]||{}).some(Boolean))))return alert('Hay un borrador de hoy. Termínalo antes de importar esa jornada.')
 for(const {d,i,who,items} of entries){
 const rec={who,items,time:d+' · Importado',imported:true,importedAt:stamp(),obs:''}
 if(micro)db.extra[d+'_t'+i]={...rec,shifts:[...db.modules.shifts]}
 else (days[d]??=[])[i]=rec
 }
 persist(()=>importsMenu(mode))
 }
 }catch(e){if(box.dataset.job!==job)return;box.textContent='No se importó ningún registro. '+e.message}
}
function enabled32(){return [0,1].filter(i=>db.modules.shifts[i])}
function selected32(){
 const id=$('#routine32').value,[a,k]=id.split('_').map(Number),unit=db.modules.assets[a],job=unit?.jobs[k]
 if(!id||!job||job.removed||unit.removed||unit.micro!==(mode32()===3))throw Error('Revisa la rutina.')
 return {id,unit,job}
}
function maintenanceCols32(){
 const {id,unit,job}=selected32()
 return ['Fecha · '+unit.name+' · '+job.name+' · '+id,'Responsable',...job.steps.map((v,n)=>(n+1)+'. '+v),'Observaciones','Novedad','Plan de acción','Fecha fin','Estado']
}
function importDate32(v){
 if(/^\d{5}$/.test(v))v=new Date((+v-25569)*86400000).toISOString().slice(0,10)
 if(!/^\d{4}-\d\d-\d\d$/.test(v)||!Number.isFinite(+date(v))||date(v).getDate()!==+v.slice(-2))throw Error('Revisa la fecha '+v)
 return v
}
function reviewWork32(header,rows,box){
 const mode=mode32(),{id,unit,job}=selected32(),cols=maintenanceCols32(),entries=new Map()
 if(!header||cols.some((v,i)=>header[i]!==v)||header.slice(cols.length).some(Boolean))throw Error('Selecciona el equipo y la rutina de esta plantilla.')
 let skipped=0
 for(const row of rows){
 if(!row.slice(1).some(Boolean))continue
 const d=importDate32(row[0]),key=d+'_m'+id
 if(d>today||d<'1900-01-01'||row.slice(cols.length).some(Boolean))throw Error('Revisa la fila de '+d)
 if(unit.micro&&absent65(d))throw Error(d+' · Reabre el día sin asistencia en Microbiología antes de importar.')
 if(paused48(unit,d)||db.extra[key]){skipped++;continue}
 if(entries.has(key))throw Error('Fecha repetida · '+d)
 const who=row[1]||'',p=/^\d+$/.test(who)?db.people[+who-1]:db.people.find(p=>p.name.toLowerCase()===who.toLowerCase())
 if(!eligible(p))throw Error('Responsable no habilitado · '+d)
 const values=job.steps.map(()=>null)
 const marks=job.steps.map((s,n)=>{
 const v=(row[n+2]||'').toUpperCase()
 if(!v&&job.frequency==='De ser necesario')return ''
 if(v==='FS'||v==='NC')return v
 if(unit.model===9&&/McFarland/i.test(s)){
 if(/^\d+([.,]\d+)?$/.test(v)&&Number.isFinite(+v.replace(',','.'))){values[n]=+v.replace(',','.');return 'X'}
 }else if(v==='X')return v
 throw Error(d+' · Revisa la actividad '+(n+1))
 })
 if(!marks.some(Boolean))throw Error('Faltan actividades · '+d)
 const [note='',issue='',plan='',end='',progress='']=row.slice(job.steps.length+2)
 entries.set(key,{steps:[...job.steps],time:d,who:p.name,marks,values,note,issue,plan,finish:end?importDate32(end):'',progress,imported:true,savedAt:stamp()})
 }
 box.innerHTML='<h3>'+entries.size+' registros nuevos · '+skipped+' omitidos</h3>'+map([...entries.values()],r=>'<details><summary>'+r.time+' · '+esc(r.who)+'</summary>'+map(r.steps,(_,i)=>'<p>'+esc(workText(r,i))+'</p>')+'</details>')+(entries.size?'<button class=primary>Confirmar importación</button>':'')
 if(entries.size)box.querySelector('button').onclick=()=>{
 if(id!==selected32().id||[...entries.keys()].some(k=>db.extra[k]))return alert('Vuelve a revisar la plantilla.')
 for(const [k,r] of entries)db.extra[k]=r
 persist(()=>importsMenu(mode))
 }
}

function book51(work,roster=false){
 const files={},ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
 const put=(key,s)=>files[key]=fflate.strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+s)
 const relationships=links=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+map(links,([type,path],i)=>`<Relationship Id="rId${i+1}" Type="${rel}/${type}" Target="${path}"/>`)+'</Relationships>'
 put('_rels/.rels',relationships([['officeDocument','xl/workbook.xml']]))
 const parts=[['worksheet','worksheets/sheet1.xml'],['worksheet','worksheets/sheet2.xml'],['styles','styles.xml']]
 put('xl/_rels/workbook.xml.rels',relationships(parts))
 put('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+map([...parts,['sheet.main','workbook.xml']],([type,path])=>`<Override PartName="/xl/${path}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${type}+xml"/>`)+'</Types>')
 put('xl/workbook.xml',`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="${roster?'Turnos':work?'Mantenimiento':'Lecturas'}" sheetId="1" r:id="rId1"/><sheet name="Guía" sheetId="2" r:id="rId2"/></sheets></workbook>`)
 const colors=['224D85','2662AD','A54816','F0F4FA','EDF6FF','FFF2E6']
 put('xl/styles.xml',`<styleSheet xmlns="${ns}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="8"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${map(colors,c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/></patternFill></fill>')}</fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${map(colors,(_,i)=>`<xf numFmtId="0" fontId="${i<3?1:0}" fillId="${i+2}" borderId="0" xfId="0" applyFill="1" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>`)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`)
 function sheet(id,rows,widths){
 const grouped=roster&&id===1
 const data=map(rows,(row,r)=>`<row r="${r+1}" ht="${r? id===1?24:37:roster?38:work?142:65}" customHeight="1">${map(row,(v,c)=>{
 const style=1+(r>Number(grouped)?3:0)+(id===1&&c?1+(grouped?Math.floor((c-1)/3):c-1)%2:0)
 return `<c r="${colLetter(c)}${r+1}" s="${style}"`+(v==null?'/>' : ' t="inlineStr"><is><t>'+esc(v)+'</t></is></c>')
 })}</row>`)
 put('xl/worksheets/sheet'+id+'.xml',`<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0" showGridLines="1"><pane xSplit="1" ySplit="${grouped?2:1}" topLeftCell="B${grouped?3:2}" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols>${map(widths,(w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`)}</cols><sheetData>${data}</sheetData>${grouped?'<mergeCells count="'+((widths.length-1)/3)+'">'+map(widths,(_,c)=>c%3===1?'<mergeCell ref="'+colLetter(c)+'1:'+colLetter(c+2)+'1"/>':'')+'</mergeCells>':''}</worksheet>`)
 }
 return {files,sheet}
}
