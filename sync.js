import {app} from './firebase-config.js'
import {initializeFirestore,collection,doc,runTransaction,serverTimestamp,onSnapshot} from 'firebase/firestore'

const info=document.querySelector('#info')

function startApp(){
 const script=document.createElement('script')
 script.src='main.js?v=lab13'
 script.onerror=()=>info.textContent='No se pudo cargar LabTurno. Recarga la página.'
 document.body.append(script)
}
function parseRecord(key,content){
 const obj=JSON.parse(content,(key,v)=>{
 if(['__proto__','constructor','prototype'].includes(key))throw Error()
 return v
 })
 const equipment=e=>e&&typeof e.name==='string'&&['°C','%','°F','K','hPa','mmHg','ppm','mg/L','pH','lux','mL'].includes(e.unit)&&[e.min,e.max,e.factor].every(Number.isFinite)
 if(key==='config'){
 if(!Array.isArray(obj.eq)||obj.eq.length<5||!obj.eq.every(equipment)||!Array.isArray(obj.audit))throw Error()
 if(obj.people&&(!Array.isArray(obj.people)||!obj.people.every(p=>typeof p.name==='string'&&[0,1,2,3].includes(p.role))))throw Error()
 return {eq:obj.eq,audit:obj.audit,people:obj.people,passHash:obj.passHash}
 }
 if(!obj.days||Array.isArray(obj.days)||typeof obj.days!=='object'||!Array.isArray(obj.turns))throw Error()
 for(const [d,rs] of Object.entries(obj.days)){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!d.startsWith(key)||!Array.isArray(rs)||rs.length>2)throw Error()
 for(const r of rs)if(r&&(!Array.isArray(r.items)||r.items.length<5||!r.items.every(v=>v===null||equipment(v)&&Number.isFinite(v.raw)&&Number.isFinite(v.value))||typeof r.time!=='string'))throw Error()
 }
 if(obj.missed!==undefined&&(!Array.isArray(obj.missed)||!obj.missed.every(m=>m&&typeof m.day==='string'&&m.day.startsWith(key)&&typeof m.who==='string'&&typeof m.time==='string')))throw Error()
 for(const t of obj.turns){
 if(typeof t.day!=='string'||!t.day.startsWith(key)||!Array.isArray(t.stock)||!t.stock.every(Number.isSafeInteger)||!Array.isArray(t.checks)||!t.checks.every(c=>['Cumple','No cumple'].includes(c))||!Array.isArray(t.changes)||!Array.isArray(t.notes))throw Error()
 }
 return obj
}
async function boot(){
 const room='directo'

 const store=initializeFirestore(app,{experimentalAutoDetectLongPolling:true})
const records=collection(store,'labturno',room,'registros')
const main=document.querySelector('main')
const bar=document.querySelector('#net')
function status(message,color='#236342'){if(info.isConnected&&color==='#aa3131')info.textContent=message;bar.textContent=message;bar.style.color=color}
status('Conectando con el laboratorio…')
const timeout=setTimeout(()=>{if(!loaded)status('Esperando conexión con Firebase… Comprueba internet.','#a55a00')},10000)
 let loaded=false,busy=false,revision='',original={},pending=null
 async function update(snap){
 if(snap.metadata.hasPendingWrites)return
 if(snap.metadata.fromCache){status('Reconectando… No guardes hasta recuperar la conexión.','#a55a00');return}
 status('● Sincronizado · Laboratorio')
 if(busy){pending=snap;return}
 const result={days:{},turns:[],missed:[],audit:[]},incoming={}
 for(const item of snap.docs){
 incoming[item.id]=item.data().content
 const part=parseRecord(item.id,incoming[item.id])
 if(item.id==='config')Object.assign(result,part)
 else {Object.assign(result.days,part.days);result.turns.push(...part.turns);result.missed.push(...(part.missed||[]))}
 }
 const version=JSON.stringify(incoming)
 if(loaded){
 if(version===revision)return
 if(window.applyRemote?.(result)){
 original=incoming;revision=version
 }else if(!document.querySelector('#changed')){
 const warning=document.createElement('button')
 warning.id='changed';warning.className='hint wide';warning.textContent='Otro equipo guardó cambios. Revisa tu borrador y pulsa para recargar.';warning.onclick=()=>location.reload()
 main.before(warning)
 }
 return
 }
 original=incoming
 loaded=true;revision=version
 window.initial=result.eq?JSON.stringify(result):null
 window.saveRemote=async(data,day)=>{
 if(busy)return
 if(day!==new Date(Date.now()-18000000).toISOString().slice(0,10))return location.reload()
 busy=true;status("Guardando…")
 document.body.inert=true
 const parts={config:{eq:data.eq,audit:data.audit,people:data.people,passHash:data.passHash}}
 function month(d){return parts[d.slice(0,7)]??={days:{},turns:[]}}
 for(const [d,rs] of Object.entries(data.days))month(d).days[d]=rs
 for(const m of data.missed)(month(m.day).missed??=[]).push(m)
 for(const t of data.turns)month(t.day).turns.push(t)
 for(const key of Object.keys(original))if(key!=='config')month(key)
 try{
 await runTransaction(store,async tx=>{
 const head=await tx.get(doc(records,'config'))
 if(head.data()?.content!==original.config)throw Error('conflict')
 parts.config.version=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
 for(const [key,value] of Object.entries(parts)){
 const content=JSON.stringify(value)
 if(content!==original[key])tx.set(doc(records,key),{content,saved:serverTimestamp()})
 }
 })
 for(const [key,value] of Object.entries(parts))original[key]=JSON.stringify(value)
 revision=JSON.stringify(Object.fromEntries(Object.keys(original).sort().map(k=>[k,original[k]])))
 document.body.inert=false
 busy=false
 status('● Guardado y sincronizado');window.afterSave()
 if(pending){const next=pending;pending=null;if(next.docs.find(x=>x.id==='config')?.data().content!==original.config)await update(next)}
 return
 }catch(e){console.warn('save-error',e.code||e.name);alert(e.message==='conflict'?'Otro equipo guardó cambios. Este registro no se guardó. Revisa los datos actualizados.':'No se pudo confirmar el guardado. Verifica la conexión y los registros antes de repetir.')}
 location.reload()
 }

 startApp()
 }
 onSnapshot(records,{includeMetadataChanges:true},snap=>update(snap).catch(()=>{main.inert=true;status('Hay un registro no válido. Se detuvo el guardado para proteger los datos.','#aa3131')}),err=>{
 status('No se pudo conectar · '+err.code+' · Recarga la página.','#aa3131')
 main.inert=true
 })
}
boot().catch(()=>{info.textContent='No se pudo abrir la conexión. Recarga la página.'})
