function exportsMenu(){
 modal('Exportar registros',`<div class=pair><label>Desde<input type=date id=fromDate value="${month}-01"></label><label>Hasta<input type=date id=toDate value="${month}-${new Date(+month.slice(0,4),+month.slice(5),0).getDate()}"></label></div><small>Incluye ambas fechas. Para varios meses se descarga un ZIP con un Excel por mes con registros.</small>${btn('Temperaturas · Excel','download','excel(0)','link')}${btn('Turnos · Excel','download','excel(1)','link')}${btn('Movimientos de sangre · CSV','download','excel(2)','link')}<p id=msg></p>`)
}
function download(bytes,name){
 let a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([bytes]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function excel(k){
 const start=$('#fromDate').value,end=$('#toDate').value,msg=$('#msg'),within=d=>d>=start&&d<=end
 if(!start||!end||start>end){msg.textContent='Revisa las fechas de inicio y fin.';return}
 const selected=turns.filter(t=>within(t.day)),span=start+'_'+end
 msg.textContent='Preparando archivo…'
 try{
 if(k===2){
 let rows=[['Fecha','Responsable',...groups,'Movimientos'],...selected.map(t=>[t.time,t.who,...t.stock,t.changes.join(' / ')])]
 download('\ufeff'+rows.map(r=>r.map(x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n'),'Stock-'+span+'.csv')
 }else{
 if(k)selected.push(...db.missed.filter(m=>within(m.day)).map(m=>({...m,missed:true})))
 selected.sort((a,b)=>a.time.localeCompare(b.time))
 const name=k?'turnos':'temperaturas',files={},multi=start.slice(0,7)!==end.slice(0,7)
 const months=multi?[...new Set((k?selected.map(t=>t.day):Object.keys(days).filter(within)).map(d=>d.slice(0,7)))].sort():[start.slice(0,7)]
 if(!months.length)throw Error('Sin registros en el intervalo.')
 const template=new Uint8Array(await (await fetch(name+'.xlsx')).arrayBuffer())
 for(const m of months){
 const ts=selected.filter(t=>t.day.startsWith(m)),z=fflate.unzipSync(template)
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
 const helper=id+10000,graph='Gráfica '+(j+1),chart='chart'+id+'.xml'
 insert('xl/workbook.xml','</sheets>',`<sheet name="${graph}" sheetId="${helper}" state="hidden" r:id="rId${helper}"/>`)
 insert('xl/_rels/workbook.xml.rels','</Relationships>',`<Relationship Id="rId${helper}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${helper}.xml"/>`)
 insert('[Content_Types].xml','</Types>',`<Override PartName="/xl/worksheets/sheet${helper}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/charts/${chart}" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`)
 const copy=(src,dst,fn)=>{z['xl/'+dst]=fflate.strToU8(fn(fflate.strFromU8(z['xl/'+src])))}
 copy('worksheets/sheet6.xml','worksheets/sheet'+helper+'.xml',s=>s.replaceAll('NEVERA DE REACTIVOS',()=>title).replace(/ xr:uid="[^"]+"/g,''))
 copy('drawings/_rels/drawing1.xml.rels','drawings/_rels/'+drawing+'.rels',s=>s.replace('chart1.xml',chart))
 copy('charts/chart1.xml','charts/'+chart,s=>s.replaceAll('GRÁFICA REACTIVOS',graph))
 z['xl/charts/_rels/'+chart+'.rels']=z['xl/charts/_rels/chart1.xml.rels']

 }
 }
 function fill(i,data){
 let key='xl/worksheets/sheet'+i+'.xml',xml=fflate.strFromU8(z[key])
 xml=xml.replace(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>[\s\S]*?<\/c>)/g,(full,r,attr)=>{
 if(!(r in data))return full
 let v=data[r];delete data[r]
 return '<c r="'+r+'"'+attr.replace(/ t="[^"]+"/,'')+(typeof v==='object'?'><f>'+v.f+'</f>'+(v.v==null?'':'<v>'+v.v+'</v>'):typeof v==='number'?'><v>'+v+'</v>':' t="inlineStr"><is><t xml:space="preserve">'+esc(v).replace(/[\x00-\x08\x0b-\x0c\x0e-\x1f]/g,'')+'</t></is>')+'</c>'
 })
 if(Object.keys(data).length)throw Error('Faltan celdas en la plantilla · '+Object.keys(data).join(', '))
 z[key]=fflate.strToU8(xml)
 }
 if(!k)eq.forEach((e,j)=>{
 const series=[{},{}]
 let data={G7:m,I6:e.factor,D7:e.name,F7:'MIN: '+e.min+e.unit+' - MAX: '+e.max+e.unit}
 const label=e.unit==="%"?"Humedad":"Medición"
 Object.assign(data,{F6:"TOLERANCIA ("+e.unit+")",H6:"FACTOR DE CORRECCIÓN ("+e.unit+")",H8:label+" AM ("+e.unit+")",I8:label+" PM ("+e.unit+")"})
 for(let [d,rs] of Object.entries(days))if(within(d)&&d.startsWith(m)){
 let row=8+Number(d.slice(-2)),notes=[]
 rs.forEach((r,i)=>{if(!r)return
 let v=r.items[j];if(!v)return;data[(i?'E':'C')+row]=v.raw;data[(i?'F':'D')+row]=r.who;series[i][row-9]=v.value
 const raw=(i?'E':'C')+row,adjust=v.factor===e.factor?'$I$6':'('+v.factor+')'
 data[(i?'I':'H')+row]={f:'IF('+raw+'=&quot;&quot;,&quot;&quot;,'+raw+'+'+adjust+')',v:v.value}
 if(v.factor!==e.factor)notes.push(period[i]+' factor '+v.factor)
 if(r.obs)notes.push(period[i]+' '+r.obs)
 })
 data['G'+row]=notes.join(' · ')
 }
 const num=j<5?j+1:100+j,helper=j<5?[6,7,8,10,9][j]:10000+num
 const key='xl/worksheets/sheet'+helper+'.xml'
 const ref=fflate.strFromU8(z[key]).match(/'([^']+)'!H9/)[1]
 const vals=series.flatMap(a=>Object.values(a)),mean=vals.length?vals.reduce((a,b)=>a+b)/vals.length:null
 const range="'"+ref+"'!H9:I39"
 fill(helper,{A2:'NO TOCAR '+e.name,B3:{f:'IF(COUNT('+range+'),AVERAGE('+range+'),NA())',v:mean},B4:{f:'IF(COUNT('+range+')&gt;1,STDEV('+range+'),0)',v:null},B5:e.max,B6:e.min})
 if(j>=5)data.H5=''
 fill(num,data)
 const chartKey='xl/charts/chart'+num+'.xml'
 let xml=fflate.strFromU8(z[chartKey]).replace(/<a:t>[^<]*<\/a:t>/,()=>'<a:t>'+esc(e.name)+'</a:t>')
 xml=xml.replace(/<c:val>[\s\S]*?<\/c:val>/g,part=>{
 const col=part.match(/!\$([D-H])\$/)?.[1]
 if(!col)return part
 const points=Array.from({length:31},(_,i)=>{
 const v=({D:series[0][i],E:series[1][i],F:mean,G:e.max,H:e.min})[col]
 return v==null?'':`<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`
 }).join('')
 return part.replace(/<c:numCache>[\s\S]*?<\/c:numCache>/,'<c:numCache><c:formatCode>0.00</c:formatCode><c:ptCount val="31"/>'+points+'</c:numCache>')
 })
 xml=xml.replace(/TEMPERATURA \([^)]*\)/g,label+" ("+e.unit+")")
 z[chartKey]=fflate.strToU8(xml)

 })
 else{
 let i=+m.slice(-2),blocks=(await (await fetch('blocks.json')).json())[i-1],data={}
 if(ts.length>blocks.length)throw Error('Se superó la capacidad mensual de la plantilla.')
 ts.forEach((t,j)=>{
 let n=blocks[j]
 data['B'+n]=Date.parse(t.day)/86400000+25569
 data['H'+n]=t.shift
 if(t.missed){
 data['I'+n]='Sin recepción'
 data['B'+(n+10)]=[t.time,'No recibí turno',t.shift,'Informa '+t.who,t.reason].filter(Boolean).join(' · ')
 return
 }
 data['I'+n]=t.by?'Recibido':t.closedAt?'Sin recepción':'Pendiente';data['H'+(n+2)]=t.who;data['I'+(n+2)]=t.by||''
 t.checks.forEach((v,a)=>data[(v==='Cumple'?'F':'G')+(n+2*a)]='X')
 data['B'+(n+10)]=[t.time,stockText(t),...t.changes,bulletList(t.note),...t.notes,t.received,t.what].filter(Boolean).join('\n')
 })
 fill(i,data)
 }
 files[name+'-'+m+'.xlsx']=fflate.zipSync(z,{level:2})
 }
 download(multi?fflate.zipSync(files,{level:0}):Object.values(files)[0],name+'-'+span+(multi?'.zip':'.xlsx'))
 }
 msg.textContent='Archivo generado.'
 }catch(e){msg.textContent=e.message}
}
