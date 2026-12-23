function exportsMenu(){
 modal('Exportar registros',`<label>Mes<input type=month id=periodo value="${month}"></label>${btn('Temperaturas · Excel','download','excel(0)','link')}${btn('Turnos · Excel','download','excel(1)','link')}${btn('Movimientos de sangre · CSV','download','excel(2)','link')}<p id=msg></p>`)
}
function download(bytes,name){
 let a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([bytes]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function excel(k){
 let m=$('#periodo').value,ts=turns.filter(t=>t.day.startsWith(m))
 if(!m)return
 let msg=$('#msg');msg.textContent='Preparando archivo…'
 try{
 if(k===2){
 let rows=[['Fecha','Responsable',...groups,'Movimientos'],...ts.map(t=>[t.time,t.who,...t.stock,t.changes.join(' / ')])]
 download('\ufeff'+rows.map(r=>r.map(x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n'),'Stock-'+m+'.csv')
 }else{
 let name=k?'turnos':'temperaturas',z=fflate.unzipSync(new Uint8Array(await (await fetch(name+'.xlsx')).arrayBuffer()))
 if(!k){
 const insert=(path,end,xml)=>{z[path]=fflate.strToU8(fflate.strFromU8(z[path]).replace(end,()=>xml+end))}
 for(let j=5;j<eq.length;j++){
 const id=100+j,file='sheet'+id+'.xml',drawing='drawing'+id+'.xml'
 const title=esc(('Equipo '+(j+1)+' · '+eq[j].name.replace(/[\\/*?:\[\]']/g,' ')).slice(0,31).trim())
 insert('xl/workbook.xml','</sheets>',`<sheet name="${title}" sheetId="${id}" r:id="rId${id}"/>`)
 insert('xl/_rels/workbook.xml.rels','</Relationships>',`<Relationship Id="rId${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/${file}"/>`)
 insert('[Content_Types].xml','</Types>',`<Override PartName="/xl/worksheets/${file}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/drawings/${drawing}" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`)
 z['xl/worksheets/'+file]=fflate.strToU8(fflate.strFromU8(z['xl/worksheets/sheet1.xml']).replace('tabSelected="1"','tabSelected="0"').replace(/ xr:uid="[^"]+"/g,''))
 z['xl/worksheets/_rels/'+file+'.rels']=fflate.strToU8(fflate.strFromU8(z['xl/worksheets/_rels/sheet1.xml.rels']).replace('drawing1.xml',drawing))
 z['xl/drawings/'+drawing]=z['xl/drawings/drawing1.xml']
 z['xl/drawings/_rels/'+drawing+'.rels']=z['xl/drawings/_rels/drawing1.xml.rels']
 }
 }
 function fill(i,data){
 let key='xl/worksheets/sheet'+i+'.xml',xml=fflate.strFromU8(z[key])
 xml=xml.replace(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>[\s\S]*?<\/c>)/g,(full,r,attr)=>{
 if(!(r in data))return full
 let v=data[r];delete data[r]
 return '<c r="'+r+'"'+attr.replace(/ t="[^"]+"/,'')+(typeof v==='number'?'><v>'+v+'</v>':' t="inlineStr"><is><t xml:space="preserve">'+esc(v).replace(/[\x00-\x08\x0b-\x0c\x0e-\x1f]/g,'')+'</t></is>')+'</c>'
 })
 if(Object.keys(data).length)throw Error('Faltan celdas en la plantilla · '+Object.keys(data).join(', '))
 z[key]=fflate.strToU8(xml)
 }
 if(!k)eq.forEach((e,j)=>{
 let data={G7:m,I6:e.factor,D7:e.name,F7:'MIN: '+e.min+e.unit+' - MAX: '+e.max+e.unit}
 for(let [d,rs] of Object.entries(days))if(d.startsWith(m)){
 let row=8+Number(d.slice(-2)),notes=[]
 rs.forEach((r,i)=>{if(!r)return
 let v=r.items[j];if(!v)return;data[(i?'E':'C')+row]=v.raw;data[(i?'F':'D')+row]=r.who;data[(i?'I':'H')+row]=v.value
 if(v.factor!==e.factor)notes.push(period[i]+' factor '+v.factor)
 if(r.obs)notes.push(period[i]+' '+r.obs)
 })
 data['G'+row]=notes.join(' · ')
 }
 fill(j<5?j+1:100+j,data)
 })
 else{
 let i=+m.slice(-2),blocks=(await (await fetch('blocks.json')).json())[i-1],data={}
 if(ts.length>blocks.length)throw Error('Se superó la capacidad mensual de la plantilla.')
 ts.forEach((t,j)=>{
 let n=blocks[j]
 data['B'+n]=Date.parse(t.day)/86400000+25569
 data['H'+n]=t.shift;data['I'+n]=t.by?'Recibido':'Pendiente';data['H'+(n+2)]=t.who;data['I'+(n+2)]=t.by||''
 t.checks.forEach((v,a)=>data[(v==='Cumple'?'F':'G')+(n+2*a)]='X')
 data['B'+(n+10)]=[t.time,stockText(t),...t.changes,t.note,...t.notes,t.received,t.what].filter(Boolean).join('\n')
 })
 fill(i,data)
 }
 download(fflate.zipSync(z,{level:2}),name+'-'+m+'.xlsx')
 }
 msg.textContent='Archivo generado.'
 }catch(e){msg.textContent=e.message}
}
