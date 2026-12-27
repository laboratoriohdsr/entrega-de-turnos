const waste38='Verificar el nivel del tanque de desechos líquidos y vaciarlo cuando sea necesario'
const previous38='Elimine residuos líquidos'
function owner38(r,n){
 if(!r||!markAt(r,n))return null
 return r.owners?.[n]||{who:r.who,whoRetired:!!r.whoRetired,time:r.time}
}
function pending38(r){return r?.steps.filter((_,n)=>!markAt(r,n)).length||0}
function withModels(m){
 if(!m.waste38){
 for(const a of m.assets)if(a.model===1&&a.jobs[0]?.steps[5]===previous38)a.jobs[0].steps[5]=waste38
 m.waste38=true
 }
 if(!m.micro32){
 const defaults=[['Nevera de reactivos',2,8,1.2],['Nevera de muestras',2,8,1.2],['Humedad relativa',40,60,6.4,'%'],['Incubadora',33,37,0],['Temperatura ambiente',15,25,1.2]]
 const norm=n=>n.toLowerCase().trim().replace(/^t° /,'temperatura ').replace(/ de /g,' ')
 for(const [name,min,max,factor,unit='°C'] of defaults)if(!m.sensors.some(s=>norm(s.name)===norm(name)))m.sensors.push({name,min,max,factor,unit})
 m.micro32=true
 }
 if(m.catalog28)return install53(m)
 const placeholders=['Química','Hematología','Electrolitos','Especiales','Tiras de orina','Hemoglobina glicosilada']
 models28.forEach((model,i)=>{
 const existing=m.assets[i]
 if(i<6&&existing?.name===placeholders[i]&&!existing.micro&&!existing.jobs.length&&!existing.removed)m.assets[i]=structuredClone(model)
 else {
 const match=m.assets.find(a=>a.micro===model.micro&&a.name.toLowerCase()===model.name.toLowerCase())
 if(!match)m.assets.push(structuredClone(model))
 else if(!match.jobs.length&&!match.removed)Object.assign(match,structuredClone(model))
 }
 })
 m.catalog28=true
 return install53(m)
}
function dueDate(last,j){
 if(!last||j.frequency==='De ser necesario')return ''
 const d=new Date(last.time.slice(0,10)),n={Mensual:1,Trimestral:3,Anual:12}[j.frequency]
 if(n&&[30,90,365].includes(j.days)){
 const day=d.getUTCDate()
 d.setUTCMonth(d.getUTCMonth()+n,1)
 d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()))
 }else d.setUTCDate(d.getUTCDate()+j.days)
 return d.toISOString().slice(0,10)
}
const outcomes={X:'Cumplido',NC:'No cumplido',FS:'Fuera de servicio'}
function markAt(r,n){return r.marks?r.marks[n]:'X'}
function workText(r,n){
 const m=markAt(r,n)
 return (outcomes[m]||'Sin registrar')+(r.values?.[n]!=null?' · '+r.values[n]:'')+' · '+r.steps[n]+(owner38(r,n)?' · '+owner38(r,n).who:'')
}
function workForm(a,j,steps,old){
 return '<div class=marks28><small>✓ Cumplido · ✕ No cumplido · ⊘ Fuera de servicio</small>'+map(steps,(s,n)=>{
 const numeric=a.model===9&&/McFarland/i.test(s)
 return '<div class=line28><div><span>'+esc(s)+(old?'<small class=author38>'+esc(owner38(old,n)?.who||'Pendiente')+'</small>':'')+'</span>'+(numeric?'<input aria-label="Resultado '+esc(s)+'" name="value'+n+'" type=number step=any min=0 placeholder="Valor" value="'+esc(old?.values?.[n])+'">':'')+'</div><div class=choices28>'+map(Object.keys(outcomes),code=>'<label title="'+outcomes[code]+'"><input type=radio aria-label="'+outcomes[code]+' · '+esc(s)+'" name=m'+n+' value='+code+' '+(old&&markAt(old,n)===code?'checked':'') +'><span class="'+code+'">'+(code==='X'?'✓':code==='NC'?'✕':'⊘')+'</span></label>')+'</div></div>'
 })+'</div>'+map(j.tips||[],s=>'<p class=hint>'+esc(s)+'</p>')+
 '<details '+(old?.issue?'open':'')+'><summary>Novedad y plan de acción</summary><label>Novedad<textarea name=issue>'+esc(old?.issue)+'</textarea></label><label>Actividades a realizar<textarea name=plan>'+esc(old?.plan)+'</textarea></label><div class=pair><label>Fecha fin<input type=date name=finish value="'+esc(old?.finish)+'"></label><label>Estado<input name=progress value="'+esc(old?.progress)+'"></label></div></details>'
}
function gridCol(n){return n>26?'A'+String.fromCharCode(38+n):String.fromCharCode(64+n)}
function book28(forms,rows,m){
 const {unit}=rows[0],model=models28[unit.model],bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0))
 const z=fflate.unzipSync(bytes(forms[0][model?.model??3]))
 for(const k in z)if(k.startsWith('xl/media/'))z[k]=bytes(forms[1][Number(fflate.strFromU8(z[k]))])
 const data={},detail=[],obs=[],xmlText=v=>esc(v).replace(/[\x00-\x08\x0b-\x0c\x0e-\x1f]/g,'')
 const cell=(addr,v,style='')=>'<c r="'+addr+'"'+style+(typeof v==='number'?'><v>'+v+'</v>':' t="inlineStr"><is><t xml:space="preserve">'+xmlText(v)+'</t></is>')+'</c>'
 let incidents=0
 if(model){
 if(model.model===1)data.C14=waste38
 for(const h of model.months){data['D'+h]=m;data['E'+h]='NOMBRE DEL EQUIPO: '+unit.name}
 data['B'+(model.end-9)]='NOMBRE DEL EQUIPO: '+unit.name
 }
 for(const {key,r,job,j,absent} of rows){
 if(absent){
 obs.push(key+' · No asistió nadie')
 detail.push([key,'Microbiología','','','Sin registro','','No asistió nadie','','','',''])
 continue
 }
 const d=key.slice(0,10),col=gridCol(4+Number(d.slice(-2))),spec=model?.jobs[j]
 if(spec){
 data[col+spec.resp]=r.who
 data['C'+spec.header]=job.name.toUpperCase()
 }
 r.steps.forEach((s,n)=>{
 const code=markAt(r,n),value=r.values?.[n]
 const pos=unit.model===1&&j===0&&(s===waste38||s===previous38)?5:spec?.steps.indexOf(s)??-1
 if(pos>=0)data[col+spec.rows[pos]]=value??code
 else if(code&&!obs.includes('Actividades adicionales en Detalle'))obs.push('Actividades adicionales en Detalle')
 detail.push([d,job.name+' · '+job.frequency,owner38(r,n)?.who||'',s,outcomes[code]||'Pendiente',value??'',r.note,r.issue,r.plan,r.finish,r.progress])
 })
 if(r.note)obs.push(d+' · '+r.note)
 if(model&&(r.issue||r.plan||r.finish||r.progress)){
 const line=model.end-6+incidents++
 if(line<model.end)Object.entries({B:incidents,C:d,D:r.issue,M:job.frequency,P:r.plan,Z:r.finish,AC:r.who,AH:r.progress}).forEach(([k,v])=>data[k+line]=v||'')
 else if(incidents===7)obs.push('Más novedades en Detalle')
 }
 }
 const sheet='xl/worksheets/sheet1.xml',extra='xl/worksheets/sheet2.xml'
 if(model){
 data['B'+model.end]='OBSERVACIONES: '+obs.join(' / ').slice(0,30000)
 const xml=fflate.strFromU8(z[sheet]).replace(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>[\s\S]*?<\/c>)/g,(all,addr,attr)=>{
 if(!(addr in data))return all
 const val=data[addr];delete data[addr]
 return cell(addr,val,attr.replace(/ t="[^"]+"/,''))
 })
 if(Object.keys(data).length)throw Error('Celdas ausentes: '+Object.keys(data).join(', '))
 z[sheet]=fflate.strToU8(xml)
 }
 let dx=fflate.strFromU8(z[extra])
 const style=dx.match(/<c r="A2" s="(\d+)"/)[1]
 dx=dx.replace('A1:K2','A1:K'+(detail.length+1)).replace(/<row r="2"[\s\S]*?<\/row>/,()=>map(detail,(line,i)=>'<row r="'+(i+2)+'" ht="66" customHeight="1">'+map(line,(v,k)=>cell(gridCol(k+1)+(i+2),v,' s="'+style+'"'))+'</row>'))
 z[extra]=fflate.strToU8(dx)
 if(!model){
 z[sheet]=z[extra]
 z[extra]=fflate.strToU8(fflate.strFromU8(z[extra]).replace(/<row r="2"[\s\S]*<\/sheetData>/,'</sheetData>'))
 }
 return fflate.zipSync(z,{level:2})
}
async function monthlyWork(view){
 const f=$('dialog form'),start=f.start.value,end=f.end.value
 if(!start||!end||start>end)return alert('Revisa el intervalo de fechas.')
 const groups=new Map(),files={}
 for(const row of workRows(view===5).reverse()){
 const d=row.key.slice(0,10),key=d.slice(0,7)+'_'+row.a
 if(d<start||d>end)continue
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(row)
 }
 if(view===5)for(const d of visitDays65(start,end)){
 db.modules.assets.forEach((unit,i)=>{
 if(!unit.micro||hidden48(unit,d))return
 const key=d.slice(0,7)+'_'+i
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push({unit,key:d,absent:true})
 })
 }
 if(!groups.size)return alert('No hay mantenimientos para esas fechas.')
 try{
 const forms=await (await fetch('forms28.json')).json()
 for(const [key,rows] of groups){
 const title=rows[0].unit.name.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ -]/g,'_')
 files[title+'-'+key+'.xlsx']=book28(forms,rows.sort((a,b)=>a.key.localeCompare(b.key)),key.slice(0,7))
 }
 const names=Object.keys(files)
 if(names.length===1)download(files[names[0]],names[0])
 else download(fflate.zipSync(files,{level:0}),'Mantenimientos-'+start+'-'+end+'.zip')
 }catch(e){alert('No se pudo generar el Excel. '+e.message)}
}
